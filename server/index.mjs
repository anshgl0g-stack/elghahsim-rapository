// Copyright (c) 2026 elghashim. All rights reserved. See LICENSE.
import "dotenv/config";
import express from "express";
import session from "express-session";
import createSessionStore from "./sessionStore.mjs";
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
  AuthError,
} from "./db.mjs";
import {
  lessons,
  categories,
  quizzes,
  getLesson,
  getQuiz,
  totalLessons,
  totalQuestions,
} from "./curriculum.mjs";
import { rateLimit } from "./rateLimit.mjs";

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
  hsts: {
    maxAge: 63072000,
    includeSubDomains: true,
    preload: true,
  },
  referrerPolicy: { policy: "strict-origin-when-cross-origin" },
  noSniff: true,
  frameguard: { action: "deny" },
  xssFilter: false,
}));
app.use(cors({
  origin: isProd ? false : "http://localhost:5173",
  credentials: true,
}));

function verifyOrigin(req, res, next) {
  const origin = req.headers.origin;
  const referer = req.headers.referer;
  const allowedOrigin = isProd ? process.env.ALLOWED_ORIGIN : "http://localhost:5173";
  
  function isAllowedOrigin(origin) {
    if (!origin) return false;
    if (origin === allowedOrigin) return true;
    if (origin.endsWith(".vercel.app")) return true;
    if (origin.startsWith("http://localhost") || origin.startsWith("http://127.0.0.1")) return true;
    return false;
  }

  if (["POST", "PUT", "DELETE", "PATCH"].includes(req.method)) {
    if (!origin && !referer) {
      return res.status(403).json({ error: "Missing Origin or Referer header" });
    }
    const requestOrigin = origin || new URL(referer).origin;
    if (!isAllowedOrigin(requestOrigin)) {
      return res.status(403).json({ error: "Invalid Origin" });
    }
  }
  next();
}

app.use(["/api", "/auth"], verifyOrigin);
app.use(express.json({ limit: "1mb" }));

app.use(["/api", "/auth"], (req, res, next) => { res.set("Cache-Control", "no-store"); next(); });

app.use(async (req, res, next) => { try { await ready; next(); } catch (e) { next(e); } });

function getClientIp(req) {
  const ip = req.ip || req.socket?.remoteAddress || null;
  return ip ? String(ip).replace(/^::ffff:/, "") : null;
}

