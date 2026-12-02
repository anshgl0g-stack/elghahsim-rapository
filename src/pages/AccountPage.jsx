import React, { useState } from "react";
import { t } from "../i18n.js";

export default function AccountPage({ user, api, lang, onLogout, onSaved, notify }) {
  const [username, setUsername] = useState(user.username || "");
  const [name, setName] = useState(user.name || "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);

  const [curPass, setCurPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [pBusy, setPBusy] = useState(false);
  const [pErr, setPErr] = useState(null);
  const [pOk, setPOk] = useState(false);

  const saveProfile = async (e) => {
    e.preventDefault();
    setBusy(true); setErr(null);
    try {
      await api.updateAccount({ username, name });
      notify(lang === "ar" ? "تم التحديث ✅" : "Updated ✅");
      onSaved && onSaved();
    } catch (ex) { setErr(ex.message); }
    finally { setBusy(false); }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setPErr(null); setPOk(false);
    if (newPass !== confirmPass) { setPErr(lang === "ar" ? "كلمتا المرور غير متطابقتين" : "Passwords do not match"); return; }
    setPBusy(true);
    try {
      await api.updateAccount({ password: newPass, currentPassword: curPass });
      setPOk(true);
      setCurPass(""); setNewPass(""); setConfirmPass("");
      notify(lang === "ar" ? "تم تغيير كلمة المرور ✅" : "Password changed ✅");
      onSaved && onSaved();
    } catch (ex) { setPErr(ex.message); }
    finally { setPBusy(false); }
  };

  return (
    <div className="page account-page">
      <h1>⚙️ {lang === "ar" ? "حسابي" : "My Account"}</h1>
      <p className="page-sub">{lang === "ar" ? "تغيير البيانات متاح مرة كل شهرين" : "Changes allowed once every 2 months"}</p>

      <div className="account-card">
        <h3>{lang === "ar" ? "الملف الشخصي" : "Profile"}</h3>
        <form onSubmit={saveProfile} className="demo-form">
          <label className="field"><span>{lang === "ar" ? "الاسم" : "Name"}</span>
            <input value={name} onChange={(e) => setName(e.target.value)} /></label>
          <label className="field"><span>{lang === "ar" ? "اسم المستخدم" : "Username"}</span>
            <input value={username} onChange={(e) => setUsername(e.target.value)} /></label>
          {err && <div className="form-error">{err}</div>}
          <button className="btn btn-primary btn-block" disabled={busy}>{busy ? "..." : (lang === "ar" ? "حفظ البيانات" : "Save profile")}</button>
        </form>
      </div>

      <div className="account-card">
        <h3>{lang === "ar" ? "تغيير كلمة المرور" : "Change password"}</h3>
        <form onSubmit={changePassword} className="demo-form">
          <label className="field"><span>{lang === "ar" ? "كلمة المرور الحالية" : "Current password"}</span>
            <input type="password" value={curPass} onChange={(e) => setCurPass(e.target.value)} required /></label>
          <label className="field"><span>{lang === "ar" ? "كلمة المرور الجديدة" : "New password"}</span>
            <input type="password" value={newPass} onChange={(e) => setNewPass(e.target.value)} required minLength={8} /></label>
          <label className="field"><span>{lang === "ar" ? "تأكيد كلمة المرور" : "Confirm password"}</span>
            <input type="password" value={confirmPass} onChange={(e) => setConfirmPass(e.target.value)} required minLength={8} /></label>
          {pErr && <div className="form-error">{pErr}</div>}
          {pOk && <div className="game-feedback">{lang === "ar" ? "تم التغيير بنجاح" : "Changed successfully"}</div>}
          <button className="btn btn-primary btn-block" disabled={pBusy}>{pBusy ? "..." : (lang === "ar" ? "تغيير كلمة المرور" : "Change password")}</button>
        </form>
      </div>

      <button className="btn btn-ghost btn-block" onClick={onLogout}>{lang === "ar" ? "تسجيل الخروج" : "Log out"}</button>
    </div>
  );
}