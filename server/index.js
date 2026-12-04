import "dotenv/config";
import express from "express";
import session from "express-session";
import createSessionStore from "./sessionStore.js";
import passport from "passport";
import helmet from "helmet";
import cors from "cors";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import crypto from "node:crypto";

import {
  initDb,
  createLocalUser,
  authenticateLocalUser,
  findUserById,
  getUserProgress,
  saveProgress,
  recordQuizAttempt,
  toggleBookmark,
  getBookmarks,
  getUserStats,
  logVisit,
  getVisitorLogs,
  getAllUsers,
  getAchievements,
  evaluateMathaber,
  awardAchievement,
  countUsersByRegIp,
  updateAccount,
  getHearts,
  consumeHearts,
  touchStreak,
  upsertGithubUser,
} from "./db.js";
import {
  lessons,
  categories,
  quizzes,
  getLesson,
  getQuiz,
  totalLessons,
  totalQuestions,
} from "./curriculum.js";

const currentDir = typeof __dirname !== "undefined"
  ? __dirname
  : path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 7860;
const isProd = process.env.NODE_ENV === "production";
const isVercel = !!process.env.VERCEL;
const isServerless = !!(process.env.VERCEL || process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.LAMBDA_TASK_ROOT);

app.set("trust proxy", 1);
app.disable("x-powered-by");
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:"],
      connectSrc: ["'self'"],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      frameAncestors: ["'none'"],
      baseUri: ["'self'"],
      formAction: ["'self'"],
    },
  },
  crossOriginEmbedderPolicy: false,
}));
app.use(cors({
  origin: isProd ? false : "http://localhost:5173",
  credentials: true,
}));
app.use(express.json({ limit: "1mb" }));

// ---------- simple in-memory rate limiter (auth brute-force protection) ----------
const rateBuckets = new Map();
function rateLimit({ windowMs = 60_000, max = 10 } = {}) {
  return (req, res, next) => {
    const key = getClientIp(req) || req.ip || "unknown";
    const now = Date.now();
    let rec = rateBuckets.get(key);
    if (!rec || now > rec.reset) {
      rateBuckets.set(key, { count: 1, reset: now + windowMs });
      return next();
    }
    rec.count += 1;
    if (rec.count > max) {
      res.setHeader("Retry-After", Math.ceil((rec.reset - now) / 1000));
      return res.status(429).json({ error: "Too many attempts, please try again later" });
    }
    next();
  };
}
setInterval(() => {
  const now = Date.now();
  for (const [k, v] of rateBuckets) if (now > v.reset) rateBuckets.delete(k);
}, 120_000).unref?.();
app.use(async (req, res, next) => { try { await ready; next(); } catch (e) { next(e); } });

// Normalize paths for Netlify/Vercel serverless rewrites
app.use((req, res, next) => {
  const before = req.url;
  // Strip Netlify function prefix
  req.url = req.url.replace(/^\/\.netlify\/functions\/[^/?]+/, "") || "/";
  if (!req.url.startsWith("/")) req.url = "/" + req.url;
  // Keep /api/... and /auth/... as-is. If a Netlify redirect stripped prefix, restore best-effort.
  if (before.includes("/.netlify/functions/")) {
    if (!req.url.startsWith("/api/") && req.url !== "/api" && !req.url.startsWith("/auth/") && req.url !== "/auth") {
      const authPaths = ["/register", "/login", "/logout", "/github", "/github/callback"];
      if (authPaths.some(p => req.url === p || req.url.startsWith(p + "?"))) {
        req.url = "/api/auth" + req.url;
      } else {
        req.url = "/api" + (req.url === "/" ? "" : req.url);
      }
    }
  }
  next();
});

// ---------- visitor/IP logger ----------
function getClientIp(req) {
  // Use Express proxy-aware IP (trust proxy = 1). Do NOT trust raw X-Forwarded-For[0] (spoofable).
  const ip = req.ip || req.socket?.remoteAddress || null;
  return ip ? String(ip).replace(/^::ffff:/, "") : null;
}

app.use((req, res, next) => {
  // log meaningful requests; skip static/assets noise
  const p = req.path || req.url || "";
  if (p.startsWith("/api") || p.startsWith("/auth") || p.includes("/api/") || p.includes("/auth/")) {
    const user = req.user;
    logVisit({
      userId: user?.id,
      username: user?.username || user?.name || null,
      ip: getClientIp(req),
      userAgent: req.headers["user-agent"],
      path: p,
      action: `${req.method} ${p}`,
    });
  }
  next();
});

