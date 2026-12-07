import React, { useState, useEffect } from "react";
import { t } from "../i18n.js";
import { isOnline, onOnlineChange } from "../utils/offlineDB";
import { isMuted, setMuted } from "../utils/sounds.js";

export default function Layout({ user, stats, onLogout, children, lang, toggleLang, isAdmin, theme, toggleTheme }) {
  const [open, setOpen] = useState(false);
  const [online, setOnline] = useState(navigator.onLine);
  const [muted, setMutedState] = useState(() => isMuted());
  const completed = stats ? stats.completed : 0;
  const accuracy = stats ? stats.accuracy : 0;
  const displayName = user.name || user.username || "Learner";

  useEffect(() => {
    const cleanup = onOnlineChange((isOn) => setOnline(isOn));
    return cleanup;
  }, []);

  const toggleMute = () => {
    const newMuted = !muted;
    setMutedState(newMuted);
    setMuted(newMuted);
  };

  const links = [
    { href: "#/", label: t(lang, "navDash"), icon: "🏠" },
    { href: "#/chapters", label: lang === "ar" ? "الشباتر" : "Chapters", icon: "🗂️" },
    { href: "#/games", label: lang === "ar" ? "الألعاب التفاعلية" : "Interactive Games", icon: "🎮" },
    { href: "#/terminal", label: lang === "ar" ? "التريمنال" : "Terminal Lab", icon: "⌨️" },
    { href: "#/exam", label: t(lang, "navExam"), icon: "🏆" },
    { href: "#/progress", label: t(lang, "navProgress"), icon: "📈" },
    { href: "#/account", label: lang === "ar" ? "حسابي" : "My Account", icon: "⚙️" },
  ];
  if (isAdmin) links.push({ href: "#/admin", label: t(lang, "navAdmin"), icon: "🔒" });
  if (user?.is_premium) links.push({ href: "#/offline", label: lang === "ar" ? "📥 الدروس المحملة" : "📥 Offline Lessons", icon: "💾" });

  const active = (href) => window.location.hash === href || (href !== "#/" && window.location.hash.startsWith(href));

  return (
    <div className="app">
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="sidebar-brand">
          <div className="brand-dot">E</div>
          <div>
            <div className="brand-title">elghashim</div>
            <div className="brand-sub">{lang === "ar" ? "منصة تعلّم الآلة" : "ML Learning Platform"}</div>
          </div>
        </div>
        <nav className="side-nav">
          {links.map((l) => (
            <a key={l.href} href={l.href} className={`nav-item ${active(l.href) ? "active" : ""}`} onClick={() => setOpen(false)}>
              <span className="nav-icon">{l.icon}</span> <span>{l.label}</span>
            </a>
          ))}
        </nav>
        <div className="sidebar-footer">
          <button className="logout-btn" onClick={onLogout}>{t(lang, "logout")}</button>
          <div className="social-links">
            <a className="social-link" href="https://www.instagram.com/mohmed_m_bakr" target="_blank" rel="noreferrer">📷 Instagram</a>
            <a className="social-link" href="https://www.facebook.com/ELGHASHIM" target="_blank" rel="noreferrer">📘 Facebook</a>
            <a className="social-link" href="https://www.linkedin.com/in/elghashim-elmaftol" target="_blank" rel="noreferrer">💼 LinkedIn</a>
            <a className="social-link" href="mailto:anshgl0g+license@gmail.com">✉️ anshgl0g+license@gmail.com</a>
          </div>
          <a className="account-link" href="#/account">⚙️ {lang === "ar" ? "حسابي" : "My Account"}</a>
          <div className="user-chip">
            <div className="user-avatar">{displayName.charAt(0).toUpperCase()}</div>
            <div className="user-meta">
              <b>{displayName}</b>
              <small>✅ {completed} · 🎯 {accuracy}%</small>
            </div>
            <span
              title={online ? (lang === "ar" ? "متصل" : "Online") : (lang === "ar" ? "غير متصل" : "Offline")}
              style={{
                display: 'inline-block',
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                background: online ? 'var(--success)' : 'var(--text-muted)',
                marginRight: '8px',
                marginLeft: '8px'
              }}
            />
            {user?.is_premium && (
              <span style={{
                background: 'rgba(245, 166, 35, 0.15)',
                color: 'var(--premium)',
                padding: '2px 8px',
                borderRadius: '12px',
                fontSize: '11px',
                fontWeight: '600',
                marginLeft: '8px'
              }}>
                PREMIUM
              </span>
            )}
            <button
              className={`eqz-mute-btn${muted ? ' muted' : ''}`}
              onClick={toggleMute}
              aria-label={muted ? (lang === "ar" ? "تشغيل الأصوات" : "Unmute sounds") : (lang === "ar" ? "كتم الأصوات" : "Mute sounds")}
              title={muted ? (lang === "ar" ? "تشغيل الأصوات" : "Unmute sounds") : (lang === "ar" ? "كتم الأصوات" : "Mute sounds")}
            >
              {muted ? "🔇" : "🔊"}
            </button>
          </div>
          <div className="footer-copyright">
            {lang === "ar" ? "© 2026 elghashim — ML Learn. جميع الحقوق محفوظة." : "© 2026 elghashim — ML Learn. All rights reserved."}
            <a href="#/premium" style={{ color: "var(--premium)", marginRight: "8px", fontSize: "0.7rem" }}>Premium</a>
            <a href="#/about" style={{ color: "var(--text-secondary)", marginRight: "8px", fontSize: "0.7rem" }}>{lang === "ar" ? "عن المنصة" : "About"}</a>
            <a href="#/contact" style={{ color: "var(--text-secondary)", fontSize: "0.7rem" }}>{lang === "ar" ? "تواصل معنا" : "Contact"}</a>
          </div>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <button className="menu-btn" onClick={() => setOpen(!open)}>☰</button>
          <div className="topbar-title">ML Learn — elghashim</div>
          <div className="topbar-badges">
            <span className="hb hearts">❤️ {stats?.unlimited ? "∞" : (stats?.hearts ?? 10)}</span>
            <span className="hb streak">🔥 {stats?.streak ?? 0}</span>
          </div>
          <button className="lang-toggle topbar-lang" onClick={toggleLang}>{lang === "ar" ? "EN" : "ع"}</button>
        </header>
        <main className="content">{children}</main>
      </div>
    </div>
  );
}