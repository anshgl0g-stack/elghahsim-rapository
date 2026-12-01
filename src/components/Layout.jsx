import React, { useState } from "react";
import { t } from "../i18n.js";

export default function Layout({ user, stats, onLogout, children, notify, lang, toggleLang, isAdmin }) {
  const [open, setOpen] = useState(false);
  const accuracy = stats ? stats.accuracy : 0;
  const completed = stats ? stats.completed : 0;
  const displayName = user.name || user.username || (lang === "ar" ? "متعلّم" : "Learner");

  const links = [
    { href: "#/", label: t(lang, "navHome"), icon: "🏠" },
    { href: "#/lessons", label: t(lang, "navLessons"), icon: "📚" },
    { href: "#/exam", label: lang === "ar" ? "الامتحان العملي" : "Practical Exam", icon: "🏆" },
    { href: "#/progress", label: t(lang, "navProgress"), icon: "📈" },
  ];
  if (isAdmin) {
    links.push({ href: "#/admin", label: lang === "ar" ? "لوحة السرية" : "Admin Panel", icon: "🔒" });
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="brand">
          <span className="brand-emoji">🧠</span>
          <div className="brand-stack">
            <span className="brand-text">elghashim</span>
            <small className="brand-sub">{lang === "ar" ? "المنشئ • يرحّب بك" : "Creator • welcomes you"}</small>
          </div>
        </div>
        <nav>
          {links.map((l) => (
            <a key={l.href} href={l.href} className="nav-link" onClick={() => setOpen(false)}>
              <span>{l.icon}</span> {l.label}
            </a>
          ))}
        </nav>
        <div className="sidebar-stats">
          <div className="mini-stat">
            <span>✅ {t(lang, "completed")}</span>
            <b>{completed}</b>
          </div>
          <div className="mini-stat">
            <span>🎯 {t(lang, "accuracy")}</span>
            <b>{accuracy}%</b>
          </div>
        </div>
        <div className="sidebar-user">
          <div className="avatar avatar-fallback">{displayName.charAt(0)}</div>
          <div className="user-meta">
            <b>{displayName} 🙂</b>
            <small>@{user.username || user.email}</small>
          </div>
          <button className="logout-btn" onClick={onLogout} title={lang === "ar" ? "خروج" : "Logout"}>
            ⎋
          </button>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <button className="menu-btn" onClick={() => setOpen(!open)}>☰</button>
          <div className="topbar-title">{lang === "ar" ? "elghashim • تعلّم الآلة" : "elghashim • Machine Learning"}</div>
          <button className="lang-toggle topbar-lang" onClick={toggleLang}>
            {lang === "ar" ? "EN" : "ع"}
          </button>
        </header>
        <main className="content">{children}</main>
      </div>
    </div>
  );
}
