import React, { useState } from "react";
import { t } from "../i18n.js";

export default function Login({ onLogin, googleUrl, api, notify, lang, toggleLang }) {
  const [mode, setMode] = useState("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      if (mode === "register") {
        await api.register(username, password, name);
      } else {
        await api.login(username, password);
      }
      await onLogin();
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-screen">
      <button className="lang-toggle" onClick={toggleLang}>
        {lang === "ar" ? "EN" : "ع"}
      </button>
      <div className="login-card">
        <div className="login-logo">🧠 ML Learn</div>
        <h1>{t(lang, "loginTitle")}</h1>
        <p className="login-sub">{t(lang, "loginSub")}</p>

        <div className="tabs">
          <button
            className={mode === "login" ? "tab active" : "tab"}
            onClick={() => { setMode("login"); setErr(null); }}
          >
            {t(lang, "tabLogin")}
          </button>
          <button
            className={mode === "register" ? "tab active" : "tab"}
            onClick={() => { setMode("register"); setErr(null); }}
          >
            {t(lang, "tabRegister")}
          </button>
        </div>

        <form onSubmit={submit} className="demo-form">
          {mode === "register" && (
            <input
              type="text"
              placeholder={t(lang, "phName")}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          )}
          <input
            type="text"
            placeholder={t(lang, "phUser")}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
          />
          <input
            type="password"
            placeholder={t(lang, "phPass")}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === "register" ? "new-password" : "current-password"}
          />
          {err && <div className="form-error">{err}</div>}
          <button className="btn btn-primary" disabled={busy}>
            {busy ? "..." : mode === "register" ? t(lang, "btnRegister") : t(lang, "btnLogin")}
          </button>
        </form>

        <div className="divider"><span>{t(lang, "or")}</span></div>

        <a className="btn btn-google" href={googleUrl}>
          <span className="g-icon">G</span> {t(lang, "google")}
        </a>

        <p className="login-note">{t(lang, "loginNote")}</p>
      </div>
    </div>
  );
}