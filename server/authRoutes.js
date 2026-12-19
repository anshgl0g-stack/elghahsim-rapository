import { AuthError, RegistrationError } from "./authErrors.js";

function logAuthError(context, error) {
  const type = error instanceof Error ? error.constructor.name : "UnknownError";
  const code = typeof error?.code === "string" && /^[A-Z0-9]+$/.test(error.code)
    ? ` code=${error.code}`
    : "";
  process.stderr.write(`[${context}] ${type}${code}\n`);
}

function persistAuthenticatedSession(req, user) {
  return new Promise((resolve, reject) => {
    try {
      req.login(user, (loginError) => {
        if (loginError) return reject(loginError);
        try {
          if (!req.session || String(req.user?.id) !== String(user.id)) {
            return reject(new Error("Authenticated user and session are inconsistent"));
          }
          req.session.userId = user.id;
          req.session.save((saveError) => {
            if (saveError) return reject(saveError);
            resolve();
          });
        } catch (error) {
          reject(error);
        }
      });
    } catch (error) {
      reject(error);
    }
  });
}

function discardFailedSession(req, operation) {
  const currentSession = req.session;
  if (!currentSession) return;
  try {
    currentSession.destroy((error) => {
      if (error) logAuthError(`${operation} session cleanup failed`, error);
    });
  } catch (error) {
    logAuthError(`${operation} session cleanup failed`, error);
  }
}

export function configurePassport(passport, findUserById) {
  passport.serializeUser((user, done) => done(null, user.id));
  passport.deserializeUser(async (id, done) => {
    try {
      done(null, (await findUserById(id)) || false);
    } catch (error) {
      done(error);
    }
  });
}

export function requireAuth(req, res, next) {
  if (!req.user?.id || req.session?.userId !== req.user.id) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  next();
}

export function synchronizeSessionUser(req, res, next) {
  let changed = false;
  if (req.user?.id != null) {
    if (req.session.userId !== req.user.id) {
      req.session.userId = req.user.id;
      changed = true;
    }
  } else if (req.session.userId != null) {
    delete req.session.userId;
    changed = true;
  }
  if (!changed) return next();

  try {
    req.session.save((error) => {
      if (error) {
        logAuthError("session identity synchronization failed", error);
        discardFailedSession(req, "session");
        return res.status(503).json({ error: "Unable to restore the session. Please log in again." });
      }
      return next();
    });
  } catch (error) {
    logAuthError("session identity synchronization failed", error);
    discardFailedSession(req, "session");
    return res.status(503).json({ error: "Unable to restore the session. Please log in again." });
  }
}

export function createAuthHandlers({
  createLocalUser,
  authenticateLocalUser,
  findUserById,
  getUserStats,
  getHearts,
  logVisit,
  getClientIp,
  safeUser,
  isProd,
}) {
  async function register(req, res) {
    const { username, password, name } = req.body || {};
    const ip = getClientIp(req);
    let user;

    try {
      user = await createLocalUser({ username, password, name, regIp: ip });
    } catch (error) {
      if (error instanceof RegistrationError) {
        const status = error.status || 400;
        const message = isProd ? "Registration failed" : error.message;
        return res.status(status).json({ error: message });
      }
      if (error?.code === "23505") {
        return res.status(409).json({ error: "Username already exists" });
      }
      logAuthError("register account creation failed", error);
      return res.status(503).json({ error: "Registration service is temporarily unavailable." });
    }

    try {
      await persistAuthenticatedSession(req, user);
    } catch (error) {
      logAuthError("register session persistence failed", error);
      discardFailedSession(req, "register");
      return res.status(503).json({
        error: "Account created, but sign-in could not be completed. Please log in with this account.",
      });
    }

    logVisit({
      userId: user.id,
      username: user.username,
      ip,
      userAgent: req.headers["user-agent"],
      path: req.path,
      action: "register",
    });
    return res.json({ ok: true, user: safeUser(user) });
  }

  async function login(req, res) {
    const { username, password } = req.body || {};
    let user;

    try {
      user = await authenticateLocalUser({ username, password });
    } catch (error) {
      if (error instanceof AuthError) return res.status(401).json({ error: error.message });
      logAuthError("login account lookup failed", error);
      return res.status(503).json({ error: "Login service is temporarily unavailable." });
    }

    try {
      await persistAuthenticatedSession(req, user);
    } catch (error) {
      logAuthError("login session persistence failed", error);
      discardFailedSession(req, "login");
      return res.status(503).json({ error: "Unable to start a session. Please try again." });
    }

    logVisit({
      userId: user.id,
      username: user.username,
      ip: getClientIp(req),
      userAgent: req.headers["user-agent"],
      path: req.path,
      action: "login",
    });
    return res.json({ ok: true, user: safeUser(user) });
  }

  async function me(req, res) {
    if (!req.user || req.session?.userId !== req.user.id) {
      return res.json({ user: null });
    }
    const [stats, hearts, user] = await Promise.all([
      getUserStats(req.user.id),
      getHearts(req.user.id),
      findUserById(req.user.id),
    ]);
    return res.json({
      user: safeUser(req.user),
      stats: {
        ...stats,
        hearts: hearts.hearts,
        refillAt: hearts.refillAt,
        streak: user.streak_count || 0,
        lastStudy: user.last_study_date || null,
        unlimited: !!hearts.unlimited,
      },
    });
  }

  return { register, login, me };
}

export function mountAuthRoutes(app, dependencies, rateLimit) {
  const handlers = createAuthHandlers(dependencies);
  for (const base of ["/auth", "/api/auth"]) {
    app.post(
      `${base}/register`,
      rateLimit({ windowMs: 60_000, max: 5, prefix: "register" }),
      handlers.register
    );
    app.post(
      `${base}/login`,
      rateLimit({ windowMs: 60_000, max: 10, prefix: "login" }),
      handlers.login
    );
  }
  app.get("/api/me", handlers.me);
  return handlers;
}
