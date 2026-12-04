import React, { useState } from "react";
import { t } from "../i18n.js";
import { api } from "../api.js";

export default function Login({ onLogin, api: apiProp, lang, toggleLang }) {
  const api = apiProp || api;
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
      if (mode === "register") await api.register(username, password, name);
      else await api.login(username, password);
      await onLogin();
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setBusy(false);
    }
  };

  const handleGithubLogin = () => {
    window.location.href = "/api/auth/github";
  };

  return (
    <div className="login-shell">
      <div className="login-bg-orb orb-a" />
      <div className="login-bg-orb orb-b" />
      <div className="login-bg-orb orb-c" />
      <button className="lang-toggle login-lang" onClick={toggleLang}>
        {lang === "ar" ? "EN" : "ع"}
      </button>

      <div className="login-layout">
        <section className="login-hero-panel">
          <div className="brand-mark">
            <div className="brand-icon">ML</div>
            <div>
              <div className="brand-name">ML Learn</div>
              <div className="brand-tag">{t(lang, "tagline")}</div>
            </div>
          </div>
          <h1 className="hero-big">{t(lang, "loginHero")}</h1>
          <p className="hero-lead">{t(lang, "loginHeroSub")}</p>

          <div className="hero-pills">
            <span className="pill pill-cyan">14 {lang === "ar" ? "درساً" : "Lessons"}</span>
            <span className="pill pill-pink">210+ {lang === "ar" ? "سؤال" : "Questions"}</span>
            <span className="pill pill-amber">{lang === "ar" ? "اختبارات عملية" : "Practical Exams"}</span>
          </div>

          <div className="creator-card">
            <div className="creator-avatar">E</div>
            <div className="creator-meta">
              <span className="creator-label">{t(lang, "createdBy")}</span>
              <strong className="creator-name">{t(lang, "creator")}</strong>
              <span className="creator-role">{t(lang, "creatorRole")}</span>
            </div>
            <div className="creator-badge">★</div>
          </div>
        </section>

        <section className="login-card-wrap">
          <div className="login-card login-card-pro">
            <div className="login-card-head">
              <div className="login-mini-logo">elghashim</div>
              <h2>{t(lang, "loginTitle")}</h2>
              <p className="login-sub">{t(lang, "loginSub")}</p>
            </div>

            <div className="tabs tabs-pro">
              <button className={mode === "login" ? "tab active" : "tab"} onClick={() => { setMode("login"); setErr(null); }}>
                {t(lang, "tabLogin")}
              </button>
              <button className={mode === "register" ? "tab active" : "tab"} onClick={() => { setMode("register"); setErr(null); }}>
                {t(lang, "tabRegister")}
              </button>
            </div>

            <button className="btn btn-github btn-block" onClick={handleGithubLogin} disabled={busy}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.305-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/>
              </svg>
              <span>{t(lang, "btnGithub") || "Continue with GitHub"}</span>
            </button>

            <div className="divider"><span>{t(lang, "or") || "or"}</span></div>

            <div className="tabs tabs-pro">
              <button className={mode === "login" ? "tab active" : "tab"} onClick={() => { setMode("login"); setErr(null); }}>
                {t(lang, "tabLogin")}
              </button>
              <button className={mode === "register" ? "tab active" : "tab"} onClick={() => { setMode("register"); setErr(null); }}>
                {t(lang, "tabRegister")}
              </button>
            </div>

            <form onSubmit={submit} className="demo-form demo-form-pro">
              {mode === "register" && (
                <label className="field">
                  <span>{t(lang, "phName")}</span>
                  <input type="text" placeholder={t(lang, "phName")} value={name} onChange={(e) => setName(e.target.value)} />
                </label>
              )}
              <label className="field">
                <span>{t(lang, "phUser")}</span>
                <input type="text" placeholder={t(lang, "phUser")} value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" required minLength={3} />
              </label>
              <label className="field">
                <span>{t(lang, "phPass")}</span>
                <input type="password" placeholder={t(lang, "phPass")} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "register" ? "new-password" : "current-password"} required minLength={4} />
              </label>
              {err && <div className="form-error">{err}</div>}
              <button className="btn btn-primary btn-block" disabled={busy}>
                {busy ? "..." : mode === "register" ? t(lang, "btnRegister") : t(lang, "btnLogin")}
              </button>
            </form>

            <p className="login-note">{t(lang, "loginNote")}</p>
          </div>
        </section>
      </div>
    </div>
  );
}
