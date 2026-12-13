// Copyright (c) 2026 elghashim. All rights reserved. See LICENSE.
import { pool } from "./db.mjs";

export function rateLimit({ windowMs = 60_000, max = 10, prefix = "rl" } = {}) {
  return async (req, res, next) => {
    try {
      if (Math.random() < 0.01) {
        pool.query("DELETE FROM rate_limits WHERE reset_at <= NOW()").catch(() => {});
      }
      const ip = String(req.ip || "unknown").replace(/^::ffff:/, "");
      const key = `${prefix}:${ip}`;
      const result = await pool.query(
        `INSERT INTO rate_limits (key, count, reset_at)
         VALUES ($1, 1, NOW() + ($2 || ' milliseconds')::interval)
         ON CONFLICT (key) DO UPDATE SET
           count = CASE WHEN rate_limits.reset_at <= NOW() THEN 1 ELSE rate_limits.count + 1 END,
           reset_at = CASE WHEN rate_limits.reset_at <= NOW()
             THEN NOW() + ($2 || ' milliseconds')::interval
             ELSE rate_limits.reset_at END
         RETURNING count, EXTRACT(EPOCH FROM (reset_at - NOW()))::int AS retry_after`,
        [key, String(windowMs)]
      );
      const { count, retry_after } = result.rows[0];
      if (count > max) {
        res.setHeader("Retry-After", String(Math.max(1, retry_after)));
        return res.status(429).json({ error: "Too many attempts, please try again later" });
      }
      next();
    } catch (e) {
      console.error("[rateLimit]", e.message);
      next();
    }
  };
}