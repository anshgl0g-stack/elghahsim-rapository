import session from "express-session";
import pgSession from "connect-pg-simple";
import { pool } from "./db.js";

const PgStore = pgSession(session);

export default function createSessionStore() {
  return new PgStore({
    pool,
    tableName: "session",
    createTableIfMissing: false,
  });
}
