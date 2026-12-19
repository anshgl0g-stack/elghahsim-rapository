export const SESSION_COOKIE_NAME = "connect.sid";
export const SESSION_MAX_AGE_MS = 1000 * 60 * 60 * 24 * 30;

export function createSessionOptions({ store, secret, secure, maxAge = SESSION_MAX_AGE_MS }) {
  return {
    name: SESSION_COOKIE_NAME,
    store,
    secret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge,
      sameSite: "lax",
      secure,
      httpOnly: true,
      path: "/",
    },
  };
}
