import { DatabaseSync } from "node:sqlite";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, "data");
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const db = new DatabaseSync(path.join(dataDir, "mllearn.db"));
db.exec("PRAGMA journal_mode = WAL;");
db.exec("PRAGMA foreign_keys = ON;");

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    google_id     TEXT UNIQUE,
    username      TEXT UNIQUE,
    password_hash TEXT,
    email         TEXT UNIQUE,
    name          TEXT,
    avatar        TEXT,
    provider      TEXT DEFAULT 'local',
    created_at    TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS progress (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id       INTEGER NOT NULL,
    lesson_id     TEXT NOT NULL,
    status        TEXT DEFAULT 'not_started',
    quiz_score    INTEGER DEFAULT 0,
    quiz_total    INTEGER DEFAULT 0,
    last_position INTEGER DEFAULT 0,
    updated_at    TEXT DEFAULT (datetime('now')),
    UNIQUE(user_id, lesson_id),
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS quiz_attempts (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id       INTEGER NOT NULL,
    lesson_id     TEXT NOT NULL,
    score         INTEGER NOT NULL,
    total         INTEGER NOT NULL,
    answers       TEXT,
    created_at    TEXT DEFAULT (datetime('now')),
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS bookmarks (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id       INTEGER NOT NULL,
    lesson_id     TEXT NOT NULL,
    created_at    TEXT DEFAULT (datetime('now')),
    UNIQUE(user_id, lesson_id),
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
  );
`);

// ---------- migrations (add columns if missing) ----------
function ensureColumn(table, column, def) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all();
  if (!cols.some((c) => c.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${def}`);
  }
}
ensureColumn("users", "username", "TEXT");
ensureColumn("users", "password_hash", "TEXT");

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

// ---------- users ----------
export function createLocalUser({ username, password, name }) {
  const uname = String(username || "").trim().toLowerCase();
  if (!uname || uname.length < 3)
    throw new Error("اسم المستخدم يجب أن يكون 3 أحرف على الأقل");
  if (!password || password.length < 4)
    throw new Error("كلمة المرور يجب أن تكون 4 أحرف على الأقل");
  const exists = db
    .prepare("SELECT id FROM users WHERE username = ?")
    .get(uname);
  if (exists) throw new Error("اسم المستخدم موجود بالفعل");
  const info = db
    .prepare(
      "INSERT INTO users (username, password_hash, name, email, provider) VALUES (?, ?, ?, ?, 'local')"
    )
    .run(uname, hashPassword(password), name || uname, `${uname}@local.dev`);
  return db.prepare("SELECT * FROM users WHERE id = ?").get(info.lastInsertRowid);
}

export function authenticateLocalUser({ username, password }) {
  const uname = String(username || "").trim().toLowerCase();
  const user = db
    .prepare("SELECT * FROM users WHERE username = ?")
    .get(uname);
  if (!user || !verifyPassword(password, user.password_hash)) {
    throw new Error("اسم المستخدم أو كلمة المرور غير صحيحة");
  }
  return user;
}

export function upsertGoogleUser({ googleId, email, name, avatar }) {
  const existing = db
    .prepare("SELECT * FROM users WHERE google_id = ?")
    .get(googleId);
  if (existing) {
    db.prepare(
      "UPDATE users SET email = ?, name = ?, avatar = ? WHERE id = ?"
    ).run(email, name, avatar, existing.id);
    return db.prepare("SELECT * FROM users WHERE id = ?").get(existing.id);
  }
  const info = db
    .prepare(
      "INSERT INTO users (google_id, email, name, avatar, provider) VALUES (?, ?, ?, ?, 'google')"
    )
    .run(googleId, email, name, avatar);
  return db.prepare("SELECT * FROM users WHERE id = ?").get(info.lastInsertRowid);
}

export function findUserById(id) {
  return db.prepare("SELECT * FROM users WHERE id = ?").get(id);
}

// ---------- progress ----------
export function getUserProgress(userId) {
  return db.prepare("SELECT * FROM progress WHERE user_id = ?").all(userId);
}

export function saveProgress(userId, lessonId, data) {
  const { status, quizScore, quizTotal, lastPosition } = data;
  db.prepare(
    `INSERT INTO progress (user_id, lesson_id, status, quiz_score, quiz_total, last_position, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
     ON CONFLICT(user_id, lesson_id) DO UPDATE SET
       status = excluded.status,
       quiz_score = excluded.quiz_score,
       quiz_total = excluded.quiz_total,
       last_position = excluded.last_position,
       updated_at = datetime('now')`
  ).run(
    userId,
    lessonId,
    status ?? "not_started",
    quizScore ?? 0,
    quizTotal ?? 0,
    lastPosition ?? 0
  );
  return db
    .prepare("SELECT * FROM progress WHERE user_id = ? AND lesson_id = ?")
    .get(userId, lessonId);
}

export function recordQuizAttempt(userId, lessonId, score, total, answers) {
  db.prepare(
    "INSERT INTO quiz_attempts (user_id, lesson_id, score, total, answers) VALUES (?, ?, ?, ?, ?)"
  ).run(userId, lessonId, score, total, JSON.stringify(answers));
  return db
    .prepare(
      "SELECT * FROM quiz_attempts WHERE user_id = ? AND lesson_id = ? ORDER BY created_at DESC LIMIT 1"
    )
    .get(userId, lessonId);
}

export function toggleBookmark(userId, lessonId) {
  const existing = db
    .prepare("SELECT * FROM bookmarks WHERE user_id = ? AND lesson_id = ?")
    .get(userId, lessonId);
  if (existing) {
    db.prepare("DELETE FROM bookmarks WHERE id = ?").run(existing.id);
    return false;
  }
  db.prepare("INSERT INTO bookmarks (user_id, lesson_id) VALUES (?, ?)").run(
    userId,
    lessonId
  );
  return true;
}

export function getBookmarks(userId) {
  return db
    .prepare("SELECT lesson_id FROM bookmarks WHERE user_id = ?")
    .all(userId)
    .map((r) => r.lesson_id);
}

export function getUserStats(userId) {
  const progress = getUserProgress(userId);
  const completed = progress.filter((p) => p.status === "completed").length;
  const inProgress = progress.filter((p) => p.status === "in_progress").length;
  const totalScore = progress.reduce((s, p) => s + (p.quiz_score || 0), 0);
  const totalQuiz = progress.reduce((s, p) => s + (p.quiz_total || 0), 0);
  const attempts = db
    .prepare("SELECT COUNT(*) AS c FROM quiz_attempts WHERE user_id = ?")
    .get(userId).c;
  const bookmarks = getBookmarks(userId);
  return {
    completed,
    inProgress,
    totalLessons: progress.length,
    totalScore,
    totalQuiz,
    accuracy: totalQuiz ? Math.round((totalScore / totalQuiz) * 100) : 0,
    attempts,
    bookmarks,
  };
}

export default db;