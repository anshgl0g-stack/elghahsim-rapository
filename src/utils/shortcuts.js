// src/utils/shortcuts.js
// Copyright (c) 2026 elghashim. All rights reserved. See LICENSE.
// Keyboard shortcuts utility.

export const SHORTCUTS = {
  SEARCH: { key: "k", ctrl: true, label: { ar: "فتح البحث", en: "Open search" }, action: "search" },
  HELP: { key: "/", ctrl: true, label: { ar: "اختصارات لوحة المفاتيح", en: "Keyboard shortcuts" }, action: "help" },
  ESCAPE: { key: "Escape", label: { ar: "إغلاق النوافذ", en: "Close modals" }, action: "close" },
  ARROW_UP: { key: "ArrowUp", label: { ar: "التنقل لأعلى", en: "Navigate up" }, action: "nav-up" },
  ARROW_DOWN: { key: "ArrowDown", label: { ar: "التنقل لأسفل", en: "Navigate down" }, action: "nav-down" },
  ENTER: { key: "Enter", label: { ar: "تحديد", en: "Select" }, action: "select" },
};

export function registerShortcuts(handlers) {
  const handler = (e) => {
    // Don't trigger shortcuts when typing in inputs
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.isContentEditable) {
      return;
    }
    
    for (const [action, config] of Object.entries(SHORTCUTS)) {
      const match = config.ctrl ? e.ctrlKey || e.metaKey : true;
      if (match && e.key === config.key) {
        e.preventDefault();
        if (handlers[config.action]) {
          handlers[config.action](e);
        }
        return;
      }
    }
  };
  
  window.addEventListener("keydown", handler);
  return () => window.removeEventListener("keydown", handler);
}

export function getShortcutsList(lang = "ar") {
  return Object.entries(SHORTCUTS).map(([key, config]) => ({
    key: config.ctrl ? (navigator.platform.includes("Mac") ? "⌘" : "Ctrl") + "+" + config.key : config.key,
    label: config.label[lang] || config.label.en,
    action: config.action
  }));
}