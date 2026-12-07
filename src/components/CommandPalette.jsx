// src/components/CommandPalette.jsx
// Copyright (c) 2026 elghashim. All rights reserved. See LICENSE.
// Command Palette (Ctrl+K) with fuzzy search.

import React, { useState, useEffect, useRef, useCallback } from "react";
import { t } from "../i18n.js";
import { getShortcutsList } from "../utils/shortcuts.js";

const CSS = `
.command-palette-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.6); backdrop-filter: blur(4px); z-index: 10000; display: flex; align-items: flex-start; justify-content: center; padding-top: 10vh; animation: fadeIn 0.2s ease; }
.command-palette { width: 100%; max-width: 640px; margin: 0 20px; background: var(--bg-card); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); border: 1px solid var(--border); border-radius: var(--radius-xl); box-shadow: var(--shadow-lg); overflow: hidden; animation: slideDown 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
.command-palette-header { display: flex; align-items: center; gap: 12px; padding: 16px 20px; border-bottom: 1px solid var(--border); background: var(--bg-secondary); }
.command-palette-icon { width: 32px; height: 32px; border-radius: 8px; background: var(--accent-light); color: var(--accent); display: grid; place-items: center; font-size: 1.2rem; }
.command-palette-title { font-weight: 700; color: var(--text-primary); font-size: 1rem; }
.command-palette-hint { margin-left: auto; font-size: .75rem; color: var(--text-muted); font-family: monospace; background: var(--bg-input); padding: 2px 8px; border-radius: 6px; }
.command-palette-search { width: 100%; padding: 16px 20px; border: none; background: transparent; color: var(--text-primary); font-size: 1.1rem; outline: none; }
.command-palette-search::placeholder { color: var(--text-muted); }
.command-palette-list { max-height: 50vh; overflow-y: auto; padding: 8px; }
.command-palette-item { display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-radius: var(--radius); cursor: pointer; transition: background 0.15s; margin: 4px 8px; }
.command-palette-item:hover, .command-palette-item.selected { background: var(--bg-hover); }
.command-palette-item-icon { width: 36px; height: 36px; border-radius: 8px; background: var(--accent-light); color: var(--accent); display: grid; place-items: center; font-size: 1.1rem; flex-shrink: 0; }
.command-palette-item-content { flex: 1; min-width: 0; }
.command-palette-item-label { font-weight: 600; color: var(--text-primary); font-size: .95rem; margin-bottom: 2px; }
.command-palette-item-desc { font-size: .8rem; color: var(--text-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.command-palette-item-shortcut { font-family: monospace; font-size: .7rem; color: var(--text-muted); background: var(--bg-input); padding: 2px 8px; border-radius: 6px; }
.command-palette-empty { padding: 40px 20px; text-align: center; color: var(--text-muted); }
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
@keyframes slideDown { from { opacity: 0; transform: translateY(-20px); } to { opacity: 1; transform: translateY(0); } }
`;

function fuzzyMatch(query, text) {
  if (!query) return true;
  const q = query.toLowerCase();
  const t = text.toLowerCase();
  let qi = 0;
  for (let i = 0; i < t.length && qi < q.length; i++) {
    if (t[i] === q[qi]) qi++;
  }
  return qi === q.length;
}

function fuzzyScore(query, text) {
  if (!query) return 1;
  const q = query.toLowerCase();
  const t = text.toLowerCase();
  let score = 0;
  let qi = 0;
  for (let i = 0; i < t.length && qi < q.length; i++) {
    if (t[i] === q[qi]) {
      score += i === qi ? 2 : 1; // bonus for prefix match
      qi++;
    }
  }
  if (qi === q.length) {
    score += (t.length - q.length) * 0.1; // shorter is better
    return score;
  }
  return 0;
}

