// src/components/AIAssistant.jsx
// Copyright (c) 2026 elghashim. All rights reserved. See LICENSE.
// AI Assistant component for premium users - Gemini-powered ML tutor.

import React, { useCallback, useEffect, useRef, useState } from "react";
import { t } from "../i18n.js";
import { api } from "../api.js";

const STR = {
  ar: {
    title: "مساعد ML",
    placeholder: "اسأل عن الدرس الحالي...",
    thinking: "جاري التفكير...",
    clear: "مسح المحادثة",
    close: "إغلاق",
    ask: "إرسال",
    welcome: "مرحباً! أنا مساعدك في تعلم Machine Learning. اسألني أي سؤال عن الدرس الحالي.",
    error: "حدث خطأ، حاول مرة أخرى",
    empty: "اكتب سؤالاً أولاً",
    outOfScope: "عذراً، هذا السؤال خارج نطاق الدرس الحالي. ارجع لأسئلة عن Machine Learning أو الدرس الحالي.",
  },
  en: {
    title: "ML Assistant",
    placeholder: "Ask about the current lesson...",
    thinking: "Thinking...",
    clear: "Clear chat",
    close: "Close",
    ask: "Send",
    welcome: "Welcome! I'm your ML learning assistant. Ask me anything about the current lesson.",
    error: "An error occurred, please try again",
    empty: "Type a question first",
    outOfScope: "Sorry, this question is outside the current lesson scope. Please ask about Machine Learning or the current lesson.",
  },
};

const CSS = `
.ai-assistant{position:fixed;bottom:24px;right:24px;z-index:999;font-family:inherit}
.ai-toggle{width:56px;height:56px;border-radius:50%;background:var(--accent);color:#fff;border:none;display:grid;place-items:center;font-size:1.5rem;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,0.3);transition:transform .2s,background .2s}
.ai-toggle:hover{background:var(--accent-hover);transform:scale(1.05)}
.ai-panel{position:absolute;bottom:72px;right:0;width:380px;max-height:70vh;background:var(--bg-card);border:1px solid var(--border);border-radius:16px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 8px 32px rgba(0,0,0,0.4);animation:slideUp .3s ease}
.ai-header{display:flex;align-items:center;justify-content:space-between;padding:12px 16px;background:var(--bg-secondary);border-bottom:1px solid var(--border)}
.ai-title{font-weight:700;color:var(--text-primary);font-size:1rem}
.ai-header-btns{display:flex;gap:8px}
.ai-icon-btn{width:32px;height:32px;border-radius:8px;background:var(--bg-secondary);border:1px solid var(--border);color:var(--text-primary);cursor:pointer;display:grid;place-items:center;font-size:.9rem;transition:all .2s}
.ai-icon-btn:hover{background:var(--bg-hover);border-color:var(--accent)}
.ai-messages{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:12px}
.ai-message{display:flex;gap:10px;max-width:85%;animation:fadeIn .3s ease}
.ai-message.user{flex-direction:row-reverse;align-self:flex-end}
.ai-message.ai{align-self:flex-start}
.ai-avatar{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;font-size:1rem;flex-shrink:0}
.ai-avatar.ai{background:var(--accent);color:#fff}
.ai-avatar.user{background:var(--bg-secondary);color:var(--text-primary);border:1px solid var(--border)}
.ai-content{padding:10px 14px;border-radius:12px;line-height:1.6;font-size:.95rem;max-width:100%;word-wrap:break-word}
.ai-content.ai{background:var(--accent-light);color:var(--text-primary);border-bottom-left-radius:4px}
.ai-content.user{background:var(--accent);color:#fff;border-bottom-right-radius:4px}
.ai-typing{display:flex;gap:4px;padding:8px 12px;color:var(--text-muted);font-size:.9rem}
.ai-typing span{width:6px;height:6px;border-radius:50%;background:var(--accent);animation:bounce 1.4s infinite ease-in-out}
.ai-typing span:nth-child(2){animation-delay:.2s}
.ai-typing span:nth-child(3){animation-delay:.4s}
.ai-input-area{padding:12px 16px;background:var(--bg-secondary);border-top:1px solid var(--border);display:flex;gap:8px}
.ai-input{flex:1;padding:10px 14px;border-radius:8px;border:1px solid var(--border);background:var(--bg-input);color:var(--text-primary);font-size:.95rem;outline:none}
.ai-input:focus{border-color:var(--accent)}
.ai-input::placeholder{color:var(--text-muted)}
.ai-send-btn{width:40px;height:40px;border-radius:50%;background:var(--accent);color:#fff;border:none;cursor:pointer;display:grid;place-items:center;font-size:1.1rem;transition:background .2s}
.ai-send-btn:hover:not(:disabled){background:var(--accent-hover)}
.ai-send-btn:disabled{opacity:.5;cursor:not-allowed}
.ai-empty{text-align:center;color:var(--text-muted);padding:24px;font-size:.9rem}
@keyframes fadeIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
@keyframes bounce{0%,80%,100%{transform:scale(0)}40%{transform:scale(1)}}
@keyframes slideUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
`;

