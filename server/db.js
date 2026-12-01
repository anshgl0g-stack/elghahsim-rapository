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

export async function initDb() {
  if (initialized) return;
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id            SERIAL PRIMARY KEY,
        google_id     TEXT UNIQUE,
        username      TEXT UNIQUE,
        password_hash TEXT,
        email         TEXT UNIQUE,
        name          TEXT,
        avatar        TEXT,
        provider      TEXT DEFAULT 'local',
        role          TEXT DEFAULT 'user',
        created_at    TIMESTAMPTZ DEFAULT NOW()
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
        UNIQUE(user_id, lesson_id)
      );

      CREATE TABLE IF NOT EXISTS quiz_attempts (
        id            SERIAL PRIMARY KEY,
        user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        lesson_id     TEXT NOT NULL,
        score         INTEGER NOT NULL,
        total         INTEGER NOT NULL,
        answers       TEXT,
        created_at    TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS bookmarks (
        id            SERIAL PRIMARY KEY,
        user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        lesson_id     TEXT NOT NULL,
        created_at    TIMESTAMPTZ DEFAULT NOW(),
        UNIQUE(user_id, lesson_id)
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
    `);

    // migrations
    await ensureColumn(client, "users", "username", "TEXT");
    await ensureColumn(client, "users", "password_hash", "TEXT");
    await ensureColumn(client, "users", "role", "TEXT DEFAULT 'user'");
  } finally {
    client.release();
  }
  initialized = true;
  console.log("[db] Neon Postgres initialized");
}

async function ensureColumn(client, table, column, def) {
  const res = await client.query(
    `SELECT 1 FROM information_schema.columns WHERE table_name = $1 AND column_name = $2`,
    [table, column]
  );
  if (res.rowCount === 0) {
    await client.query(`ALTER TABLE ${table} ADD COLUMN ${column} ${def}`);
  }
}

// ---------- password hashing (scrypt) ----------
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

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

// ---------- users ----------
export async function createLocalUser({ username, password, name }) {
  const uname = String(username || "").trim().toLowerCase();
  if (!uname || uname.length < 3)
    throw new Error("اسم المستخدم يجب أن يكون 3 أحرف على الأقل");
  if (!password || password.length < 4)
    throw new Error("كلمة المرور يجب أن تكون 4 أحرف على الأقل");
  const exists = await pool.query("SELECT id FROM users WHERE username = $1", [uname]);
  if (exists.rowCount > 0) throw new Error("اسم المستخدم موجود بالفعل");
  const role = uname === "elghashim" ? "admin" : "user";
  const ins = await pool.query(
    `INSERT INTO users (username, password_hash, name, email, provider, role)
     VALUES ($1, $2, $3, $4, 'local', $5) RETURNING *`,
    [uname, hashPassword(password), name || uname, `${uname}@local.dev`, role]
  );
  return row(ins);
}

export async function authenticateLocalUser({ username, password }) {
  const uname = String(username || "").trim().toLowerCase();
  const res = await pool.query("SELECT * FROM users WHERE username = $1", [uname]);
  const user = row(res);
  if (!user || !verifyPassword(password, user.password_hash)) {
    throw new Error("اسم المستخدم أو كلمة المرور غير صحيحة");
  }
  return user;
}

export async function upsertGoogleUser({ googleId, email, name, avatar }) {
  const existing = await pool.query("SELECT * FROM users WHERE google_id = $1", [googleId]);
  if (existing.rowCount > 0) {
    const id = existing.rows[0].id;
    await pool.query(
      "UPDATE users SET email = $1, name = $2, avatar = $3 WHERE id = $4",
      [email, name, avatar, id]
    );
    return row(await pool.query("SELECT * FROM users WHERE id = $1", [id]));
  }
  const ins = await pool.query(
    `INSERT INTO users (google_id, email, name, avatar, provider)
     VALUES ($1, $2, $3, $4, 'google') RETURNING *`,
    [googleId, email, name, avatar]
  );
  return row(ins);
}

export async function findUserById(id) {
  return row(await pool.query("SELECT * FROM users WHERE id = $1", [id]));
}

// ---------- visitor logs ----------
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

// ---------- progress ----------
export async function getUserProgress(userId) {
  return rows(await pool.query("SELECT * FROM progress WHERE user_id = $1", [userId]));
}

export async function saveProgress(userId, lessonId, data) {
  const { status, quizScore, quizTotal, lastPosition } = data;
  await pool.query(
    `INSERT INTO progress (user_id, lesson_id, status, quiz_score, quiz_total, last_position, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, NOW())
     ON CONFLICT(user_id, lesson_id) DO UPDATE SET
       status = EXCLUDED.status,
       quiz_score = EXCLUDED.quiz_score,
       quiz_total = EXCLUDED.quiz_total,
       last_position = EXCLUDED.last_position,
       updated_at = NOW()`,
    [userId, lessonId, status ?? "not_started", quizScore ?? 0, quizTotal ?? 0, lastPosition ?? 0]
  );
  return row(await pool.query(
    "SELECT * FROM progress WHERE user_id = $1 AND lesson_id = $2",
    [userId, lessonId]
  ));
}

export async function recordQuizAttempt(userId, lessonId, score, total, answers) {
  await pool.query(
    "INSERT INTO quiz_attempts (user_id, lesson_id, score, total, answers) VALUES ($1, $2, $3, $4, $5)",
    [userId, lessonId, score, total, JSON.stringify(answers)]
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

export async function getUserStats(userId) {
  const progress = await getUserProgress(userId);
  const completed = progress.filter((p) => p.status === "completed").length;
  const inProgress = progress.filter((p) => p.status === "in_progress").length;
  const totalScore = progress.reduce((s, p) => s + (p.quiz_score || 0), 0);
  const totalQuiz = progress.reduce((s, p) => s + (p.quiz_total || 0), 0);
  const attemptsRes = await pool.query(
    "SELECT COUNT(*)::int AS c FROM quiz_attempts WHERE user_id = $1",
    [userId]
  );
  const bookmarks = await getBookmarks(userId);
  return {
    completed,
    inProgress,
    totalLessons: progress.length,
    totalScore,
    totalQuiz,
    accuracy: totalQuiz ? Math.round((totalScore / totalQuiz) * 100) : 0,
    attempts: attemptsRes.rows[0].c,
    bookmarks,
  };
}

export default pool;
