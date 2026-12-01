import { DatabaseSync } from "node:sqlite";
import session from "express-session";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, "data");
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const db = new DatabaseSync(path.join(dataDir, "sessions.db"));
db.exec(`
  CREATE TABLE IF NOT EXISTS sessions (
    sid   TEXT PRIMARY KEY,
    data  TEXT NOT NULL,
    expires INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires);
`);

const prune = () => {
  try {
    db.prepare("DELETE FROM sessions WHERE expires <= ?").run(Date.now());
  } catch {}
};
setInterval(prune, 1000 * 60 * 15).unref?.();

export function SQLiteSessionStore(options = {}) {
  this.options = options || {};
}

SQLiteSessionStore.prototype.__proto__ = session.Store.prototype;

SQLiteSessionStore.prototype.get = function (sid, cb) {
  try {
    const row = db.prepare("SELECT data, expires FROM sessions WHERE sid = ?").get(sid);
    if (!row) return cb(null, null);
    if (row.expires <= Date.now()) {
      db.prepare("DELETE FROM sessions WHERE sid = ?").run(sid);
      return cb(null, null);
    }
    return cb(null, JSON.parse(row.data));
  } catch (e) {
    return cb(e);
  }
};

SQLiteSessionStore.prototype.set = function (sid, sess, cb) {
  try {
    const maxAge = sess && sess.cookie && sess.cookie.maxAge;
    const expires = Date.now() + (maxAge || 1000 * 60 * 60 * 24 * 30);
    const data = JSON.stringify(sess);
    db.prepare(
      `INSERT INTO sessions (sid, data, expires) VALUES (?, ?, ?)
       ON CONFLICT(sid) DO UPDATE SET data = excluded.data, expires = excluded.expires`
    ).run(sid, data, expires);
    return cb && cb(null);
  } catch (e) {
    return cb && cb(e);
  }
};

SQLiteSessionStore.prototype.destroy = function (sid, cb) {
  try {
    db.prepare("DELETE FROM sessions WHERE sid = ?").run(sid);
    return cb && cb(null);
  } catch (e) {
    return cb && cb(e);
  }
};

SQLiteSessionStore.prototype.touch = function (sid, sess, cb) {
  try {
    const maxAge = sess && sess.cookie && sess.cookie.maxAge;
    const expires = Date.now() + (maxAge || 1000 * 60 * 60 * 24 * 30);
    db.prepare("UPDATE sessions SET expires = ? WHERE sid = ?").run(expires, sid);
    return cb && cb(null);
  } catch (e) {
    return cb && cb(e);
  }
};

export default SQLiteSessionStore;