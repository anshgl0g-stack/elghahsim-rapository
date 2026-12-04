import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import session from 'express-session';
import pgSession from 'connect-pg-simple';
import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';
import { scrypt, randomBytes, timingSafeEqual } from 'crypto';
import { promisify } from 'util';
import { Pool } from '@neondatabase/serverless';
import { WebSocketServer } from 'ws';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000
});

const PgSession = pgSession(session);

const sessionMiddleware = session({
  store: new PgSession({
    pool,
    tableName: 'session',
    createTableIfMissing: true
  }),
  secret: process.env.SESSION_SECRET || 'elghashim-super-secret-key-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 1000 * 60 * 60 * 24 * 30,
    sameSite: 'lax'
  },
  name: 'elghashim.sid'
});

app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
}));

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(sessionMiddleware);

app.use(passport.initialize());
app.use(passport.session());

const scryptAsync = promisify(scrypt);

async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const buf = await scryptAsync(password, salt, 64);
  return `${buf.toString('hex')}.${salt}`;
}

async function verifyPassword(stored, password) {
  const [hashed, salt] = stored.split('.');
  const buf = await scryptAsync(password, salt, 64);
  return timingSafeEqual(Buffer.from(hashed, 'hex'), buf);
}

passport.use(new LocalStrategy(
  { usernameField: 'username', passwordField: 'password' },
  async (username, password, done) => {
    try {
      const res = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
      const user = res.rows[0];
      if (!user) return done(null, false, { message: 'Invalid username or password' });
      if (user.provider === 'google' && !user.password_hash) {
        return done(null, false, { message: 'This account uses Google login. Please use Google to sign in.' });
      }
      const valid = await verifyPassword(user.password_hash, password);
      if (!valid) return done(null, false, { message: 'Invalid username or password' });
      return done(null, user);
    } catch (err) {
      return done(err);
    }
  }
));

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const res = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
    done(null, res.rows[0] || null);
  } catch (err) {
    done(err);
  }
});

const loginLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: { error: 'Too many login attempts, please try again later' },
  standardHeaders: true,
  legacyHeaders: false
});

const registerLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  message: { error: 'Too many registration attempts, please try again later' },
  standardHeaders: true,
  legacyHeaders: false
});

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  message: { error: 'Too many requests' },
  standardHeaders: true,
  legacyHeaders: false
});

app.use('/api/', apiLimiter);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.post('/api/auth/login', loginLimiter, passport.authenticate('local'), (req, res) => {
  const { password_hash, ...safeUser } = req.user;
  req.session.regenerate(err => {
    if (err) return res.status(500).json({ error: 'Session error' });
    req.logIn(req.user, err => {
      if (err) return res.status(500).json({ error: 'Login error' });
      res.json({ user: safeUser });
    });
  });
});

