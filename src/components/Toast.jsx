// src/components/Toast.jsx
// Copyright (c) 2026 elghashim. All rights reserved. See LICENSE.
// Toast notifications with animations.

import React, { useState, useEffect, useCallback } from "react";

const CSS = `
.toast-container { position: fixed; top: 20px; right: 20px; z-index: 9999; display: flex; flex-direction: column; gap: 10px; pointer-events: none; max-width: 400px; }
.toast { display: flex; align-items: flex-start; gap: 12px; padding: 14px 16px; border-radius: var(--radius-lg); background: var(--bg-card); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); border: 1px solid var(--border); box-shadow: var(--shadow-lg); animation: slideIn 0.4s cubic-bezier(0.4, 0, 0.2, 1); pointer-events: auto; min-width: 280px; max-width: 400px; }
.toast.success { border-left: 4px solid var(--success); }
.toast.error { border-left: 4px solid var(--error); }
.toast.info { border-left: 4px solid var(--accent); }
.toast.warning { border-left: 4px solid var(--warning); }
.toast-content { flex: 1; min-width: 0; }
.toast-title { font-weight: 700; color: var(--text-primary); margin-bottom: 4px; font-size: .95rem; }
.toast-message { color: var(--text-secondary); font-size: .85rem; line-height: 1.5; }
.toast-close { width: 24px; height: 24px; border-radius: 50%; background: transparent; border: none; color: var(--text-muted); cursor: pointer; display: grid; place-items: center; font-size: 1rem; flex-shrink: 0; transition: all 0.2s; }
.toast-close:hover { background: var(--bg-hover); color: var(--text-primary); }
.toast-progress { position: absolute; bottom: 0; left: 0; height: 3px; border-radius: 0 0 var(--radius-lg) var(--radius-lg); background: currentColor; animation: progress linear forwards; }
@keyframes slideIn { from { opacity: 0; transform: translateX(100%) translateY(-10px); } to { opacity: 1; transform: translateX(0) translateY(0); } }
@keyframes slideOut { from { opacity: 1; transform: translateX(0); } to { opacity: 0; transform: translateX(100%) translateY(-10px); } }
`;

const icons = {
  success: "✅",
  error: "❌",
  info: "ℹ️",
  warning: "⚠️"
};

let toastId = 0;
const listeners = new Set();

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function notify() {
  listeners.forEach(l => l());
}

export function toast(message, options = {}) {
  const id = ++toastId;
  const type = options.type || "info";
  const duration = options.duration ?? 4000;
  const title = options.title;
  
  const toastObj = { id, type, message, title, duration, timestamp: Date.now() };
  
  // This will be implemented by the ToastProvider
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("ml-toast-add", { detail: toastObj }));
  }
  
  return id;
}

toast.success = (msg, opts) => toast(msg, { ...opts, type: "success" });
toast.error = (msg, opts) => toast(msg, { ...opts, type: "error" });
toast.info = (msg, opts) => toast(msg, { ...opts, type: "info" });
toast.warning = (msg, opts) => toast(msg, { ...opts, type: "warning" });

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  
  useEffect(() => {
    const handler = (e) => {
      const { id, type, message, title, duration } = e.detail;
      setToasts(prev => [...prev, { id, type, message, title, duration }]);
      
      if (duration > 0) {
        setTimeout(() => {
          setToasts(prev => prev.filter(t => t.id !== id));
        }, duration);
      }
    };
    
    window.addEventListener("ml-toast-add", handler);
    return () => window.removeEventListener("ml-toast-add", handler);
  }, []);
  
  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);
  
  return (
    <>
      {children}
      <div className="toast-container" style={{ position: "fixed", top: "20px", right: "20px", zIndex: 9999, display: "flex", flexDirection: "column", gap: "10px", pointerEvents: "none", maxWidth: "400px" }}>
        {toasts.map(t => (
          <div
            key={t.id}
            className={`toast ${t.type}`}
            style={{ 
              display: "flex", alignItems: "flexStart", gap: "12px", padding: "14px 16px", 
              borderRadius: "var(--radius-lg)", background: "var(--bg-card)", 
              backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", 
              border: "1px solid var(--border)", boxShadow: "var(--shadow-lg)", 
              animation: "slideIn 0.4s cubic-bezier(0.4, 0, 0.2, 1)", 
              pointerEvents: "auto", minWidth: "280px", maxWidth: "400px",
              position: "relative", overflow: "hidden"
            }}
          >
            <span style={{ fontSize: "1.2rem", flexShrink: 0 }}>{icons[t.type] || icons.info}</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              {t.title && <div style={{ fontWeight: 700, color: "var(--text-primary)", marginBottom: "4px", fontSize: ".95rem" }}>{t.title}</div>}
              <div style={{ color: "var(--text-secondary)", fontSize: ".85rem", lineHeight: 1.5 }}>{t.message}</div>
            </div>
            <button onClick={() => setToasts(prev => prev.filter(x => x.id !== t.id))} style={{ width: "24px", height: "24px", borderRadius: "50%", background: "transparent", border: "none", color: "var(--text-muted)", cursor: "pointer", display: "grid", placeItems: "center", fontSize: "1rem", flexShrink: 0, transition: "all 0.2s" }} aria-label="Close">✕</button>
            <div className="toast-progress" style={{ position: "absolute", bottom: 0, left: 0, height: "3px", borderRadius: "0 0 var(--radius-lg) var(--radius-lg)", background: t.type === "success" ? "var(--success)" : t.type === "error" ? "var(--error)" : t.type === "warning" ? "var(--warning)" : "var(--accent)", animation: `progress ${t.duration}ms linear forwards` }} />
          </div>
        ))}
      </div>
      <style>{CSS}</style>
    </>
  );
}

export function useToast() {
  const [, forceUpdate] = useState({});
  const toastsRef = React.useRef([]);
  
  const showToast = useCallback((message, options = {}) => {
    const id = ++toastId;
    const type = options.type || "info";
    const duration = options.duration ?? 4000;
    const title = options.title;
    
    const toastObj = { id, type, message, title, duration, timestamp: Date.now() };
    toastsRef.current = [...toastsRef.current, toastObj];
    forceUpdate({});
    
    if (duration > 0) {
      setTimeout(() => {
        toastsRef.current = toastsRef.current.filter(t => t.id !== id);
        forceUpdate({});
      }, duration);
    }
    
    return id;
  }, []);
  
  return { toast: showToast };
}