export default function CommandPalette({ onClose, onCommand, lang = "ar" }) {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  // Build commands list
  const navCommands = [
    { id: "home", label: { ar: "الرئيسية", en: "Home" }, desc: { ar: "الصفحة الرئيسية", en: "Home page" }, shortcut: "g h", icon: "🏠", action: () => window.location.hash = "#/" },
    { id: "chapters", label: { ar: "الشباتر", en: "Chapters" }, desc: { ar: "تصفح جميع الشباتر", en: "Browse all chapters" }, shortcut: "g c", icon: "📚", action: () => window.location.hash = "#/chapters" },
    { id: "progress", label: { ar: "التقدم", en: "Progress" }, desc: { ar: "شوف تقدمك", en: "View your progress" }, shortcut: "g p", icon: "📈", action: () => window.location.hash = "#/progress" },
    { id: "exam", label: { ar: "الامتحان", en: "Exam" }, desc: { ar: "ابدأ امتحان", en: "Start exam" }, shortcut: "g e", icon: "🏆", action: () => window.location.hash = "#/exam" },
    { id: "games", label: { ar: "الألعاب", en: "Games" }, desc: { ar: "الألعاب التفاعلية", en: "Interactive games" }, shortcut: "g g", icon: "🎮", action: () => window.location.hash = "#/games" },
    { id: "terminal", label: { ar: "التريمنال", en: "Terminal" }, desc: { ar: "مختبر التريمنال", en: "Terminal lab" }, shortcut: "g t", icon: "⌨️", action: () => window.location.hash = "#/terminal" },
    { id: "premium", label: { ar: "Premium", en: "Premium" }, desc: { ar: "خطط الاشتراك", en: "Subscription plans" }, shortcut: "g m", icon: "⭐", action: () => window.location.hash = "#/premium" },
    { id: "offline", label: { ar: "مكتبة Offline", en: "Offline Library" }, desc: { ar: "دروسك المحملة", en: "Your downloaded lessons" }, shortcut: "g o", icon: "📥", action: () => window.location.hash = "#/offline" },
    { id: "about", label: { ar: "عن المنصة", en: "About" }, desc: { ar: "معلومات عن المنصة", en: "About the platform" }, shortcut: "g a", icon: "ℹ️", action: () => window.location.hash = "#/about" },
    { id: "contact", label: { ar: "تواصل معنا", en: "Contact" }, desc: { ar: "راسلنا", en: "Contact us" }, shortcut: "g n", icon: "✉️", action: () => window.location.hash = "#/contact" },
  ];

  const shortcutCommands = getShortcutsList(lang).map((s, i) => ({
    id: `shortcut-${i}`,
    label: s.label,
    desc: s.key,
    shortcut: s.key,
    icon: "⌨️",
    action: () => {},
  });

  const allCommands = [...navCommands, ...shortcutCommands];

  const filteredCommands = allCommands
    .map(cmd => ({
      ...cmd,
      score: fuzzyScore(query, cmd.label[lang] || cmd.label) + fuzzyScore(query, cmd.desc[lang] || cmd.desc) + fuzzyScore(query, cmd.shortcut || "")
    }))
    .filter(cmd => cmd.score > 0 || !query)
    .sort((a, b) => b.score - a.score);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (filteredCommands[selectedIndex] && listRef.current) {
      const item = listRef.current.children[selectedIndex];
      if (item) {
        item.scrollIntoView({ block: "nearest" });
      }
    }
  }, [selectedIndex, filteredCommands]);

  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex(i => Math.min(i + 1, filteredCommands.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex(i => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filteredCommands[selectedIndex]) {
        filteredCommands[selectedIndex].action();
        onClose();
      }
    }
  };

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedIndex, filteredCommands, query]);

  return (
    <div className="command-palette-overlay" onClick={onClose}>
      <style>{CSS}</style>
      <div className="command-palette" onClick={e => e.stopPropagation()} role="dialog" aria-label={lang === "ar" ? "لوحة الأوامر" : "Command Palette"}>
        <div className="command-palette-header">
          <span className="command-palette-icon">⌘</span>
          <span className="command-palette-title">{lang === "ar" ? "لوحة الأوامر" : "Command Palette"}</span>
          <span className="command-palette-hint">Ctrl+K</span>
        </div>
        <input
          ref={inputRef}
          className="command-palette-search"
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder={lang === "ar" ? "اكتب للبحث عن أمر..." : "Type to search commands..."}
          autoFocus
        />
        <div className="command-palette-list" ref={listRef} role="listbox" aria-label={lang === "ar" ? "الأوامر" : "Commands"}>
          {filteredCommands.length > 0 ? (
            filteredCommands.map((cmd, i) => (
              <div
                key={cmd.id}
                className={`command-palette-item${i === selectedIndex ? " selected" : ""}`}
                role="option"
                aria-selected={i === selectedIndex}
                onClick={() => { cmd.action(); onClose(); }}
              >
                <span className="command-palette-item-icon">{cmd.icon}</span>
                <div className="command-palette-item-content">
                  <div className="command-palette-item-label">{cmd.label[lang] || cmd.label}</div>
                  <div className="command-palette-item-desc">{cmd.desc[lang] || cmd.desc}</div>
                </div>
                <span className="command-palette-item-shortcut">{cmd.shortcut}</span>
              </div>
            ))
          ) : (
            <div className="command-palette-empty">
              {lang === "ar" ? "لا توجد أوامر مطابقة" : "No matching commands"}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}