app.post('/api/auth/register', registerLimiter, async (req, res) => {
  try {
    const { username, email, password, fullName } = req.body;

    if (!username || username.length !== 7) {
      return res.status(400).json({ error: 'Username must be exactly 7 characters' });
    }
    if (fullName && fullName.length > 16) {
      return res.status(400).json({ error: 'Full name must not exceed 16 characters' });
    }
    if (!password || password.length < 8 || password.length > 10) {
      return res.status(400).json({ error: 'Password must be 8-10 characters' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    const ip = req.ip || req.connection.remoteAddress;
    const ipCount = await pool.query('SELECT COUNT(*) FROM users WHERE reg_ip = $1', [ip]);
    if (parseInt(ipCount.rows[0].count) >= 3) {
      return res.status(400).json({ error: 'Account limit exceeded for this IP' });
    }

    const existingUser = await pool.query('SELECT id FROM users WHERE username = $1 OR email = $2', [username, email]);
    if (existingUser.rows.length > 0) {
      return res.status(400).json({ error: 'Username or email already taken' });
    }

    const passwordHash = await hashPassword(password);
    const result = await pool.query(
      `INSERT INTO users (username, email, password_hash, name, reg_ip, provider, role, hearts, streak_count)
       VALUES ($1, $2, $3, $4, $5, 'local', 'user', 10, 0)
       RETURNING id, username, email, name, provider, role, hearts, streak_count, created_at`,
      [username, email, passwordHash, fullName || username, ip]
    );

    const user = result.rows[0];
    req.session.regenerate(err => {
      if (err) return res.status(500).json({ error: 'Session error' });
      req.logIn(user, err => {
        if (err) return res.status(500).json({ error: 'Login error' });
        const { password_hash: _, ...safeUser } = user;
        res.status(201).json({ user: safeUser });
      });
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Registration failed' });
  }
});

app.post('/api/auth/google', async (req, res) => {
  try {
    const { googleId, email, name, avatar } = req.body;

    if (!googleId || !email) {
      return res.status(400).json({ error: 'Google ID and email required' });
    }

    let result = await pool.query('SELECT * FROM users WHERE google_id = $1', [googleId]);
    let user = result.rows[0];

    if (!user) {
      result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
      user = result.rows[0];

      if (user) {
        await pool.query(
          'UPDATE users SET google_id = $1, avatar = COALESCE($2, avatar), provider = $3 WHERE id = $4',
          [googleId, avatar, 'google', user.id]
        );
        user = { ...user, google_id: googleId, provider: 'google', avatar: avatar || user.avatar };
      } else {
        const tempPassword = randomBytes(16).toString('hex');
        const passwordHash = await hashPassword(tempPassword);
        const baseUsername = email.split('@')[0].substring(0, 7).replace(/[^a-zA-Z0-9]/g, '');
        let username = baseUsername + randomBytes(3).toString('hex');
        while ((await pool.query('SELECT id FROM users WHERE username = $1', [username])).rows.length > 0) {
          username = baseUsername + randomBytes(3).toString('hex');
        }

        const ip = req.ip || req.connection.remoteAddress;
        const insertResult = await pool.query(
          `INSERT INTO users (username, email, password_hash, name, avatar, google_id, reg_ip, provider, role, hearts, streak_count)
           VALUES ($1, $2, $3, $4, $5, $6, $7, 'google', 'user', 10, 0)
           RETURNING id, username, email, name, avatar, provider, role, hearts, streak_count, created_at`,
          [username, email, passwordHash, name || username, avatar, googleId, ip]
        );
        user = insertResult.rows[0];
      }
    }

    const { password_hash: _, ...safeUser } = user;
    req.session.regenerate(err => {
      if (err) return res.status(500).json({ error: 'Session error' });
      req.logIn(user, err => {
        if (err) return res.status(500).json({ error: 'Login error' });
        res.json({ user: safeUser });
      });
    });
  } catch (err) {
    console.error('Google auth error:', err);
    res.status(500).json({ error: 'Google authentication failed' });
  }
});

app.post('/api/auth/logout', (req, res) => {
  req.logout(err => {
    if (err) return res.status(500).json({ error: 'Logout failed' });
    req.session.destroy(err => {
      if (err) return res.status(500).json({ error: 'Session destroy failed' });
      res.clearCookie('elghashim.sid');
      res.json({ success: true });
    });
  });
});

app.get('/api/auth/me', (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  const { password_hash, ...safeUser } = req.user;
  res.json(safeUser);
});

app.put('/api/auth/profile', async (req, res) => {
  if (!req.isAuthenticated()) return res.status(401).json({ error: 'Unauthorized' });

  const { name, email } = req.body;
  const userId = req.user.id;

  try {
    const lastChange = await pool.query('SELECT last_profile_change FROM users WHERE id = $1', [userId]);
    if (lastChange.rows[0]?.last_profile_change) {
      const diffDays = (Date.now() - new Date(lastChange.rows[0].last_profile_change).getTime()) / (1000 * 60 * 60 * 24);
      if (diffDays < 60) {
        return res.status(400).json({ error: 'Profile changes allowed once per 60 days' });
      }
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }
    if (name && name.length > 16) {
      return res.status(400).json({ error: 'Name must not exceed 16 characters' });
    }

    const updates = [];
    const values = [];
    let paramIndex = 1;

    if (name !== undefined) {
      updates.push(`name = $${paramIndex++}`);
      values.push(name);
    }
    if (email !== undefined) {
      const emailCheck = await pool.query('SELECT id FROM users WHERE email = $1 AND id != $2', [email, userId]);
      if (emailCheck.rows.length > 0) {
        return res.status(400).json({ error: 'Email already in use' });
      }
      updates.push(`email = $${paramIndex++}`);
      values.push(email);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No changes provided' });
    }

    updates.push(`last_profile_change = NOW()`);
    values.push(userId);

    const result = await pool.query(
      `UPDATE users SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING id, username, email, name, provider, role, hearts, streak_count, created_at`,
      values
    );

    const updatedUser = result.rows[0];
    req.logIn(updatedUser, err => {
      if (err) return res.status(500).json({ error: 'Session update failed' });
      res.json({ user: updatedUser });
    });
  } catch (err) {
    console.error('Profile update error:', err);
    res.status(500).json({ error: 'Profile update failed' });
  }
});

app.post('/api/auth/change-password', async (req, res) => {
  if (!req.isAuthenticated()) return res.status(401).json({ error: 'Unauthorized' });

  const { currentPassword, newPassword } = req.body;
  const userId = req.user.id;

  if (!newPassword || newPassword.length < 8 || newPassword.length > 10) {
    return res.status(400).json({ error: 'New password must be 8-10 characters' });
  }

  try {
    const userRes = await pool.query('SELECT password_hash FROM users WHERE id = $1', [userId]);
    const user = userRes.rows[0];

    if (!user.password_hash) {
      return res.status(400).json({ error: 'Cannot change password for Google accounts' });
    }

    const valid = await verifyPassword(user.password_hash, currentPassword);
    if (!valid) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }

    const newHash = await hashPassword(newPassword);
    await pool.query('UPDATE users SET password_hash = $1 WHERE id = $2', [newHash, userId]);

    res.json({ success: true });
  } catch (err) {
    console.error('Password change error:', err);
    res.status(500).json({ error: 'Password change failed' });
  }
});

app.get('/api/chapters', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM chapters ORDER BY id');
    res.json({ chapters: result.rows });
  } catch (err) {
    console.error('Chapters error:', err);
    res.status(500).json({ error: 'Failed to load chapters' });
  }
});

app.get('/api/chapters/:id/lessons', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT l.*, c.id as chapter_id FROM lessons l JOIN chapters c ON l.chapter_id = c.id WHERE c.id = $1 ORDER BY l.order`,
      [req.params.id]
    );
    res.json({ lessons: result.rows });
  } catch (err) {
    console.error('Lessons error:', err);
    res.status(500).json({ error: 'Failed to load lessons' });
  }
});

app.get('/api/lessons/:id', async (req, res) => {
  try {
    const lessonRes = await pool.query('SELECT * FROM lessons WHERE id = $1', [req.params.id]);
    if (lessonRes.rows.length === 0) {
      return res.status(404).json({ error: 'Lesson not found' });
    }
    const sectionsRes = await pool.query('SELECT * FROM sections WHERE lesson_id = $1 ORDER BY "order"', [req.params.id]);
    res.json({ lesson: { ...lessonRes.rows[0], sections: sectionsRes.rows } });
  } catch (err) {
    console.error('Lesson error:', err);
    res.status(500).json({ error: 'Failed to load lesson' });
  }
});

app.post('/api/lessons/:id/complete', async (req, res) => {
  if (!req.isAuthenticated()) return res.status(401).json({ error: 'Unauthorized' });

  try {
    await pool.query(
      `INSERT INTO progress (user_id, lesson_id, completed, completed_at)
       VALUES ($1, $2, true, NOW())
       ON CONFLICT (user_id, lesson_id) DO UPDATE SET completed = true, completed_at = NOW()`,
      [req.user.id, req.params.id]
    );

    const today = new Date().toISOString().split('T')[0];
    const userRes = await pool.query('SELECT last_study_date, streak_count FROM users WHERE id = $1', [req.user.id]);
    const user = userRes.rows[0];

    let newStreak = user.streak_count || 0;
    if (user.last_study_date !== today) {
      newStreak = (user.streak_count || 0) + 1;
      await pool.query('UPDATE users SET streak_count = $1, last_study_date = $2 WHERE id = $3', [newStreak, today, req.user.id]);
    }

    res.json({ streak_count: newStreak, last_study_date: today });
  } catch (err) {
    console.error('Lesson complete error:', err);
    res.status(500).json({ error: 'Failed to complete lesson' });
  }
});

app.get('/api/quiz/:lessonId', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM quiz_questions WHERE lesson_id = $1 ORDER BY "order"', [req.params.lessonId]);
    res.json({ questions: result.rows });
  } catch (err) {
    console.error('Quiz error:', err);
    res.status(500).json({ error: 'Failed to load quiz' });
  }
});

app.post('/api/quiz/:lessonId/submit', async (req, res) => {
  if (!req.isAuthenticated()) return res.status(401).json({ error: 'Unauthorized' });

  const { answers, score } = req.body;

  try {
    await pool.query(
      `INSERT INTO quiz_attempts (user_id, lesson_id, answers, score, passed, attempted_at)
       VALUES ($1, $2, $3, $4, $5, NOW())`,
      [req.user.id, req.params.lessonId, JSON.stringify(answers), score, score >= 7]
    );

    res.json({ success: true });
  } catch (err) {
    console.error('Quiz submit error:', err);
    res.status(500).json({ error: 'Failed to submit quiz' });
  }
});

app.get('/api/exam', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM exam_questions ORDER BY RANDOM() LIMIT 20');
    res.json({ questions: result.rows });
  } catch (err) {
    console.error('Exam error:', err);
    res.status(500).json({ error: 'Failed to load exam' });
  }
});

app.post('/api/exam/submit', async (req, res) => {
  if (!req.isAuthenticated()) return res.status(401).json({ error: 'Unauthorized' });

  const { answers, score, timeUsed } = req.body;

  try {
    const rank = Math.floor(Math.random() * 1000) + 1;
    const badge = score >= 18;

    await pool.query(
      `INSERT INTO exam_attempts (user_id, answers, score, time_used, rank, badge_awarded, attempted_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW())`,
      [req.user.id, JSON.stringify(answers), score, timeUsed, rank, badge]
    );

    if (badge) {
      await pool.query(
        `INSERT INTO achievements (user_id, key, title, meta) VALUES ($1, 'exam_badge', 'Perseverance Badge', $2)
         ON CONFLICT (user_id, key) DO NOTHING`,
        [req.user.id, JSON.stringify({ score, rank })]
      );
    }

    res.json({ rank, badge });
  } catch (err) {
    console.error('Exam submit error:', err);
    res.status(500).json({ error: 'Failed to submit exam' });
  }
});

app.get('/api/user/hearts', async (req, res) => {
  if (!req.isAuthenticated()) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const result = await pool.query('SELECT hearts, hearts_refill_at, streak_count, last_study_date FROM users WHERE id = $1', [req.user.id]);
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Hearts error:', err);
    res.status(500).json({ error: 'Failed to load hearts' });
  }
});

app.post('/api/user/hearts/consume', async (req, res) => {
  if (!req.isAuthenticated()) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const result = await pool.query('UPDATE users SET hearts = GREATEST(hearts - 1, 0) WHERE id = $1 RETURNING hearts', [req.user.id]);
    if (result.rows[0].hearts === 0) {
      const refillAt = new Date(Date.now() + 4 * 60 * 60 * 1000);
      await pool.query('UPDATE users SET hearts_refill_at = $1 WHERE id = $2', [refillAt, req.user.id]);
    }
    res.json({ success: true, hearts: result.rows[0].hearts });
  } catch (err) {
    console.error('Heart consume error:', err);
    res.status(500).json({ error: 'Failed to consume heart' });
  }
});

app.post('/api/user/hearts/refill', async (req, res) => {
  if (!req.isAuthenticated()) return res.status(401).json({ error: 'Unauthorized' });

  try {
    await pool.query('UPDATE users SET hearts = 10, hearts_refill_at = NULL WHERE id = $1', [req.user.id]);
    res.json({ success: true });
  } catch (err) {
    console.error('Heart refill error:', err);
    res.status(500).json({ error: 'Failed to refill hearts' });
  }
});

app.post('/api/user/lesson-complete', async (req, res) => {
  if (!req.isAuthenticated()) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const today = new Date().toISOString().split('T')[0];
    const userRes = await pool.query('SELECT last_study_date, streak_count FROM users WHERE id = $1', [req.user.id]);
    const user = userRes.rows[0];

    let newStreak = user.streak_count || 0;
    if (user.last_study_date !== today) {
      newStreak = (user.streak_count || 0) + 1;
      await pool.query('UPDATE users SET streak_count = $1, last_study_date = $2 WHERE id = $3', [newStreak, today, req.user.id]);
    }

    res.json({ streak_count: newStreak, last_study_date: today });
  } catch (err) {
    console.error('Lesson complete error:', err);
    res.status(500).json({ error: 'Failed to record lesson completion' });
  }
});

app.get('/api/review', async (req, res) => {
  if (!req.isAuthenticated()) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const cardsRes = await pool.query(
      `SELECT * FROM review_cards WHERE user_id = $1 AND (due IS NULL OR due <= NOW()) ORDER BY due ASC LIMIT 20`,
      [req.user.id]
    );
    const statsRes = await pool.query(
      `SELECT
        COUNT(*) FILTER (WHERE due IS NOT NULL AND due <= NOW()) as due,
        COUNT(*) FILTER (WHERE state = 'learning') as learning,
        COUNT(*) FILTER (WHERE state = 'review') as review
       FROM review_cards WHERE user_id = $1`,
      [req.user.id]
    );
    res.json({ cards: cardsRes.rows, stats: statsRes.rows[0] });
  } catch (err) {
    console.error('Review error:', err);
    res.status(500).json({ error: 'Failed to load review cards' });
  }
});

app.post('/api/review/:id/rate', async (req, res) => {
  if (!req.isAuthenticated()) return res.status(401).json({ error: 'Unauthorized' });

  const { rating } = req.body;
  const intervals = { again: 1, hard: 6, good: 10, easy: 24 };

  try {
    await pool.query(
      `UPDATE review_cards SET
         state = CASE WHEN $2 = 'again' THEN 'learning' ELSE 'review' END,
         due = NOW() + INTERVAL '${intervals[rating] || 10} hours',
         ease_factor = CASE WHEN $2 = 'easy' THEN ease_factor * 1.3 WHEN $2 = 'hard' THEN ease_factor * 0.8 ELSE ease_factor END,
         last_reviewed = NOW()
       WHERE id = $1 AND user_id = $3`,
      [req.params.id, rating, req.user.id]
    );
    res.json({ success: true });
  } catch (err) {
    console.error('Review rate error:', err);
    res.status(500).json({ error: 'Failed to rate card' });
  }
});

app.get('/api/tracks', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM tracks ORDER BY id');
    res.json({ tracks: result.rows });
  } catch (err) {
    console.error('Tracks error:', err);
    res.status(500).json({ error: 'Failed to load tracks' });
  }
});

app.get('/api/games/chess/move', async (req, res) => {
  if (!req.isAuthenticated()) return res.status(401).json({ error: 'Unauthorized' });

  const { from, to, fen } = req.query;
  const user = req.user;

  try {
    if (user.hearts <= 0) {
      return res.json({ success: false, quiz: { id: 'heart_quiz', question: 'Solve to continue', options: ['Option A', 'Option B', 'Option C'], correct: 0, move: { from, to } } });
    }

    const newFen = fen;
    const newTurn = fen.split(' ')[1] === 'w' ? 'b' : 'w';

    await pool.query('UPDATE users SET hearts = hearts - 1 WHERE id = $1', [user.id]);

    res.json({ success: true, fen: newFen, turn: newTurn, move: { from, to } });
  } catch (err) {
    console.error('Chess move error:', err);
    res.status(500).json({ error: 'Move failed' });
  }
});

app.post('/api/games/chess/quiz', async (req, res) => {
  if (!req.isAuthenticated()) return res.status(401).json({ error: 'Unauthorized' });

  const { questionId, answer } = req.body;

  try {
    const correct = answer === 0;
    res.json({ correct });
  } catch (err) {
    console.error('Chess quiz error:', err);
    res.status(500).json({ error: 'Quiz failed' });
  }
});

app.get('/api/admin/stats', async (req, res) => {
  if (!req.isAuthenticated() || req.user.username !== 'elghashim') {
    return res.status(403).json({ error: 'Forbidden' });
  }

  try {
    const [users, active, week, visitors, views] = await Promise.all([
      pool.query('SELECT COUNT(*) FROM users'),
      pool.query("SELECT COUNT(*) FROM users WHERE last_study_date = CURRENT_DATE"),
      pool.query("SELECT COUNT(*) FROM users WHERE created_at >= NOW() - INTERVAL '7 days'"),
      pool.query('SELECT COUNT(*) FROM visitor_logs WHERE created_at >= NOW() - INTERVAL \'24 hours\''),
      pool.query('SELECT COUNT(*) FROM visitor_logs')
    ]);

    res.json({
      totalUsers: parseInt(users.rows[0].count),
      activeToday: parseInt(active.rows[0].count),
      newThisWeek: parseInt(week.rows[0].count),
      visitors: parseInt(visitors.rows[0].count),
      pageViews: parseInt(views.rows[0].count),
      avgSession: '5m 32s'
    });
  } catch (err) {
    console.error('Admin stats error:', err);
    res.status(500).json({ error: 'Failed to load stats' });
  }
});

app.get('/api/admin/users', async (req, res) => {
  if (!req.isAuthenticated() || req.user.username !== 'elghashim') {
    return res.status(403).json({ error: 'Forbidden' });
  }

  try {
    const limit = parseInt(req.query.limit) || 10;
    const result = await pool.query(
      'SELECT id, username, email, name, level, created_at, active FROM users ORDER BY created_at DESC LIMIT $1',
      [limit]
    );
    res.json({ users: result.rows });
  } catch (err) {
    console.error('Admin users error:', err);
    res.status(500).json({ error: 'Failed to load users' });
  }
});

app.get('/api/admin/visitors', async (req, res) => {
  if (!req.isAuthenticated() || req.user.username !== 'elghashim') {
    return res.status(403).json({ error: 'Forbidden' });
  }

  try {
    const limit = parseInt(req.query.limit) || 50;
    const result = await pool.query(
      `SELECT ip, country, browser, os, language, screen_resolution as screen, page, created_at as time
       FROM visitor_logs ORDER BY created_at DESC LIMIT $1`,
      [limit]
    );
    res.json({ visitors: result.rows });
  } catch (err) {
    console.error('Admin visitors error:', err);
    res.status(500).json({ error: 'Failed to load visitors' });
  }
});

app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

const wss = new WebSocketServer({ server });

wss.on('connection', (ws, req) => {
  console.log('WebSocket connected');
  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);
      if (data.type === 'heartbeat') {
        ws.send(JSON.stringify({ type: 'heartbeat', timestamp: Date.now() }));
      }
    } catch (err) {
      console.error('WS message error:', err);
    }
  });
  ws.on('close', () => console.log('WebSocket disconnected'));
});

export default app;