// ---------- sessions ----------
let sessionReady;
async function ensureSession() {
  if (!sessionReady) {
    sessionReady = initDb().then(() => {
      app.use(session({
        store: createSessionStore(),
        secret: process.env.SESSION_SECRET || "dev-secret-change-me",
        resave: false,
        saveUninitialized: false,
        cookie: {
          maxAge: 1000 * 60 * 60 * 24 * 30,
          sameSite: "lax",
          secure: isProd || isVercel,
        },
      }));
      app.use(passport.initialize());
      app.use(passport.session());
      app.use((req, res, next) => {
        if (req.user?.id && !req.session.userId) req.session.userId = req.user.id;
        next();
      });
      setupPassport();
      setupRoutes();
      setupStaticAndErrors();
    });
  }
  return sessionReady;
}

function setupPassport() {
  passport.serializeUser((user, done) => done(null, user.id));
  passport.deserializeUser(async (id, done) => {
    try { done(null, (await findUserById(id)) || false); }
    catch (e) { done(e); }
  });
}

function requireAuth(req, res, next) {
  if (!req.session?.userId || !req.user) return res.status(401).json({ error: "Not authenticated" });
  next();
}

async function requireElghashimAdmin(req, res, next) {
  try {
    const sessionUserId = req.session?.userId;
    if (!sessionUserId) return res.status(401).json({ error: "Not authenticated" });
    const dbUser = await findUserById(sessionUserId);
    if (!dbUser) return res.status(401).json({ error: "Not authenticated" });
    const uname = String(dbUser.username || "").trim().toLowerCase();
    if (uname !== "elghashim") return res.status(403).json({ error: "Forbidden" });
    req.user = dbUser;
    next();
  } catch (e) {
    console.error("[admin auth]", e);
    res.status(500).json({ error: "Internal server error" });
  }
}

