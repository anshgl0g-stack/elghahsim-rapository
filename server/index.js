import "dotenv/config";
import express from "express";
import session from "express-session";
import SQLiteSessionStore from "./sessionStore.js";
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import helmet from "helmet";
import cors from "cors";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

import {
  createLocalUser,
  authenticateLocalUser,
  upsertGoogleUser,
  findUserById,
  getUserProgress,
  saveProgress,
  recordQuizAttempt,
  toggleBookmark,
  getBookmarks,
  getUserStats,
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

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;
const isProd = process.env.NODE_ENV === "production";

app.use(
  helmet({
    contentSecurityPolicy: false,
  })
);
app.use(
  cors({
    origin: isProd ? false : "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));

const SQLiteStoreSession = SQLiteSessionStore;
app.use(
  session({
    store: new SQLiteStoreSession(),
    secret: process.env.SESSION_SECRET || "dev-secret-change-me",
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 1000 * 60 * 60 * 24 * 30, // 30 days
      sameSite: "lax",
      secure: process.env.COOKIE_SECURE === "true",
    },
  })
);

app.use(passport.initialize());
app.use(passport.session());

passport.serializeUser((user, done) => done(null, user.id));
passport.deserializeUser((id, done) => {
  const user = findUserById(id);
  done(null, user || false);
});

const hasGoogle =
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET;

if (hasGoogle) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL:
          process.env.GOOGLE_CALLBACK_URL ||
          "http://localhost:3000/auth/google/callback",
      },
      (accessToken, refreshToken, profile, done) => {
        try {
          const email =
            profile.emails && profile.emails[0]
              ? profile.emails[0].value
              : `${profile.id}@google.local`;
          const name = profile.displayName || "Learner";
          const avatar =
            profile.photos && profile.photos[0]
              ? profile.photos[0].value
              : null;
          const user = upsertGoogleUser({
            googleId: profile.id,
            email,
            name,
            avatar,
          });
          return done(null, user);
        } catch (err) {
          return done(err);
        }
      }
    )
  );
} else {
  console.warn(
    "[auth] GOOGLE_CLIENT_ID/SECRET not set. Google login disabled. " +
      "Local demo login is available at /auth/demo."
  );
}