export default function AIAssistant({ lessonId, lang = "ar", isPremium }) {
  if (!isPremium) return null;

  const t = STR[lang] || STR.ar;
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const messagesEndRef = useRef(null);
  const chatKey = `ml-learn-ai-chat-${lessonId}`;

  const loadChat = useCallback(() => {
    try {
      const saved = localStorage.getItem(chatKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMessages(parsed.slice(-20));
        }
      }
    } catch {}
    setInitialized(true);
  }, [chatKey]);

  const saveChat = useCallback((msgs) => {
    try {
      localStorage.setItem(chatKey, JSON.stringify(msgs.slice(-20)));
    } catch {}
  }, [chatKey]);

  useEffect(() => {
    loadChat();
  }, [loadChat]);

  useEffect(() => {
    if (initialized && messages.length > 0) {
      saveChat(messages);
    }
  }, [messages, initialized, saveChat]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const ask = useCallback(async () => {
    const q = input.trim();
    if (!q) return;
    
    setMessages(prev => [...prev, { role: "user", content: q, timestamp: Date.now() }]);
    setInput("");
    setThinking(true);

    try {
      const res = await api.askAI(lessonId, q);
      setMessages(prev => [...prev, { role: "ai", content: res.answer, timestamp: Date.now() }]);
    } catch {
      setMessages(prev => [...prev, { role: "ai", content: t.error, timestamp: Date.now() }]);
    } finally {
      setThinking(false);
    }
  }, [lessonId, t]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      ask();
    }
  };

  const clearChat = () => {
    setMessages([]);
    localStorage.removeItem(chatKey);
  };

  return (
    <div className="ai-assistant">
      <style>{CSS}</style>
      <button
        className="ai-toggle"
        onClick={() => setOpen(!open)}
        aria-label={open ? t.close : t.title}
      >
        🤖
      </button>
      {open && (
        <div className="ai-panel" role="dialog" aria-label={t.title}>
          <div className="ai-header">
            <h3 className="ai-title">{t.title}</h3>
            <div className="ai-header-btns">
              <button className="ai-icon-btn" onClick={clearChat} aria-label={t.clear} title={t.clear}>🗑️</button>
              <button className="ai-icon-btn" onClick={() => setOpen(false)} aria-label={t.close} title={t.close}>✕</button>
            </div>
          </div>
          <div className="ai-messages" ref={messagesEndRef}>
            {!initialized && <div className="ai-empty">{t.welcome}</div>}
            {messages.length === 0 && initialized && <div className="ai-empty">{t.welcome}</div>}
            {messages.map((msg, i) => (
              <div key={i} className={`ai-message ${msg.role}`}>
                <div className={`ai-avatar ${msg.role}`}>{msg.role === "ai" ? "🤖" : "👤"}</div>
                <div className={`ai-content ${msg.role}`}>{msg.content}</div>
              </div>
            ))}
            {thinking && (
              <div className="ai-message ai">
                <div className="ai-avatar ai">🤖</div>
                <div className="ai-typing">
                  <span>{t.thinking}</span>
                  <span></span><span></span><span></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
          <div className="ai-input-area">
            <input
              className="ai-input"
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t.placeholder}
              disabled={thinking}
              aria-label={t.placeholder}
            />
            <button
              className="ai-send-btn"
              onClick={ask}
              disabled={thinking || !input.trim()}
              aria-label={t.ask}
            >
              ➤
            </button>
          </div>
        </div>
      )}
    </div>
  );
}