const pick = (field, lang) =>
  field && typeof field === "object" ? field[lang] || field.ar || field.en : field;

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function setupRoutes() {
  // Auth
  const handleRegister = async (req, res) => {
    try {
      const { username, password, name } = req.body || {};
      const ip = getClientIp(req);
      const user = await createLocalUser({ username, password, name, regIp: ip });
      req.login(user, (err) => {
        if (err) return res.status(500).json({ error: "login failed" });
        req.session.userId = user.id;
        logVisit({ userId: user.id, username: user.username, ip: getClientIp(req), userAgent: req.headers["user-agent"], path: req.path, action: "register" });
        req.session.save(() => res.json({ ok: true, user: safeUser(user) }));
      });
    } catch (e) {
      console.error("[register]", e.message);
      res.status(400).json({ error: isProd ? "Registration failed" : e.message });
    }
  };
  const handleLogin = async (req, res) => {
    try {
      const { username, password } = req.body || {};
      const user = await authenticateLocalUser({ username, password });
      req.login(user, (err) => {
        if (err) return res.status(500).json({ error: "login failed" });
        req.session.userId = user.id;
        logVisit({ userId: user.id, username: user.username, ip: getClientIp(req), userAgent: req.headers["user-agent"], path: req.path, action: "login" });
        req.session.save(() => res.json({ ok: true, user: safeUser(user) }));
      });
    } catch (e) { res.status(401).json({ error: e.message }); }
  };
  const handleLogout = (req, res) => {
    req.logout((err) => {
      if (err) return res.status(500).json({ error: "logout failed" });
      req.session.destroy(() => res.json({ ok: true }));
    });
  };

  for (const base of ["/auth", "/api/auth"]) {
    app.post(`${base}/register`, rateLimit({ windowMs: 60_000, max: 5 }), handleRegister);
    app.post(`${base}/login`, rateLimit({ windowMs: 60_000, max: 10 }), handleLogin);
    app.post(`${base}/logout`, handleLogout);
    app.get(`${base}/github`, (req, res) => {
      const clientId = process.env.GITHUB_CLIENT_ID;
      if (!clientId) return res.status(500).json({ error: "GitHub OAuth not configured" });
      const redirectUri = `${req.protocol}://${req.get("host")}/api/auth/github/callback`;
      const scope = "read:user user:email";
      const state = crypto.randomBytes(16).toString("hex");
      req.session.githubOAuthState = state;
      const githubAuthUrl = `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${encodeURIComponent(scope)}&state=${state}`;
      res.redirect(githubAuthUrl);
    });
    app.get(`${base}/github/callback`, async (req, res) => {
      const { code, state } = req.query;
      if (state !== req.session.githubOAuthState) {
        return res.status(400).json({ error: "Invalid OAuth state" });
      }
      const clientId = process.env.GITHUB_CLIENT_ID;
      const clientSecret = process.env.GITHUB_CLIENT_SECRET;
      const redirectUri = `${req.protocol}://${req.get("host")}/api/auth/github/callback`;
      try {
        const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ client_id: clientId, client_secret: clientSecret, code, redirect_uri: redirectUri }),
        });
        const tokenData = await tokenRes.json();
        if (tokenData.error) throw new Error(tokenData.error_description || "Token exchange failed");
        const userRes = await fetch("https://api.github.com/user", {
          headers: { Authorization: `Bearer ${tokenData.access_token}`, Accept: "application/vnd.github+json" },
        });
        const githubUser = await userRes.json();
        const emailRes = await fetch("https://api.github.com/user/emails", {
          headers: { Authorization: `Bearer ${tokenData.access_token}`, Accept: "application/vnd.github+json" },
        });
        const emails = await emailRes.json();
        const primaryEmail = emails.find((e) => e.primary && e.verified) || emails[0];
        const user = await upsertGithubUser({
          githubId: String(githubUser.id),
          email: primaryEmail?.email || `${githubUser.login}@github.local`,
          name: githubUser.name || githubUser.login,
          avatar: githubUser.avatar_url,
        });
        req.login(user, (err) => {
          if (err) return res.status(500).json({ error: "login failed" });
          req.session.userId = user.id;
          logVisit({ userId: user.id, username: user.username, ip: getClientIp(req), userAgent: req.headers["user-agent"], path: req.path, action: "github_login" });
          req.session.save(() => res.redirect("/"));
        });
      } catch (e) {
        console.error("[github oauth]", e.message);
        res.status(400).json({ error: e.message });
      }
    });
  }

  app.get("/api/me", async (req, res) => {
    if (!req.user) return res.json({ user: null });
    const [stats, h, u] = await Promise.all([
      getUserStats(req.user.id),
      getHearts(req.user.id),
      findUserById(req.user.id),
    ]);
    res.json({
      user: safeUser(req.user),
      stats: { ...stats, hearts: h.hearts, refillAt: h.refillAt, streak: u.streak_count || 0, lastStudy: u.last_study_date || null, unlimited: !!h.unlimited },
    });
  });

  app.get("/api/hearts", requireAuth, async (req, res) => {
    res.json(await getHearts(req.user.id));
  });

  app.post("/api/account/update", requireAuth, async (req, res) => {
    const r = await updateAccount(req.user.id, req.body || {});
    if (r.error) return res.status(400).json({ error: r.error });
    res.json({ ok: true, user: safeUser(r.user) });
  });

  // Content
  app.get("/api/categories", (req, res) => {
    const lang = req.query.lang === "en" ? "en" : "ar";
    res.json({
      categories: categories.map((c) => ({ ...c, name: pick(c.name, lang) })),
      totalLessons, totalQuestions,
    });
  });

  app.get("/api/lessons", (req, res) => {
    const lang = req.query.lang === "en" ? "en" : "ar";
    res.json({
      lessons: lessons.map((l) => ({
        id: l.id, title: pick(l.title, lang), category: l.category,
        chapterId: l.chapterId || null,
        difficulty: pick(l.difficulty, lang), duration: l.duration,
        summary: pick(l.summary, lang), questionCount: getQuiz(l.id).length,
        keyTerms: pick(l.keyTerms, lang) || [],
      })),
    });
  });

  app.get("/api/lessons/:id", (req, res) => {
    const lang = req.query.lang === "en" ? "en" : "ar";
    const lesson = getLesson(req.params.id);
    if (!lesson) return res.status(404).json({ error: "Lesson not found" });
    res.json({
      lesson: {
        id: lesson.id, title: pick(lesson.title, lang), category: lesson.category,
        difficulty: pick(lesson.difficulty, lang), duration: lesson.duration,
        summary: pick(lesson.summary, lang), inventor: pick(lesson.inventor, lang),
        evidence: (lesson.evidence || []).map((e) => ({ source: e.source, detail: pick(e.detail, lang) })),
        correctUsage: pick(lesson.correctUsage, lang),
        sections: lesson.sections.map((s) => ({ heading: pick(s.heading, lang), body: pick(s.body, lang) })),
        keyTerms: pick(lesson.keyTerms, lang),
        resources: lesson.resources || [],
      },
    });
  });

  app.get("/api/lessons/:id/quiz", (req, res) => {
    const lang = req.query.lang === "en" ? "en" : "ar";
    const quiz = getQuiz(req.params.id);
    if (!quiz.length) return res.status(404).json({ error: "No quiz for this lesson" });
    const requested = parseInt(req.query.count, 10);
    const count = [3, 5, 10, 15].includes(requested) ? Math.min(requested, quiz.length) : quiz.length;
    const picked = shuffle(quiz).slice(0, count);
    res.json({
      quiz: picked.map((q) => ({ id: q.id, prompt: pick(q.prompt, lang), options: pick(q.options, lang) })),
      available: quiz.length, count,
    });
  });

  // Progress
  app.get("/api/progress", requireAuth, async (req, res) => {
    res.json({ progress: await getUserProgress(req.user.id) });
  });

  app.post("/api/progress/:lessonId", requireAuth, async (req, res) => {
    const lesson = getLesson(req.params.lessonId);
    if (!lesson) return res.status(404).json({ error: "Lesson not found" });
    const body = req.body || {};
    const progress = await saveProgress(req.user.id, req.params.lessonId, body);
    if (body.status === "completed") await touchStreak(req.user.id);
    res.json({ progress });
  });

  app.post("/api/quiz/:lessonId/submit", requireAuth, async (req, res) => {
    const lessonId = req.params.lessonId;
    const lang = req.query.lang === "en" ? "en" : "ar";
    const quiz = getQuiz(lessonId);
    if (!quiz.length) return res.status(404).json({ error: "No quiz for this lesson" });
    const { answers, durationSec = 0, mode = "quiz" } = req.body || {};
    const askedIds = answers && typeof answers === "object" ? Object.keys(answers) : [];
    const asked = quiz.filter((q) => askedIds.includes(q.id));
    const graded = asked.length ? asked : quiz;
    let score = 0;
    const review = graded.map((q) => {
      const selected = answers && Object.prototype.hasOwnProperty.call(answers, q.id) ? answers[q.id] : null;
      const correct = selected === q.answerIndex;
      if (correct) score += 1;
      return {
        id: q.id, prompt: pick(q.prompt, lang), options: pick(q.options, lang),
        selected, answerIndex: q.answerIndex, correct, explanation: pick(q.explanation, lang),
      };
    });
    const total = graded.length;
    await recordQuizAttempt(req.user.id, lessonId, score, total, answers || {}, { durationSec, mode });
    const passed = score / total >= 0.7;
    await saveProgress(req.user.id, lessonId, {
      status: passed ? "completed" : "in_progress",
      quizScore: score, quizTotal: total,
      completionDurationSec: passed ? Math.max(0, Number(durationSec || 0)) : 0,
    });
    const newAchievements = [];
    if (passed) {
      const a = await evaluateMathaber(req.user.id);
      if (a) newAchievements.push(a);
      await touchStreak(req.user.id);
    }
    const hearts = await consumeHearts(req.user.id, total - score);
    res.json({ score, total, passed, review, newAchievements, hearts });
  });

  // Exam
  function allQuestionsFlat() {
    const out = [];
    for (const [lessonId, arr] of Object.entries(quizzes)) {
      const lesson = getLesson(lessonId);
      for (const q of arr) out.push({ q, lessonId, lessonTitle: lesson ? lesson.title : lessonId });
    }
    return out;
  }

  app.get("/api/exam", requireAuth, (req, res) => {
    const lang = req.query.lang === "en" ? "en" : "ar";
    const requested = parseInt(req.query.count, 10);
    const count = [5, 10, 15, 20].includes(requested) ? requested : 15;
    const flat = shuffle(allQuestionsFlat()).slice(0, count);
    res.json({
      exam: flat.map(({ q, lessonId, lessonTitle }) => ({
        id: `${lessonId}::${q.id}`, lessonId, lessonTitle: pick(lessonTitle, lang),
        prompt: pick(q.prompt, lang), options: pick(q.options, lang),
      })),
      count: flat.length,
    });
  });

  app.post("/api/exam/submit", requireAuth, async (req, res) => {
    const lang = req.query.lang === "en" ? "en" : "ar";
    const { answers, durationSec = 0 } = req.body || {};
    const byKey = new Map(allQuestionsFlat().map((x) => [`${x.lessonId}::${x.q.id}`, x]));
    const askedKeys = answers && typeof answers === "object" ? Object.keys(answers) : [];
    const graded = askedKeys.map((k) => byKey.get(k)).filter(Boolean);
    let score = 0;
    const review = graded.map(({ q, lessonId, lessonTitle }) => {
      const key = `${lessonId}::${q.id}`;
      const selected = Object.prototype.hasOwnProperty.call(answers, key) ? answers[key] : null;
      const correct = selected === q.answerIndex;
      if (correct) score += 1;
      return {
        id: key, lessonId, lessonTitle: pick(lessonTitle, lang),
        prompt: pick(q.prompt, lang), options: pick(q.options, lang),
        selected, answerIndex: q.answerIndex, correct, explanation: pick(q.explanation, lang),
      };
    });
    const total = graded.length;
    await recordQuizAttempt(req.user.id, "exam", score, total, answers || {}, { durationSec, mode: "exam" });
    const accuracy = total ? score / total : 0;
    const speedPerMin = durationSec > 0 ? (total / (durationSec / 60)) : 0;
    const competitiveness = Math.round((accuracy * 0.7 + Math.min(speedPerMin / 4, 1) * 0.3) * 100);
    const passed = total > 0 && accuracy >= 0.7;
    res.json({
      score, total, passed, review,
      metrics: {
        durationSec: Math.max(0, Number(durationSec || 0)),
        speedPerMin: Number(speedPerMin.toFixed(2)),
        accuracy: Math.round(accuracy * 100),
        competitiveness,
        determination: passed && competitiveness >= 70 ? "high" : passed ? "medium" : "rising",
      },
    });
  });

  app.get("/api/bookmarks", requireAuth, async (req, res) => {
    res.json({ bookmarks: await getBookmarks(req.user.id) });
  });
  app.post("/api/bookmarks/:lessonId", requireAuth, async (req, res) => {
    const active = await toggleBookmark(req.user.id, req.params.lessonId);
    res.json({ active, bookmarks: await getBookmarks(req.user.id) });
  });
  app.get("/api/stats", requireAuth, async (req, res) => {
    res.json({ stats: await getUserStats(req.user.id) });
  });
  app.get("/api/practice/question", requireAuth, (req, res) => {
    const lang = req.query.lang === "en" ? "en" : "ar";
    const lessonId = String(req.query.lessonId || "");
    let pool = lessonId ? getQuiz(lessonId) : [];
    if (!pool.length) {
      const ids = Object.keys(quizzes);
      const rid = ids[Math.floor(Math.random() * ids.length)];
      pool = getQuiz(rid);
    }
    if (!pool.length) return res.status(404).json({ error: "No questions" });
    const q = pool[Math.floor(Math.random() * pool.length)];
    res.json({
      question: {
        id: q.id,
        prompt: pick(q.prompt, lang),
        options: pick(q.options, lang),
        answerIndex: q.answerIndex,
      },
    });
  });
  app.get("/api/achievements", requireAuth, async (req, res) => {
    res.json({ achievements: await getAchievements(req.user.id) });
  });

  // ---------- Admin (elghashim only) ----------
  app.use("/api/admin", requireElghashimAdmin);
  app.get("/api/admin/users", async (req, res) => {
    res.json({ users: await getAllUsers() });
  });
  app.get("/api/admin/logs", async (req, res) => {
    const limit = Math.min(parseInt(req.query.limit, 10) || 200, 1000);
    res.json({ logs: await getVisitorLogs(limit) });
  });
}