app.use((req, res, next) => {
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

let sessionReady;
async function ensureSession() {
  if (!sessionReady) {
    sessionReady = initDb().then(() => {
      const sessionSecret = process.env.SESSION_SECRET;
      if (!sessionSecret && (isProd || isVercel)) {
        throw new Error("FATAL: SESSION_SECRET must be set in production.");
      }
      const effectiveSecret = sessionSecret || crypto.randomBytes(32).toString("hex");
      app.use(session({
        store: createSessionStore(),
        secret: effectiveSecret,
        resave: false,
        saveUninitialized: false,
        cookie: {
          maxAge: 1000 * 60 * 60 * 24 * 30,
          sameSite: "strict",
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

async function requireAdmin(req, res, next) {
  try {
    const sessionUserId = req.session?.userId;
    if (!sessionUserId) return res.status(401).json({ error: "Not authenticated" });
    const dbUser = await findUserById(sessionUserId);
    if (!dbUser) return res.status(401).json({ error: "Not authenticated" });
    if (dbUser.role !== "admin") return res.status(403).json({ error: "Forbidden" });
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

function shuffleOptions(opts, lang) {
  const options = pick(opts, lang);
  const order = shuffle(options.map((_, i) => i));
  return { options: order.map(i => options[i]), order };
}

const STR = {
  ar: {
    aiUnavailable: "خدمة الذكاء الاصطناعي غير متاحة حالياً",
    aiError: "تعذر الاتصال بخدمة الذكاء الاصطناعي",
    aiTimeout: "انتهت مهلة الاتصال",
    aiNotConfigured: "خدمة الذكاء الاصطناعي غير مهيأة",
  },
  en: {
    aiUnavailable: "AI service currently unavailable",
    aiError: "Failed to connect to AI service",
    aiTimeout: "Connection timeout",
    aiNotConfigured: "AI service not configured",
  },
};

function setupRoutes() {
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
    } catch (e) {
      if (e instanceof AuthError) return res.status(401).json({ error: e.message });
      console.error("[login]", e);
      return res.status(500).json({ error: "Internal server error" });
    }
  };
  const handleLogout = (req, res) => {
    req.logout((err) => {
      if (err) return res.status(500).json({ error: "logout failed" });
      req.session.destroy(() => res.json({ ok: true }));
    });
  };

  const handleUpgrade = async (req, res) => {
    try {
      const { plan } = req.body || {};
      if (!plan || !["monthly", "yearly"].includes(plan)) {
        return res.status(400).json({ error: "Invalid plan" });
      }
      const updatedUser = await pool.query(
        `UPDATE users SET is_premium = true, premium_plan = $1, premium_started_at = NOW() WHERE id = $2 RETURNING id, username, email, role, is_premium, premium_plan, premium_started_at`,
        [plan, req.user.id]
      );
      if (updatedUser.rowCount === 0) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json({ ok: true, user: safeUser(updatedUser.rows[0]) });
    } catch (e) {
      console.error("[upgrade]", e);
      res.status(500).json({ error: "Upgrade failed" });
    }
  };

  for (const base of ["/auth", "/api/auth"]) {
    app.post(`${base}/register`, rateLimit({ windowMs: 60_000, max: 5, prefix: "register" }), handleRegister);
    app.post(`${base}/login`, rateLimit({ windowMs: 60_000, max: 10, prefix: "login" }), handleLogin);
    app.post(`${base}/logout`, handleLogout);
  }

  app.post("/api/upgrade", requireAuth, rateLimit({ windowMs: 60_000, max: 3, prefix: "upgrade" }), handleUpgrade);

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

  app.get("/api/categories", (req, res) => {
    const lang = req.query.lang === "en" ? "en" : "ar";
    res.json({
      categories: categories.map((c) => ({ ...c, name: pick(c.name, lang) })),
      totalLessons, totalQuestions,
    });
  });

  app.get("/api/payment-info", requireAuth, (req, res) => {
    const whatsapp = process.env.WHATSAPP_NUMBER || "201XXXXXXXXX";
    res.json({
      wepay: process.env.WE_PAY_NUMBER || "01XXXXXXXXX",
      wepayName: process.env.WE_PAY_NAME || "Mohamed Mahmod Bakr",
      whatsapp
    });
  });

  app.post("/api/xp/award", requireAuth, rateLimit({ windowMs: 60 * 60 * 1000, max: 100, prefix: "xp_award" }), async (req, res) => {
    const { action, amount, lessonId, chapterId } = req.body || {};
    if (!action || !amount) return res.status(400).json({ error: "Action and amount required" });
    try {
      const result = await awardXp(req.user.id, action, amount, lessonId, chapterId);
      res.json(result);
    } catch (e) {
      const status = e.message.includes("Invalid") || e.message.includes("Already awarded") ? 400 : 500;
      res.status(status).json({ error: e.message });
    }
  });

  app.get("/api/user/xp", requireAuth, async (req, res) => {
    const xp = await getUserXp(req.user.id);
    if (!xp) return res.status(404).json({ error: "User not found" });
    res.json(xp);
  });

  app.post("/api/premium/request", requireAuth, async (req, res) => {
    const { plan } = req.body || {};
    if (!plan || !["monthly", "yearly"].includes(plan)) {
      return res.status(400).json({ error: "Invalid plan" });
    }
    const code = "ML-" + Array.from({ length: 6 }, () => "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"[Math.floor(Math.random() * 36)]).join("");
    const whatsapp = process.env.WHATSAPP_NUMBER || "201XXXXXXXXX";
    const whatsappLink = `https://wa.me/${whatsapp}?text=${encodeURIComponent(`مرحباً، أريد الاشتراك في Premium ${plan}. كودي: ${code}`)}`;
    try {
      await pool.query(
        `INSERT INTO premium_requests (user_id, code, plan, status, created_at) VALUES ($1, $2, $3, 'pending', NOW())`,
        [req.user.id, code, plan]
      );
      res.json({ code, plan, whatsappLink });
    } catch (e) {
      console.error("[premium request]", e);
      res.status(500).json({ error: "Failed to create request" });
    }
  });

  app.post("/api/admin/verify-premium", requireAdmin, async (req, res) => {
    const { code } = req.body || {};
    if (!code) return res.status(400).json({ error: "Code required" });
    const result = await pool.query(
      `SELECT pr.*, u.username FROM premium_requests pr JOIN users u ON u.id = pr.user_id WHERE pr.code = $1 AND pr.status = 'pending'`,
      [code]
    );
    if (result.rowCount === 0) return res.status(404).json({ error: "Invalid or used code" });
    const request = result.rows[0];
    const days = request.plan === "yearly" ? 365 : 30;
    await pool.query(
      `UPDATE users SET is_premium = true, premium_expires_at = NOW() + INTERVAL '${days} days' WHERE id = $1`,
      [request.user_id]
    );
    await pool.query(`UPDATE premium_requests SET status = 'approved', approved_at = NOW() WHERE id = $1`, [request.id]);
    res.json({ ok: true, username: request.username });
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

  app.get("/api/lessons/:id/quiz", requireAuth, (req, res) => {
    const lang = req.query.lang === "en" ? "en" : "ar";
    const quiz = getQuiz(req.params.id);
    if (!quiz.length) return res.status(404).json({ error: "No quiz for this lesson" });
    const requested = parseInt(req.query.count, 10);
    const count = [3, 5, 10, 15].includes(requested) ? Math.min(requested, quiz.length) : quiz.length;
    const picked = shuffle(quiz).slice(0, count);
    const optionOrders = {};
    const payload = picked.map((q) => {
      const opts = pick(q.options, lang);
      const order = shuffle(opts.map((_, i) => i));
      optionOrders[q.id] = order;
      return { id: q.id, prompt: pick(q.prompt, lang), options: order.map((i) => opts[i]) };
    });
    req.session.quizChallenge = {
      lessonId: req.params.id,
      questionIds: picked.map((q) => q.id),
      optionOrders,
      startedAt: Date.now(),
      submittedAnswers: {},
    };
    req.session.save(() => res.json({ quiz: payload, available: quiz.length, count }));
  });

  app.get("/api/progress", requireAuth, async (req, res) => {
    res.json({ progress: await getUserProgress(req.user.id) });
  });

  app.post("/api/progress/:lessonId", requireAuth, async (req, res) => {
    const lesson = getLesson(req.params.lessonId);
    if (!lesson) return res.status(404).json({ error: "Lesson not found" });
    const body = req.body || {};
    const status = body.status === "completed" ? "in_progress" : body.status;
    const progress = await saveProgress(req.user.id, req.params.lessonId, { ...body, status });
    res.json({ progress });
  });

  app.post("/api/quiz/:lessonId/submit", requireAuth, rateLimit({ windowMs: 60_000, max: 20, prefix: "quiz_submit" }), async (req, res) => {
    const lessonId = req.params.lessonId;
    const lang = req.query.lang === "en" ? "en" : "ar";
    const quiz = getQuiz(lessonId);
    if (!quiz.length) return res.status(404).json({ error: "No quiz for this lesson" });

    const challenge = req.session.quizChallenge;
    if (!challenge || challenge.lessonId !== lessonId) {
      return res.status(409).json({ error: "ابدأ الاختبار من صفحة الدرس أولاً" });
    }
    const { answers, questionId } = req.body || {};
    
    if (!answers || typeof answers !== "object" || Array.isArray(answers)) {
      return res.status(400).json({ error: "يجب الإجابة على كل الأسئلة" });
    }

    // Single question mode (Duolingo-style instant feedback)
    if (questionId) {
      const q = quiz.find(x => x.id === questionId);
      const ans = answers[questionId];
      if (!q || !Number.isInteger(ans) || ans < 0 || ans >= (pick(q.options, lang).length)) {
        return res.status(400).json({ error: "إجابة غير صالحة" });
      }
      const order = challenge.optionOrders[questionId];
      const opts = pick(q.options, lang);
      const selectedOriginal = order[ans];
      const correct = selectedOriginal === q.answerIndex;
      
      // Store answer in session for final submission
      const submittedAnswers = { ...challenge.submittedAnswers, [questionId]: ans };
      challenge.submittedAnswers = submittedAnswers;
      await new Promise((r) => req.session.save(r));
      
      return res.json({
        review: [{
          id: q.id,
          prompt: pick(q.prompt, lang),
          options: order.map((i) => opts[i]),
          selected: ans,
          answerIndex: order.indexOf(q.answerIndex),
          correct,
          explanation: pick(q.explanation, lang),
        }],
        score: correct ? 1 : 0,
        total: 1,
        passed: correct,
        hearts: null, // hearts updated only on final submit
        newAchievements: [],
      });
    }

    // Bulk submission (original flow)
    for (const qId of challenge.questionIds) {
      const q = quiz.find(x => x.id === qId);
      const ans = answers[qId];
      if (!q || !Number.isInteger(ans) || ans < 0 || ans >= (pick(q.options, lang).length)) {
        return res.status(400).json({ error: "يجب الإجابة على كل الأسئلة" });
      }
    }
    const graded = quiz.filter((q) => challenge.questionIds.includes(q.id));
    const durationSec = Math.round((Date.now() - challenge.startedAt) / 1000);
    delete req.session.quizChallenge;
    await new Promise((r) => req.session.save(r));

    const quizById = new Map(quiz.map((q) => [q.id, q]));
    let score = 0;
    const review = graded.map((q) => {
      const order = challenge.optionOrders[q.id];
      const opts = pick(q.options, lang);
      const selectedDisplayed = answers[q.id];
      const selectedOriginal = order[selectedDisplayed];
      const correct = selectedOriginal === q.answerIndex;
      if (correct) score += 1;
      return {
        id: q.id,
        prompt: pick(q.prompt, lang),
        options: order.map((i) => opts[i]),
        selected: selectedDisplayed,
        answerIndex: order.indexOf(q.answerIndex),
        correct,
        explanation: pick(q.explanation, lang),
      };
    });
    const total = graded.length;
    await recordQuizAttempt(req.user.id, lessonId, score, total, answers || {}, { durationSec, mode: "quiz" });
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
    const optionOrders = {};
    const keys = [];
    const exam = flat.map(({ q, lessonId, lessonTitle }) => {
      const key = `${lessonId}::${q.id}`;
      keys.push(key);
      const opts = pick(q.options, lang);
      const order = shuffle(opts.map((_, i) => i));
      optionOrders[key] = order;
      return {
        id: key, lessonId, lessonTitle: pick(lessonTitle, lang),
        prompt: pick(q.prompt, lang), options: order.map((i) => opts[i]),
      };
    });
    req.session.examChallenge = {
      keys,
      optionOrders,
      startedAt: Date.now(),
    };
    req.session.save(() => res.json({ exam, count: exam.length }));
  });

  app.post("/api/exam/submit", requireAuth, rateLimit({ windowMs: 60_000, max: 10, prefix: "exam_submit" }), async (req, res) => {
    const lang = req.query.lang === "en" ? "en" : "ar";
    const { answers } = req.body || {};
    const challenge = req.session.examChallenge;
    if (!challenge) {
      return res.status(409).json({ error: "ابدأ الامتحان أولاً" });
    }
    if (!answers || typeof answers !== "object" || Array.isArray(answers)) {
      return res.status(400).json({ error: "يجب الإجابة على كل الأسئلة" });
    }
    for (const key of challenge.keys) {
      const ans = answers[key];
      if (!Number.isInteger(ans) || ans < 0 || ans >= 4) {
        return res.status(400).json({ error: "يجب الإجابة على كل الأسئلة" });
      }
    }
    const byKey = new Map(allQuestionsFlat().map((x) => [`${x.lessonId}::${x.q.id}`, x]));
    const graded = challenge.keys.map((k) => byKey.get(k)).filter(Boolean);
    const durationSec = Math.round((Date.now() - challenge.startedAt) / 1000);
    delete req.session.examChallenge;
    await new Promise((r) => req.session.save(r));

    let score = 0;
    const review = graded.map(({ q, lessonId, lessonTitle }) => {
      const key = `${lessonId}::${q.id}`;
      const order = challenge.optionOrders[key];
      const opts = pick(q.options, lang);
      const selectedDisplayed = answers[key];
      const selectedOriginal = order[selectedDisplayed];
      const correct = selectedOriginal === q.answerIndex;
      if (correct) score += 1;
      return {
        id: key, lessonId, lessonTitle: pick(lessonTitle, lang),
        prompt: pick(q.prompt, lang), options: order.map((i) => opts[i]),
        selected: selectedDisplayed, answerIndex: order.indexOf(q.answerIndex), correct, explanation: pick(q.explanation, lang),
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
    const { options, order } = shuffleOptions(q.options, lang);
    req.session.practiceOrder = {
      lessonId: lessonId || null,
      questionId: q.id,
      order,
    };
    req.session.save(() => res.json({
      question: {
        id: q.id,
        prompt: pick(q.prompt, lang),
        options,
      },
    }));
  });
  app.post("/api/practice/check", requireAuth, (req, res) => {
    const { lessonId, questionId, selected } = req.body || {};
    const po = req.session.practiceOrder;
    if (!po || po.questionId !== questionId || (po.lessonId && po.lessonId !== String(lessonId || ""))) {
      return res.status(409).json({ error: "جلسة التدريب منتهية، اطلب سؤالاً جديداً" });
    }
    const q = getQuiz(String(lessonId || "")).find((x) => x.id === questionId);
    if (!q || !Number.isInteger(selected) || selected < 0 || selected >= po.order.length) {
      return res.status(400).json({ error: "Invalid request" });
    }
    const lang = req.query.lang === "en" ? "en" : "ar";
    const selectedOriginal = po.order[selected];
    const correct = selectedOriginal === q.answerIndex;
    res.json({ correct, answerIndex: po.order.indexOf(q.answerIndex), explanation: pick(q.explanation, lang) });
  });
  app.get("/api/admin/premium-requests", async (req, res) => {
    const result = await pool.query(
      `SELECT pr.*, u.username FROM premium_requests pr JOIN users u ON u.id = pr.user_id ORDER BY pr.created_at DESC`
    );
    res.json({ requests: result.rows });
  });
  app.post("/api/admin/reject-premium", requireAdmin, async (req, res) => {
    const { code } = req.body || {};
    if (!code) return res.status(400).json({ error: "Code required" });
    const result = await pool.query(
      `UPDATE premium_requests SET status = 'rejected' WHERE code = $1 AND status = 'pending' RETURNING *`,
      [code]
    );
    if (result.rowCount === 0) return res.status(404).json({ error: "Invalid or already processed code" });
    res.json({ ok: true });
  });

  // Toggle premium status for user
  app.post("/api/admin/toggle-premium", requireAdmin, async (req, res) => {
    const { userId, action } = req.body || {};
    if (!userId || !["activate", "cancel"].includes(action)) {
      return res.status(400).json({ error: "Invalid action" });
    }
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      if (action === "activate") {
        await client.query(
          `UPDATE users SET is_premium = true, premium_expires_at = NOW() + INTERVAL '30 days' WHERE id = $1`,
          [userId]
        );
      } else {
        await client.query(
          `UPDATE users SET is_premium = false, premium_expires_at = NULL WHERE id = $1`,
          [userId]
        );
      }
      await client.query(
        `INSERT INTO admin_logs (admin_id, action, target_user_id, created_at) VALUES ($1, $2, $3, NOW())`,
        [req.user.id, `premium_${action}`, userId]
      );
      await client.query("COMMIT");
      res.json({ ok: true, newStatus: action === "activate" });
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    } finally {
      client.release();
    }
  });

  // Get premium requests (pending + active)
  app.get("/api/admin/premium-requests", async (req, res) => {
    const [pendingResult, activeResult] = await Promise.all([
      pool.query(
        `SELECT pr.*, u.username FROM premium_requests pr JOIN users u ON u.id = pr.user_id WHERE pr.status = 'pending' ORDER BY pr.created_at DESC`
      ),
      pool.query(
        `SELECT pr.*, u.username FROM premium_requests pr JOIN users u ON u.id = pr.user_id WHERE pr.status = 'approved' ORDER BY pr.approved_at DESC`
      )
    ]);
    res.json({ 
      pending: pendingResult.rows,
      active: activeResult.rows
    });
  });

  // User premium status
  app.get("/api/user/premium-status", requireAuth, async (req, res) => {
    const user = await pool.query(
      `SELECT is_premium, premium_expires_at FROM users WHERE id = $1`,
      [req.user.id]
    );
    if (user.rowCount === 0) return res.status(404).json({ error: "User not found" });
    const { is_premium, premium_expires_at } = user.rows[0];
    let daysRemaining = null;
    let needsRenewal = false;
    if (is_premium && premium_expires_at) {
      const diff = new Date(premium_expires_at) - new Date();
      daysRemaining = Math.ceil(diff / (1000 * 60 * 60 * 24));
      needsRenewal = daysRemaining <= 7 && daysRemaining > 0;
    }
    res.json({ isPremium: is_premium, expiresAt: premium_expires_at, daysRemaining, needsRenewal });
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

export default app;
export const handler = async (req, res) => {
  await ready;
  return app(req, res);
};