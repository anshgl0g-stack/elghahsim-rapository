import "dotenv/config";
import pg from "pg";

const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

const user = await pool.query("SELECT * FROM users WHERE username='elghashim'");
console.log("User exists:", user.rowCount);

const res = await pool.query("UPDATE users SET role='admin' WHERE username='elghashim'");
console.log("rowCount:", res.rowCount);

await pool.end();