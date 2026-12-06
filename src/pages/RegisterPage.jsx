import React, { useState } from "react";
import { t } from "../i18n.js";

export default function RegisterPage({ onDone, api, lang, toggleLang }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr(null);
    try { await api.register(username, password, name); onDone && onDone(); }
    catch (ex) { setErr(ex.message); }
    finally { setBusy(false); }
  };

  return (
    <div className="login-shell">
      <button className="lang-toggle" onClick={toggleLang}>{lang === "ar" ? "EN" : "ع"}</button>
      <div className="login-card-wrap">
        <div className="login-card login-card-pro">
          <div className="login-card-head">
            <div className="login-mini-logo">elghashim</div>
            <h2>{lang === "ar" ? "إنشاء حساب" : "Create account"}</h2>
            <p className="login-sub">{lang === "ar" ? "حساب واحد لكل جهاز" : "One account per device"}</p>
          </div>
          <form onSubmit={submit} className="demo-form">
            <label className="field"><span>{lang === "ar" ? "الاسم" : "Name"}</span>
              <input value={name} onChange={(e) => setName(e.target.value)} /></label>
            <label className="field"><span>{lang === "ar" ? "اسم المستخدم" : "Username"}</span>
              <input value={username} onChange={(e) => setUsername(e.target.value)} required minLength={3} /></label>
            <label className="field"><span>{lang === "ar" ? "كلمة المرور" : "Password"}</span>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} /></label>
            {err && <div className="form-error">{err}</div>}
            <button className="btn btn-primary btn-block" disabled={busy}>{busy ? "..." : (lang === "ar" ? "إنشاء حساب" : "Create account")}</button>
          </form>
          <p className="login-note"><a href="#/">{lang === "ar" ? "لديك حساب؟ سجل الدخول" : "Have an account? Log in"}</a></p>
          <p className="login-note" style={{ fontSize: "12px", color: "var(--text-muted)" }}>
            {lang === "ar" ? "الحسابات غير النشطة (30 يوم بدون تقدم أو دخول) تُحذف تلقائياً. الحسابات المميزة والأدمن مستثناة." : "Inactive accounts (30 days no activity) are auto-deleted. Premium and admin accounts are exempt."}
          </p>
        </div>
      </div>
    </div>
  );
}