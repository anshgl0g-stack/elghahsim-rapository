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
                <input type="password" placeholder={t(lang, "phPass")} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "register" ? "new-password" : "current-password"} required minLength={mode === "register" ? 8 : 4} />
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