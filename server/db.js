// Copyright (c) 2026 elghashim. All rights reserved. See LICENSE.
import { neonConfig, Pool } from "@neondatabase/serverless";
import ws from "ws";
import crypto from "node:crypto";

neonConfig.webSocketConstructor = ws;

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.warn("[db] DATABASE_URL not set. Database operations will fail until configured.");
}

export const pool = new Pool({ connectionString });

let initialized = false;

export class AuthError extends Error {}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

const DUMMY_HASH = hashPassword(crypto.randomBytes(16).toString("hex"));
const RESERVED_USERNAMES = new Set(["elghashim", "admin", "root", "support", "moderator"]);

function verifyPassword(password, stored) {
  if (!stored) return false;
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const test = crypto.scryptSync(password, salt, 64).toString("hex");
  const a = Buffer.from(hash, "hex");
  const b = Buffer.from(test, "hex");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function row(r) { return r.rows[0] || null; }
function rows(r) { return r.rows; }

export async function initDb() {
  if (initialized) return;
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id            SERIAL PRIMARY KEY,
        github_id     TEXT UNIQUE,
        username      TEXT UNIQUE,
        password_hash TEXT,
        email         TEXT UNIQUE,
        name          TEXT,
        avatar        TEXT,
        provider      TEXT DEFAULT 'local',
        role          TEXT DEFAULT 'user',
        created_at    TIMESTAMPTZ DEFAULT NOW(),
        last_profile_change TIMESTAMPTZ
      );

      CREATE TABLE IF NOT EXISTS progress (
        id            SERIAL PRIMARY KEY,
        user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        lesson_id     TEXT NOT NULL,
        status        TEXT DEFAULT 'not_started',
        quiz_score    INTEGER DEFAULT 0,
        quiz_total    INTEGER DEFAULT 0,
        last_position INTEGER DEFAULT 0,
        updated_at    TIMESTAMPTZ DEFAULT NOW(),
        completed_at  TIMESTAMPTZ,
        completion_duration_sec INTEGER DEFAULT 0,
        UNIQUE(user_id, lesson_id)
      );

      CREATE TABLE IF NOT EXISTS quiz_attempts (
        id            SERIAL PRIMARY KEY,
        user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        lesson_id     TEXT NOT NULL,
        score         INTEGER NOT NULL,
        total         INTEGER NOT NULL,
        answers       TEXT,
        duration_sec  INTEGER DEFAULT 0,
        mode          TEXT DEFAULT 'quiz',
        created_at    TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS bookmarks (
        id            SERIAL PRIMARY KEY,
        user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        lesson_id     TEXT NOT NULL,
        created_at    TIMESTAMPTZ DEFAULT NOW(),
        UNIQUE(user_id, lesson_id)
      );

      CREATE TABLE IF NOT EXISTS achievements (
        id           SERIAL PRIMARY KEY,
        user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        key          TEXT NOT NULL,
        title        TEXT NOT NULL,
        meta         JSONB DEFAULT '{}'::jsonb,
        awarded_at   TIMESTAMPTZ DEFAULT NOW(),
        UNIQUE(user_id, key)
      );

      CREATE TABLE IF NOT EXISTS premium_requests (
        id         SERIAL PRIMARY KEY,
        user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        code       TEXT UNIQUE NOT NULL,
        plan       TEXT NOT NULL,
        status     TEXT DEFAULT 'pending',
        created_at TIMESTAMPTZ DEFAULT NOW(),
        approved_at TIMESTAMPTZ
      );

      CREATE TABLE IF NOT EXISTS visitor_logs (
        id         SERIAL PRIMARY KEY,
        user_id    INTEGER REFERENCES users(id) ON DELETE SET NULL,
        username   TEXT,
        ip         TEXT,
        user_agent TEXT,
        path       TEXT,
        action     TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS session (
        sid    VARCHAR NOT NULL COLLATE "default" PRIMARY KEY,
        sess   JSON NOT NULL,
        expire TIMESTAMP(6) NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_session_expire ON session (expire);

      CREATE TABLE IF NOT EXISTS rate_limits (
        key TEXT PRIMARY KEY,
        count INTEGER NOT NULL,
        reset_at TIMESTAMPTZ NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_rate_limits_reset ON rate_limits (reset_at);

      CREATE TABLE IF NOT EXISTS premium_requests (
        id         SERIAL PRIMARY KEY,
        user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        code       TEXT UNIQUE NOT NULL,
        plan       TEXT NOT NULL,
        status     TEXT DEFAULT 'pending',
        created_at TIMESTAMPTZ DEFAULT NOW(),
        approved_at TIMESTAMPTZ
      );

      CREATE TABLE IF NOT EXISTS admin_logs (
        id            SERIAL PRIMARY KEY,
        admin_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        action        TEXT NOT NULL,
        target_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        created_at    TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS xp_logs (
        id         SERIAL PRIMARY KEY,
        user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        action     TEXT NOT NULL,
        amount     INTEGER NOT NULL,
        lesson_id  TEXT,
        chapter_id TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_xp_logs_user_action_date ON xp_logs (user_id, action, lesson_id, DATE(created_at));
    `);

    await ensureColumn(client, "users", "username", "TEXT");
    await ensureColumn(client, "users", "password_hash", "TEXT");
    await ensureColumn(client, "users", "role", "TEXT DEFAULT 'user'");
    await ensureColumn(client, "users", "last_profile_change", "TIMESTAMPTZ");
    await ensureColumn(client, "users", "reg_ip", "TEXT");
    await ensureColumn(client, "users", "hearts", "INTEGER DEFAULT 10");
    await ensureColumn(client, "users", "hearts_refill_at", "TIMESTAMPTZ");
    await ensureColumn(client, "users", "streak_count", "INTEGER DEFAULT 0");
    await ensureColumn(client, "users", "last_study_date", "DATE");
    await ensureColumn(client, "users", "xp", "INTEGER DEFAULT 0");
    await ensureColumn(client, "users", "level", "INTEGER DEFAULT 1");
    await ensureColumn(client, "users", "total_lessons_completed", "INTEGER DEFAULT 0");
    await ensureColumn(client, "users", "total_quizzes_completed", "INTEGER DEFAULT 0");
    await ensureColumn(client, "users", "total_exams_passed", "INTEGER DEFAULT 0");
    await ensureColumn(client, "users", "league", "VARCHAR DEFAULT 'bronze'");
    await ensureColumn(client, "users", "league_position", "INTEGER DEFAULT 0");
    await ensureColumn(client, "progress", "completed_at", "TIMESTAMPTZ");
    await ensureColumn(client, "progress", "completion_duration_sec", "INTEGER DEFAULT 0");
    await ensureColumn(client, "quiz_attempts", "duration_sec", "INTEGER DEFAULT 0");
    await ensureColumn(client, "quiz_attempts", "mode", "TEXT DEFAULT 'quiz'");
  } finally {
    client.release();
  }
  initialized = true;
  console.log("[db] Neon Postgres initialized");
}

async function ensureColumn(client, table, column, def) {
  if (!/^[a-z_]+$/.test(table) || !/^[a-z_]+$/.test(column)) {
    throw new Error("Invalid identifier");
  }
  const res = await client.query(
    `SELECT 1 FROM information_schema.columns WHERE table_name = $1 AND column_name = $2`,
    [table, column]
  );
  if (res.rowCount === 0) {
    await client.query("ALTER TABLE " + table + " ADD COLUMN " + column + " " + def);
  }
}

export async function createLocalUser({ username, password, name, regIp }) {
  const uname = String(username || "").trim().toLowerCase();
  if (!/^[a-z0-9_]{3,30}$/.test(uname)) throw new Error("اسم المستخدم: 3-30 حرفاً إنجليزياً صغيراً أو أرقام أو _");
  if (RESERVED_USERNAMES.has(uname)) throw new Error("اسم المستخدم غير متاح");
  if (!password || password.length < 8)
    throw new Error("كلمة المرور يجب أن تكون 8 أحرف على الأقل");
  const exists = await pool.query("SELECT id FROM users WHERE username = $1", [uname]);
  if (exists.rowCount > 0) throw new Error("اسم المستخدم موجود بالفعل");
  const role = "user";
  const ins = await pool.query(
    `INSERT INTO users (username, password_hash, name, email, provider, role, reg_ip)
     VALUES ($1, $2, $3, $4, 'local', $5, $6) RETURNING *`,
    [uname, hashPassword(password), name || uname, `${uname}@local.dev`, role, regIp || null]
  );
  return row(ins);
}

export async function countUsersByRegIp(ip) {
  return 0;
}

export async function updateAccount(userId, { username, name, password, currentPassword } = {}) {
  const cur = await findUserById(userId);
  if (!cur) return { error: "المستخدم غير موجود" };
  const sets = []; const vals = []; let idx = 1;
  if (username != null) {
    const u = String(username).trim().toLowerCase();
    if (!/^[a-z0-9_]{3,30}$/.test(u)) return { error: "اسم المستخدم غير صالح" };
    if (RESERVED_USERNAMES.has(u)) return { error: "اسم المستخدم غير متاح" };
    if (cur.last_profile_change) {
      const days = (Date.now() - new Date(cur.last_profile_change).getTime()) / 86400000;
      if (days < 60) return { error: `يمكنك تغيير اسم المستخدم بعد ${Math.ceil(60 - days)} يوماً` };
    }
    const ex = await pool.query("SELECT id FROM users WHERE username = $1 AND id <> $2", [u, userId]);
    if (ex.rowCount > 0) return { error: "اسم المستخدم موجود" };
    sets.push("username = $" + idx++); vals.push(u);
    sets.push("last_profile_change = $" + idx++); vals.push(new Date().toISOString());
  }
  if (name != null) {
    const n = String(name).trim().slice(0, 60);
    if (!n) return { error: "الاسم مطلوب" };
    sets.push("name = $" + idx++); vals.push(n);
  }
  if (password != null && password !== "") {
    if (!currentPassword || !verifyPassword(String(currentPassword), cur.password_hash)) return { error: "كلمة المرور الحالية غير صحيحة" };
    if (String(password).length < 8) return { error: "كلمة المرور 8 أحرف على الأقل" };
    sets.push("password_hash = $" + idx++); vals.push(hashPassword(String(password)));
  }
  if (!sets.length) return { error: "لا توجد تغييرات" };
  vals.push(userId);
  await pool.query("UPDATE users SET " + sets.join(", ") + " WHERE id = $" + idx, vals);
  return { user: await findUserById(userId) };
}

export async function authenticateLocalUser({ username, password }) {
  const uname = String(username || "").trim().toLowerCase();
  const user = row(await pool.query("SELECT * FROM users WHERE username = $1", [uname]));
  const ok = verifyPassword(String(password ?? ""), user?.password_hash || DUMMY_HASH);
  if (!user || !ok) throw new AuthError("اسم المستخدم أو كلمة المرور غير صحيحة");
  return user;
}

export async function findUserById(id) {
  return row(await pool.query("SELECT * FROM users WHERE id = $1", [id]));
}

export async function logVisit({ userId, username, ip, userAgent, path: p, action }) {
  try {
    await pool.query(
      `INSERT INTO visitor_logs (user_id, username, ip, user_agent, path, action)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [userId || null, username || null, ip || null, (userAgent || "").slice(0, 500), p || null, action || null]
    );
  } catch (e) {
    console.error("[db] logVisit failed", e.message);
  }
}

export async function getVisitorLogs(limit = 200) {
  return rows(await pool.query(
    `SELECT vl.*, u.email, u.provider, u.role
     FROM visitor_logs vl
     LEFT JOIN users u ON u.id = vl.user_id
     ORDER BY vl.created_at DESC
     LIMIT $1`,
    [limit]
  ));
}

export async function getAllUsers() {
  return rows(await pool.query(
    `SELECT id, username, name, email, provider, role, avatar, created_at,
            (SELECT ip FROM visitor_logs v WHERE v.user_id = users.id ORDER BY v.created_at DESC LIMIT 1) AS last_ip,
            (SELECT created_at FROM visitor_logs v WHERE v.user_id = users.id ORDER BY v.created_at DESC LIMIT 1) AS last_seen
     FROM users ORDER BY created_at DESC`
  ));
}

export async function getUserProgress(userId) {
  return rows(await pool.query("SELECT * FROM progress WHERE user_id = $1", [userId]));
}

export async function saveProgress(userId, lessonId, data) {
  const { status, quizScore, quizTotal, lastPosition, completionDurationSec } = data;
  const completedAt = status === "completed" ? new Date().toISOString() : null;
  await pool.query(
    `INSERT INTO progress (user_id, lesson_id, status, quiz_score, quiz_total, last_position, completed_at, completion_duration_sec, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
     ON CONFLICT(user_id, lesson_id) DO UPDATE SET
       status = EXCLUDED.status,
       quiz_score = GREATEST(progress.quiz_score, EXCLUDED.quiz_score),
       quiz_total = CASE WHEN EXCLUDED.quiz_total >= progress.quiz_total THEN EXCLUDED.quiz_total ELSE progress.quiz_total END,
       last_position = EXCLUDED.last_position,
       completed_at = COALESCE(progress.completed_at, EXCLUDED.completed_at),
       completion_duration_sec = CASE
         WHEN EXCLUDED.completion_duration_sec > 0 AND (progress.completion_duration_sec = 0 OR EXCLUDED.completion_duration_sec < progress.completion_duration_sec)
           THEN EXCLUDED.completion_duration_sec
         ELSE progress.completion_duration_sec
       END,
       updated_at = NOW()`,
    [userId, lessonId, status ?? "not_started", quizScore ?? 0, quizTotal ?? 0, lastPosition ?? 0, completedAt, completionDurationSec ?? 0]
  );
  return row(await pool.query(
    "SELECT * FROM progress WHERE user_id = $1 AND lesson_id = $2",
    [userId, lessonId]
  ));
}

export async function recordQuizAttempt(userId, lessonId, score, total, answers, meta = {}) {
  const durationSec = Math.max(0, Number(meta.durationSec || 0));
  const mode = ["quiz", "practice", "exam"].includes(meta.mode) ? meta.mode : "quiz";
  await pool.query(
    "INSERT INTO quiz_attempts (user_id, lesson_id, score, total, answers, duration_sec, mode) VALUES ($1, $2, $3, $4, $5, $6, $7)",
    [userId, lessonId, score, total, JSON.stringify(answers), durationSec, mode]
  );
  return row(await pool.query(
    "SELECT * FROM quiz_attempts WHERE user_id = $1 AND lesson_id = $2 ORDER BY created_at DESC LIMIT 1",
    [userId, lessonId]
  ));
}

export async function toggleBookmark(userId, lessonId) {
  const existing = await pool.query(
    "SELECT * FROM bookmarks WHERE user_id = $1 AND lesson_id = $2",
    [userId, lessonId]
  );
  if (existing.rowCount > 0) {
    await pool.query("DELETE FROM bookmarks WHERE id = $1", [existing.rows[0].id]);
    return false;
  }
  await pool.query(
    "INSERT INTO bookmarks (user_id, lesson_id) VALUES ($1, $2)",
    [userId, lessonId]
  );
  return true;
}

export async function getBookmarks(userId) {
  const res = await pool.query("SELECT lesson_id FROM bookmarks WHERE user_id = $1", [userId]);
  return res.rows.map((r) => r.lesson_id);
}

export async function getAchievements(userId) {
  return rows(await pool.query(
    "SELECT * FROM achievements WHERE user_id = $1 ORDER BY awarded_at DESC",
    [userId]
  ));
}

export async function getHearts(userId) {
  let u = await findUserById(userId);
  if (!u) return { hearts: 10, refillAt: null, unlimited: false };
  const isAdmin = u.role === "admin";
  if (isAdmin) return { hearts: 999, refillAt: null, unlimited: true };
  if ((u.hearts ?? 10) <= 0 && u.hearts_refill_at && new Date() >= new Date(u.hearts_refill_at)) {
    await pool.query("UPDATE users SET hearts = 10, hearts_refill_at = NULL WHERE id = $1", [userId]);
    u = await findUserById(userId);
  }
  return { hearts: u.hearts ?? 10, refillAt: u.hearts_refill_at || null, unlimited: false };
}

export async function consumeHearts(userId, n = 1) {
  const g = await getHearts(userId);
  if (g.unlimited) return { hearts: 999, locked: false, refillAt: null, unlimited: true };
  const u = await findUserById(userId);
  const cur = u.hearts ?? 10;
  if (cur <= 0) return { hearts: 0, locked: true, refillAt: u.hearts_refill_at || null, unlimited: false };
  const nh = Math.max(0, cur - Math.max(1, n));
  let refill = u.hearts_refill_at || null;
  if (nh === 0 && !refill) refill = new Date(Date.now() + 4 * 3600 * 1000).toISOString();
  await pool.query("UPDATE users SET hearts = $1, hearts_refill_at = $2 WHERE id = $3", [nh, refill, userId]);
  return { hearts: nh, locked: nh === 0, refillAt: refill, unlimited: false };
}

export async function touchStreak(userId) {
  const u = await findUserById(userId);
  const today = new Date().toISOString().slice(0, 10);
  const last = u.last_study_date ? new Date(u.last_study_date).toISOString().slice(0, 10) : null;
  if (last === today) return u.streak_count || 0;
  const yest = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  const ns = last === yest ? (u.streak_count || 0) + 1 : 1;
  await pool.query("UPDATE users SET streak_count = $1, last_study_date = $2 WHERE id = $3", [ns, today, userId]);
  return ns;
}

export async function awardAchievement(userId, key, title, meta = {}) {
  const res = await pool.query(
    `INSERT INTO achievements (user_id, key, title, meta)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (user_id, key) DO NOTHING
     RETURNING *`,
    [userId, key, title, JSON.stringify(meta)]
  );
  return row(res);
}

export async function evaluateMathaber(userId) {
  const res = await pool.query(
    `SELECT lesson_id, completed_at, completion_duration_sec
     FROM progress
     WHERE user_id = $1 AND status = 'completed' AND completed_at IS NOT NULL
     ORDER BY completed_at DESC
     LIMIT 3`,
    [userId]
  );
  const rows3 = res.rows;
  if (rows3.length < 3) return null;
  const allFast = rows3.every((r) => Number(r.completion_duration_sec) > 0 && Number(r.completion_duration_sec) <= 1800);
  if (!allFast) return null;
  const key = "mathaber_3_under_30";
  const title = "المثابر";
  return awardAchievement(userId, key, title, {
    lessons: rows3.map((r) => r.lesson_id),
    thresholdSec: 1800,
  });
}

export async function getUserStats(userId) {
  const progress = await getUserProgress(userId);
  const completed = progress.filter((p) => p.status === "completed").length;
  const inProgress = progress.filter((p) => p.status === "in_progress").length;
  const totalScore = progress.reduce((s, p) => s + (p.quiz_score || 0), 0);
  const totalQuiz = progress.reduce((s, p) => s + (p.quiz_total || 0), 0);
  const attemptsRes = await pool.query(
    "SELECT COUNT(*)::int AS c, COALESCE(AVG(duration_sec),0)::int AS avg_duration, COALESCE(AVG(score::float / NULLIF(total,0)),0) AS avg_acc FROM quiz_attempts WHERE user_id = $1",
    [userId]
  );
  const examRes = await pool.query(
    "SELECT COUNT(*)::int AS c, COALESCE(AVG(duration_sec),0)::int AS avg_duration, COALESCE(AVG(score::float / NULLIF(total,0)),0) AS avg_acc FROM quiz_attempts WHERE user_id = $1 AND mode = 'exam'",
    [userId]
  );
  const bookmarks = await getBookmarks(userId);
  const achievements = await getAchievements(userId);
  const attemptRow = attemptsRes.rows[0] || {};
  const examRow = examRes.rows[0] || {};
  return {
    completed,
    inProgress,
    totalLessons: progress.length,
    totalScore,
    totalQuiz,
    accuracy: totalQuiz ? Math.round((totalScore / totalQuiz) * 100) : 0,
    attempts: attemptRow.c || 0,
    avgDurationSec: attemptRow.avg_duration || 0,
    avgAccuracyRate: Math.round((Number(attemptRow.avg_acc || 0)) * 100),
    examAttempts: examRow.c || 0,
    examAvgDurationSec: examRow.avg_duration || 0,
    examAccuracy: Math.round((Number(examRow.avg_acc || 0)) * 100),
    bookmarks,
    achievements,
  };
}

const XP_RULES = {
  lesson_complete: 10,
  quiz_correct: 5,
  exam_correct: 10,
  video_complete: 15,
  daily_streak: 3,
  chapter_complete: 100,
  game_win: 10,
  game_bonus: 20,
};

const LEVEL_THRESHOLDS = [
  { level: 1, xp: 0, title_ar: "مبتدئ", color: "#9ca3af" },
  { level: 2, xp: 100, title_ar: "متعلم", color: "#3b82f6" },
  { level: 3, xp: 300, title_ar: "متوسط", color: "#10b981" },
  { level: 4, xp: 700, title_ar: "متقدم", color: "#f59e0b" },
  { level: 5, xp: 1500, title_ar: "خبير", color: "#ef4444" },
  { level: 6, xp: 3000, title_ar: "محترف", color: "#8b5cf6" },
  { level: 7, xp: 6000, title_ar: "أسطورة", color: "#fbbf24" },
  { level: 8, xp: 10000, title_ar: "Grand Master", color: "#ec4899" },
];

function calculateLevel(xp) {
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_THRESHOLDS[i].xp) {
      return LEVEL_THRESHOLDS[i];
    }
  }
  return LEVEL_THRESHOLDS[0];
}

function getXpToNextLevel(level, xp) {
  const current = LEVEL_THRESHOLDS.find(l => l.level === level);
  const next = LEVEL_THRESHOLDS.find(l => l.level === level + 1);
  if (!next) return 0;
  return next.xp - xp;
}

export async function awardXp(userId, action, amount, lessonId = null, chapterId = null) {
  const validActions = ['lesson_complete', 'quiz_correct', 'exam_correct', 'video_complete', 'daily_streak', 'chapter_complete', 'game_win', 'game_bonus'];
  if (!validActions.includes(action)) {
    throw new Error("Invalid action");
  }
  const expectedAmount = XP_RULES[action];
  if (amount !== expectedAmount) {
    throw new Error(`Invalid amount for action ${action}`);
  }
  const today = new Date().toISOString().slice(0, 10);
  const existingLog = await pool.query(
    `SELECT 1 FROM xp_logs WHERE user_id = $1 AND action = $2 AND lesson_id = $3 AND DATE(created_at) = $4`,
    [userId, action, lessonId, today]
  );
  if (existingLog.rowCount > 0) {
    throw new Error("Already awarded XP for this action today");
  }
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      `INSERT INTO xp_logs (user_id, action, amount, lesson_id, chapter_id) VALUES ($1, $2, $3, $4, $5)`,
      [userId, action, amount, lessonId, chapterId]
    );
    const result = await client.query(
      `UPDATE users SET xp = xp + $1 WHERE id = $2 RETURNING xp, level`,
      [amount, userId]
    );
    const { xp, level } = result.rows[0];
    const newLevelInfo = calculateLevel(xp);
    const levelUp = newLevelInfo.level > level;
    if (levelUp) {
      await client.query(
        `UPDATE users SET level = $1 WHERE id = $2`,
        [newLevelInfo.level, userId]
      );
      await awardAchievement(userId, `level_${newLevelInfo.level}`, `المستوى ${newLevelInfo.level}`, { level: newLevelInfo.level });
    }
    await client.query("COMMIT");
    const xpToNext = getXpToNextLevel(newLevelInfo.level, xp);
    return {
      xp,
      level: newLevelInfo.level,
      levelUp,
      xp_to_next: xpToNext,
      newTitle: newLevelInfo.title_ar,
      badgeColor: newLevelInfo.color,
    };
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
}

export async function getUserXp(userId) {
  const user = await pool.query(
    `SELECT xp, level, streak_days, last_active_date, total_lessons_completed, total_quizzes_completed, total_exams_passed, league, league_position FROM users WHERE id = $1`,
    [userId]
  );
  if (user.rowCount === 0) return null;
  const { xp, level, streak_days, last_active_date, total_lessons_completed, total_quizzes_completed, total_exams_passed, league, league_position } = user.rows[0];
  const levelInfo = calculateLevel(xp);
  const xpToNext = getXpToNextLevel(level, xp);
  return {
    xp,
    level,
    title_ar: levelInfo.title_ar,
    badge_color: levelInfo.color,
    xp_to_next: xpToNext,
    streak_days: streak_days || 0,
    last_active_date: last_active_date || null,
    total_lessons_completed: total_lessons_completed || 0,
    total_quizzes_completed: total_quizzes_completed || 0,
    total_exams_passed: total_exams_passed || 0,
    league: league || 'bronze',
    league_position: league_position || 0,
  };
}

export default pool;