// ---------- Auth routes ----------
app.post("/auth/register", (req, res) => {
  try {
    const { username, password, name } = req.body || {};
    const user = createLocalUser({ username, password, name });
    req.login(user, (err) => {
      if (err) return res.status(500).json({ error: "login failed" });
      res.json({ ok: true, user });
    });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.post("/auth/login", (req, res) => {
  try {
    const { username, password } = req.body || {};
    const user = authenticateLocalUser({ username, password });
    req.login(user, (err) => {
      if (err) return res.status(500).json({ error: "login failed" });
      res.json({ ok: true, user });
    });
  } catch (e) {
    res.status(401).json({ error: e.message });
  }
});

app.get(
  "/auth/google",
  (req, res, next) => {
    if (!hasGoogle)
      return res
        .status(503)
        .json({ error: "Google OAuth not configured. Set GOOGLE_CLIENT_ID/SECRET." });
    next();
  },
  passport.authenticate("google", { scope: ["profile", "email"] })
);

app.get(
  "/auth/google/callback",
  passport.authenticate("google", {
    failureRedirect: "/login?error=google",
  }),
  (req, res) => {
    res.redirect("/");
  }
);

app.post("/auth/logout", (req, res) => {
  req.logout((err) => {
    if (err) return res.status(500).json({ error: "logout failed" });
    req.session.destroy(() => res.json({ ok: true }));
  });
});

app.get("/api/me", (req, res) => {
  if (!req.user) return res.json({ user: null });
  const stats = getUserStats(req.user.id);
  res.json({
    user: {
      id: req.user.id,
      name: req.user.name,
      username: req.user.username,
      email: req.user.email,
      avatar: req.user.avatar,
    },
    stats,
  });
});

function requireAuth(req, res, next) {
  if (!req.user)
    return res.status(401).json({ error: "Not authenticated" });
  next();
}

// ---------- Content routes (public) ----------
const pick = (field, lang) =>
  field && typeof field === "object" ? field[lang] || field.ar || field.en : field;

app.get("/api/categories", (req, res) => {
  const lang = req.query.lang === "en" ? "en" : "ar";
  res.json({
    categories: categories.map((c) => ({ ...c, name: pick(c.name, lang) })),
    totalLessons,
    totalQuestions,
  });
});

app.get("/api/lessons", (req, res) => {
  const lang = req.query.lang === "en" ? "en" : "ar";
  const list = lessons.map((l) => ({
    id: l.id,
    title: pick(l.title, lang),
    category: l.category,
    difficulty: pick(l.difficulty, lang),
    duration: l.duration,
    summary: pick(l.summary, lang),
    questionCount: getQuiz(l.id).length,
  }));
  res.json({ lessons: list });
});

app.get("/api/lessons/:id", (req, res) => {
  const lang = req.query.lang === "en" ? "en" : "ar";
  const lesson = getLesson(req.params.id);
  if (!lesson) return res.status(404).json({ error: "Lesson not found" });
  res.json({
    lesson: {
      id: lesson.id,
      title: pick(lesson.title, lang),
      category: lesson.category,
      difficulty: pick(lesson.difficulty, lang),
      duration: lesson.duration,
      summary: pick(lesson.summary, lang),
      inventor: pick(lesson.inventor, lang),
      evidence: (lesson.evidence || []).map((e) => ({
        source: e.source,
        detail: pick(e.detail, lang),
      })),
      correctUsage: pick(lesson.correctUsage, lang),
      sections: lesson.sections.map((s) => ({
        heading: pick(s.heading, lang),
        body: pick(s.body, lang),
      })),
      keyTerms: pick(lesson.keyTerms, lang),
      resources: lesson.resources || [],
    },
  });
});

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

app.get("/api/lessons/:id/quiz", (req, res) => {
  const lang = req.query.lang === "en" ? "en" : "ar";
  const quiz = getQuiz(req.params.id);
  if (!quiz.length)
    return res.status(404).json({ error: "No quiz for this lesson" });
  const requested = parseInt(req.query.count, 10);
  const count = [3, 5, 10, 15].includes(requested)
    ? Math.min(requested, quiz.length)
    : quiz.length;
  const picked = shuffle(quiz).slice(0, count);
  // Do not leak answerIndex/explanation before submission.
  const sanitized = picked.map((q) => ({
    id: q.id,
    prompt: pick(q.prompt, lang),
    options: pick(q.options, lang),
  }));
  res.json({ quiz: sanitized, available: quiz.length, count });
});

// ---------- Progress routes (auth) ----------
app.get("/api/progress", requireAuth, (req, res) => {
  res.json({ progress: getUserProgress(req.user.id) });
});

app.post("/api/progress/:lessonId", requireAuth, (req, res) => {
  const lesson = getLesson(req.params.lessonId);
  if (!lesson) return res.status(404).json({ error: "Lesson not found" });
  const saved = saveProgress(req.user.id, req.params.lessonId, req.body || {});
  res.json({ progress: saved });
});

app.post("/api/quiz/:lessonId/submit", requireAuth, (req, res) => {
  const lessonId = req.params.lessonId;
  const lang = req.query.lang === "en" ? "en" : "ar";
  const quiz = getQuiz(lessonId);
  if (!quiz.length)
    return res.status(404).json({ error: "No quiz for this lesson" });
  const { answers } = req.body || {}; // { qid: selectedIndex }
  // Grade only the questions that were actually asked (present in answers).
  const askedIds =
    answers && typeof answers === "object" ? Object.keys(answers) : [];
  const asked = quiz.filter((q) => askedIds.includes(q.id));
  const graded = asked.length ? asked : quiz;
  let score = 0;
  const review = graded.map((q) => {
    const selected =
      answers && Object.prototype.hasOwnProperty.call(answers, q.id)
        ? answers[q.id]
        : null;
    const correct = selected === q.answerIndex;
    if (correct) score += 1;
    return {
      id: q.id,
      prompt: pick(q.prompt, lang),
      options: pick(q.options, lang),
      selected,
      answerIndex: q.answerIndex,
      correct,
      explanation: pick(q.explanation, lang),
    };
  });
  const total = graded.length;
  recordQuizAttempt(req.user.id, lessonId, score, total, answers || {});
  const passed = score / total >= 0.7;
  saveProgress(req.user.id, lessonId, {
    status: passed ? "completed" : "in_progress",
    quizScore: score,
    quizTotal: total,
  });
  res.json({ score, total, passed, review });
});

// ---------- Practical Exam (mixed questions across all lessons) ----------
function allQuestionsFlat() {
  const out = [];
  for (const [lessonId, arr] of Object.entries(quizzes)) {
    const lesson = getLesson(lessonId);
    for (const q of arr) {
      out.push({ q, lessonId, lessonTitle: lesson ? lesson.title : lessonId });
    }
  }
  return out;
}

app.get("/api/exam", requireAuth, (req, res) => {
  const lang = req.query.lang === "en" ? "en" : "ar";
  const requested = parseInt(req.query.count, 10);
  const count = [5, 10, 15, 20].includes(requested) ? requested : 15;
  const flat = shuffle(allQuestionsFlat()).slice(0, count);
  const sanitized = flat.map(({ q, lessonId, lessonTitle }) => ({
    id: `${lessonId}::${q.id}`,
    lessonId,
    lessonTitle: pick(lessonTitle, lang),
    prompt: pick(q.prompt, lang),
    options: pick(q.options, lang),
  }));
  res.json({ exam: sanitized, count: sanitized.length });
});

app.post("/api/exam/submit", requireAuth, (req, res) => {
  const lang = req.query.lang === "en" ? "en" : "ar";
  const { answers } = req.body || {};
  const flat = allQuestionsFlat();
  const byKey = new Map(flat.map((x) => [`${x.lessonId}::${x.q.id}`, x]));
  const askedKeys = answers && typeof answers === "object" ? Object.keys(answers) : [];
  const graded = askedKeys.map((k) => byKey.get(k)).filter(Boolean);
  let score = 0;
  const review = graded.map(({ q, lessonId, lessonTitle }) => {
    const key = `${lessonId}::${q.id}`;
    const selected = Object.prototype.hasOwnProperty.call(answers, key) ? answers[key] : null;
    const correct = selected === q.answerIndex;
    if (correct) score += 1;
    return {
      id: key,
      lessonId,
      lessonTitle: pick(lessonTitle, lang),
      prompt: pick(q.prompt, lang),
      options: pick(q.options, lang),
      selected,
      answerIndex: q.answerIndex,
      correct,
      explanation: pick(q.explanation, lang),
    };
  });
  const total = graded.length;
  const passed = total > 0 && score / total >= 0.7;
  res.json({ score, total, passed, review });
});

app.get("/api/bookmarks", requireAuth, (req, res) => {
  res.json({ bookmarks: getBookmarks(req.user.id) });
});

app.post("/api/bookmarks/:lessonId", requireAuth, (req, res) => {
  const active = toggleBookmark(req.user.id, req.params.lessonId);
  res.json({ active, bookmarks: getBookmarks(req.user.id) });
});

app.get("/api/stats", requireAuth, (req, res) => {
  res.json({ stats: getUserStats(req.user.id) });
});

// ---------- Static serving (when dist exists) ----------
{
  const distDir = path.join(__dirname, "..", "dist");
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get("*", (req, res, next) => {
      if (req.path.startsWith("/api") || req.path.startsWith("/auth"))
        return next();
      res.sendFile(path.join(distDir, "index.html"));
    });
  }
}

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`\n  ML Learn server running at http://localhost:${PORT}`);
  if (!hasGoogle)
    console.log("  Google login disabled — use POST /auth/demo for local testing.");
  console.log(`  ${totalLessons} lessons, ${totalQuestions} quiz questions loaded.\n`);
});