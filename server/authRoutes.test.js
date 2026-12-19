import assert from "node:assert/strict";
import { once } from "node:events";
import express from "express";
import session from "express-session";
import passportPackage from "passport";
import test from "node:test";
import { AuthError, RegistrationError } from "./authErrors.js";
import {
  configurePassport,
  mountAuthRoutes,
  requireAuth,
  synchronizeSessionUser,
} from "./authRoutes.js";
import { createSessionOptions, SESSION_COOKIE_NAME } from "./sessionConfig.js";

class ControlledSessionStore extends session.Store {
  constructor({ failSetAt } = {}) {
    super();
    this.sessions = new Map();
    this.failSetAt = failSetAt;
    this.setCount = 0;
  }

  get(id, callback) {
    const stored = this.sessions.get(id);
    if (!stored) return process.nextTick(() => callback(null, null));
    if (stored.cookie?.expires && Date.parse(stored.cookie.expires) <= Date.now()) {
      this.sessions.delete(id);
      return process.nextTick(() => callback(null, null));
    }
    return process.nextTick(() => callback(null, JSON.parse(JSON.stringify(stored))));
  }

  set(id, value, callback) {
    this.setCount += 1;
    if (this.setCount === this.failSetAt) {
      return process.nextTick(() => callback(new Error("simulated session-store failure")));
    }
    this.sessions.set(id, JSON.parse(JSON.stringify(value)));
    return process.nextTick(() => callback(null));
  }

  destroy(id, callback) {
    this.sessions.delete(id);
    return process.nextTick(() => callback(null));
  }

  touch(id, value, callback) {
    if (this.sessions.has(id)) this.sessions.set(id, JSON.parse(JSON.stringify(value)));
    return process.nextTick(() => callback(null));
  }
}

function safeUser(user) {
  return { id: user.id, username: user.username, role: user.role };
}

async function createHarness({
  failSetAt,
  failRegistration,
  failLogin,
  maxAge = 60_000,
} = {}) {
  const users = new Map();
  let nextId = 1;
  const store = new ControlledSessionStore({ failSetAt });
  const passport = new passportPackage.Authenticator();
  const findUserById = async (id) => users.get(Number(id)) || null;
  configurePassport(passport, findUserById);

  const app = express();
  app.set("trust proxy", 1);
  app.use(express.json());
  app.use(session(createSessionOptions({
    store,
    secret: "isolated-test-session-secret",
    secure: true,
    maxAge,
  })));
  app.use(passport.initialize());
  app.use(passport.session());
  app.use(synchronizeSessionUser);

  const createLocalUser = async ({ username, password, name }) => {
    if (failRegistration) throw new Error("simulated database connection failure");
    const normalized = String(username || "").trim().toLowerCase();
    if (usersHasUsername(users, normalized)) {
      throw new RegistrationError("username already exists", 409);
    }
    const user = { id: nextId++, username: normalized, password, name, role: "user" };
    users.set(user.id, user);
    return user;
  };
  const authenticateLocalUser = async ({ username, password }) => {
    if (failLogin) throw new Error("simulated database connection failure");
    const user = [...users.values()].find((entry) => entry.username === String(username).toLowerCase());
    if (!user || user.password !== password) throw new AuthError("Invalid credentials");
    return user;
  };

  mountAuthRoutes(app, {
    createLocalUser,
    authenticateLocalUser,
    findUserById,
    getUserStats: async () => ({}),
    getHearts: async () => ({ hearts: 10, refillAt: null, unlimited: false }),
    logVisit: async () => {},
    getClientIp: () => "127.0.0.1",
    safeUser,
    isProd: true,
  }, () => (_req, _res, next) => next());
  app.get("/api/protected", requireAuth, (req, res) => {
    res.json({ userId: req.session.userId });
  });

  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  return {
    users,
    store,
    baseUrl: `http://127.0.0.1:${address.port}`,
    close: () => new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    }),
    seedUser(user) {
      const seeded = { id: nextId++, role: "user", ...user };
      users.set(seeded.id, seeded);
      return seeded;
    },
  };
}

function usersHasUsername(users, username) {
  return [...users.values()].some((user) => user.username === username);
}