function safeUser(u) {
  if (!u) return null;
  return {
    id: u.id, name: u.name, username: u.username, email: u.email,
    avatar: u.avatar, role: u.role || "user", provider: u.provider,
  };
}

function setupStaticAndErrors() {
  const distDir = path.join(currentDir, "..", "dist");
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get("*", (req, res, next) => {
      if (req.path.startsWith("/api") || req.path.startsWith("/auth")) return next();
      res.sendFile(path.join(distDir, "index.html"));
    });
  }
  app.use("/api", (req, res) => {
    res.status(404).json({ error: "Not found", path: req.path, url: req.url, method: req.method });
  });
  app.use("/auth", (req, res) => {
    res.status(404).json({ error: "Not found", path: req.path, url: req.url, method: req.method });
  });
  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  });
}

// ---------- start ----------
const ready = ensureSession();

const isMain = process.argv[1] && import.meta.url === new URL(`file:///${process.argv[1].replace(/\\/g, "/").replace(/^\//, "")}`).href;
if (!isServerless && isMain) {
  ready.then(() => {
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`\n  ML Learn running at http://0.0.0.0:${PORT}`);
      console.log(`  ${totalLessons} lessons, ${totalQuestions} quiz questions loaded.\n`);
    });
  }).catch((err) => {
    console.error("Failed to initialize:", err);
    process.exit(1);
  });
}

// session/db ready middleware (early)

export default app;
export const handler = async (req, res) => {
  await ready;
  return app(req, res);
};