async function request(harness, path, { method = "GET", body, cookie } = {}) {
  const headers = { "x-forwarded-proto": "https" };
  if (body !== undefined) headers["content-type"] = "application/json";
  if (cookie) headers.cookie = cookie;
  return fetch(`${harness.baseUrl}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

function getSessionCookie(response) {
  const setCookies = response.headers.getSetCookie();
  assert.equal(setCookies.length, 1, "expected exactly one session cookie");
  const [pair, ...parts] = setCookies[0].split(";");
  if (!pair.trim().startsWith(`${SESSION_COOKIE_NAME}=`)) {
    throw new Error("expected the configured session cookie");
  }
  const attributes = parts.map((part) => part.trim());
  const normalized = attributes.map((part) => part.toLowerCase());
  assert.ok(normalized.includes("path=/"), "session cookie should be root-scoped");
  assert.ok(normalized.includes("httponly"), "session cookie should be HttpOnly");
  assert.ok(normalized.includes("secure"), "session cookie should be Secure");
  assert.ok(normalized.includes("samesite=lax"), "session cookie should use SameSite=Lax");
  assert.ok(normalized.some((part) => part.startsWith("expires=")), "session cookie should include Expires");
  assert.equal(normalized.some((part) => part.startsWith("domain=")), false, "session cookie should be host-only");
  return pair.trim();
}

test("registration creates a persistent session and grants protected access", async (t) => {
  const harness = await createHarness();
  t.after(() => harness.close());

  const response = await request(harness, "/api/auth/register", {
    method: "POST",
    body: { username: "new_learner", password: "test-password", name: "Learner" },
  });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).ok, true);
  const cookie = getSessionCookie(response);
  const savedSession = [...harness.store.sessions.values()][0];
  assert.equal(savedSession.passport.user, savedSession.userId);

  const me = await request(harness, "/api/me", { cookie });
  assert.equal(me.status, 200);
  assert.equal((await me.json()).user.username, "new_learner");
  const protectedResponse = await request(harness, "/api/protected", { cookie });
  assert.equal(protectedResponse.status, 200);
  assert.equal((await protectedResponse.json()).userId, 1);
});

test("login restores the existing user after a new request", async (t) => {
  const harness = await createHarness();
  t.after(() => harness.close());
  harness.seedUser({ username: "admin_test", password: "test-password", role: "admin" });

  const response = await request(harness, "/api/auth/login", {
    method: "POST",
    body: { username: "admin_test", password: "test-password" },
  });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).ok, true);
  const cookie = getSessionCookie(response);
  const savedSession = [...harness.store.sessions.values()][0];
  assert.equal(savedSession.passport.user, savedSession.userId);

  const me = await request(harness, "/api/me", { cookie });
  assert.equal((await me.json()).user.username, "admin_test");
  const protectedResponse = await request(harness, "/api/protected", { cookie });
  assert.equal(protectedResponse.status, 200);
  assert.equal((await protectedResponse.json()).userId, 1);
});

test("a stale userId is repaired from Passport before authorization", async (t) => {
  const harness = await createHarness();
  t.after(() => harness.close());
  const user = harness.seedUser({ username: "repair_test", password: "test-password" });
  const login = await request(harness, "/api/auth/login", {
    method: "POST",
    body: { username: "repair_test", password: "test-password" },
  });
  const cookie = getSessionCookie(login);
  for (const stored of harness.store.sessions.values()) stored.userId = user.id + 100;

  const me = await request(harness, "/api/me", { cookie });
  assert.equal((await me.json()).user.username, "repair_test");
  const protectedResponse = await request(harness, "/api/protected", { cookie });
  assert.equal(protectedResponse.status, 200);
  assert.equal((await protectedResponse.json()).userId, user.id);
});

test("a failed identity repair does not return an authenticated response", async (t) => {
  const harness = await createHarness();
  t.after(() => harness.close());
  const user = harness.seedUser({ username: "repair_failure", password: "test-password" });
  const login = await request(harness, "/api/auth/login", {
    method: "POST",
    body: { username: "repair_failure", password: "test-password" },
  });
  const cookie = getSessionCookie(login);
  for (const stored of harness.store.sessions.values()) stored.userId = user.id + 100;
  harness.store.failSetAt = harness.store.setCount + 1;

  const me = await request(harness, "/api/me", { cookie });
  assert.equal(me.status, 503);
  assert.equal(me.headers.getSetCookie().length, 0);
  assert.equal(harness.users.has(user.id), true);
});

test("expired sessions restore as unauthenticated", async (t) => {
  const harness = await createHarness({ maxAge: 40 });
  t.after(() => harness.close());

  const response = await request(harness, "/api/auth/register", {
    method: "POST",
    body: { username: "expiry_test", password: "test-password", name: "Expiry" },
  });
  const cookie = getSessionCookie(response);
  await new Promise((resolve) => setTimeout(resolve, 70));

  const me = await request(harness, "/api/me", { cookie });
  assert.equal((await me.json()).user, null);
  const protectedResponse = await request(harness, "/api/protected", { cookie });
  assert.equal(protectedResponse.status, 401);
});

test("a second session-store write failure returns 503 and preserves the new account", async (t) => {
  const harness = await createHarness({ failSetAt: 2 });
  t.after(() => harness.close());

  const response = await request(harness, "/api/auth/register", {
    method: "POST",
    body: { username: "store_failure", password: "test-password", name: "Store Failure" },
  });
  assert.equal(response.status, 503);
  assert.match((await response.json()).error, /account created/i);
  assert.equal(usersHasUsername(harness.users, "store_failure"), true);
  assert.equal(response.headers.getSetCookie().length, 0);

  harness.store.failSetAt = undefined;
  const login = await request(harness, "/api/auth/login", {
    method: "POST",
    body: { username: "store_failure", password: "test-password" },
  });
  assert.equal(login.status, 200);
  assert.equal((await login.json()).ok, true);
});

test("a Passport session-store failure does not delete the created account", async (t) => {
  const harness = await createHarness({ failSetAt: 1 });
  t.after(() => harness.close());

  const response = await request(harness, "/api/auth/register", {
    method: "POST",
    body: { username: "passport_failure", password: "test-password", name: "Passport Failure" },
  });
  assert.equal(response.status, 503);
  assert.match((await response.json()).error, /account created/i);
  assert.equal(usersHasUsername(harness.users, "passport_failure"), true);
  assert.equal(response.headers.getSetCookie().length, 0);
});

test("a login session-store failure preserves the existing account", async (t) => {
  const harness = await createHarness({ failSetAt: 1 });
  t.after(() => harness.close());
  const user = harness.seedUser({ username: "existing_store_failure", password: "test-password" });

  const response = await request(harness, "/api/auth/login", {
    method: "POST",
    body: { username: "existing_store_failure", password: "test-password" },
  });
  assert.equal(response.status, 503);
  assert.equal(harness.users.has(user.id), true);
  assert.equal(response.headers.getSetCookie().length, 0);
});

test("database failures return safe service errors and invalid credentials preserve users", async (t) => {
  const registrationFailure = await createHarness({ failRegistration: true });
  t.after(() => registrationFailure.close());
  const registerResponse = await request(registrationFailure, "/api/auth/register", {
    method: "POST",
    body: { username: "db_failure", password: "test-password", name: "DB Failure" },
  });
  assert.equal(registerResponse.status, 503);
  assert.doesNotMatch(JSON.stringify(await registerResponse.json()), /simulated database connection failure/);

  const loginFailure = await createHarness({ failLogin: true });
  t.after(() => loginFailure.close());
  const existing = loginFailure.seedUser({ username: "existing_test", password: "test-password" });
  const failedLogin = await request(loginFailure, "/api/auth/login", {
    method: "POST",
    body: { username: "existing_test", password: "test-password" },
  });
  assert.equal(failedLogin.status, 503);
  assert.doesNotMatch(JSON.stringify(await failedLogin.json()), /simulated database connection failure/);
  assert.equal(loginFailure.users.has(existing.id), true);

  const invalidCredentials = await createHarness();
  t.after(() => invalidCredentials.close());
  const user = invalidCredentials.seedUser({ username: "keep_user", password: "test-password" });
  const denied = await request(invalidCredentials, "/api/auth/login", {
    method: "POST",
    body: { username: "keep_user", password: "wrong-password" },
  });
  assert.equal(denied.status, 401);
  assert.equal(invalidCredentials.users.has(user.id), true);
});

test("session cookie configuration retains secure host-only defaults", () => {
  const options = createSessionOptions({ store: new ControlledSessionStore(), secret: "test", secure: true });
  assert.equal(options.name, SESSION_COOKIE_NAME);
  assert.equal(options.resave, false);
  assert.equal(options.saveUninitialized, false);
  assert.equal(options.cookie.httpOnly, true);
  assert.equal(options.cookie.secure, true);
  assert.equal(options.cookie.sameSite, "lax");
  assert.equal(options.cookie.path, "/");
  assert.equal(options.cookie.maxAge, 1000 * 60 * 60 * 24 * 30);
  assert.equal("domain" in options.cookie, false);
});
