// src/components/DailyChallenge.jsx
// Copyright (c) 2026 elghashim. All rights reserved. See LICENSE.
// Daily Challenge component.

import React, { useState, useEffect } from "react";
import { t } from "../i18n.js";
import { api } from "../api.js";

const CSS = `
.daily-challenge { background: linear-gradient(135deg, var(--bg-card), var(--bg-hover)); border: 1px solid var(--border); border-radius: var(--radius-xl); padding: 24px; position: relative; overflow: hidden; }
.daily-challenge::before { content: ""; position: absolute; top: 0; left: 0; right: 0; height: 4px; background: linear-gradient(90deg, var(--accent), var(--premium)); }
.daily-challenge-header { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
.daily-challenge-icon { width: 48px; height: 48px; border-radius: 12px; background: linear-gradient(135deg, var(--warning), var(--premium)); display: grid; place-items: center; font-size: 1.5rem; box-shadow: 0 4px 16px rgba(245, 158, 11, 0.3); }
.daily-challenge-title { font-size: 1.25rem; font-weight: 800; color: var(--text-primary); }
.daily-challenge-subtitle { font-size: .85rem; color: var(--text-secondary); }
.daily-challenge-question { background: var(--bg-input); border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 20px; margin-bottom: 16px; }
.daily-challenge-question-text { font-size: 1.05rem; line-height: 1.6; color: var(--text-primary); margin-bottom: 16px; }
.daily-challenge-options { display: flex; flex-direction: column; gap: 10px; }
.daily-challenge-option { display: flex; align-items: center; gap: 12px; padding: 12px 16px; background: var(--bg-card); border: 2px solid var(--border); border-radius: var(--radius); cursor: pointer; transition: all 0.2s; }
.daily-challenge-option:hover { border-color: var(--accent); background: var(--bg-hover); }
.daily-challenge-option.selected { border-color: var(--accent); background: var(--accent-light); }
.daily-challenge-option.correct { border-color: var(--success); background: var(--success-bg); }
.daily-challenge-option.wrong { border-color: var(--error); background: var(--error-bg); }
.daily-challenge-option-letter { width: 30px; height: 30px; border-radius: 8px; background: var(--bg-input); color: var(--text-muted); display: grid; place-items: center; font-weight: 800; font-size: .85rem; flex-shrink: 0; transition: all 0.2s; }
.daily-challenge-option.selected .daily-challenge-option-letter { background: var(--accent); color: #fff; }
.daily-challenge-option.correct .daily-challenge-option-letter { background: var(--success); color: #fff; }
.daily-challenge-option.wrong .daily-challenge-option-letter { background: var(--error); color: #fff; }
.daily-challenge-feedback { padding: 12px 16px; border-radius: var(--radius); margin-top: 12px; display: flex; align-items: center; gap: 10px; animation: slideUp 0.3s ease; }
.daily-challenge-feedback.correct { background: var(--success-bg); border: 1px solid var(--success); color: var(--success); }
.daily-challenge-feedback.incorrect { background: var(--error-bg); border: 1px solid var(--error); color: var(--error); }
.daily-challenge-reward { display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; background: linear-gradient(135deg, var(--premium-bg), var(--accent-light)); border: 1px solid var(--premium); border-radius: var(--radius); margin-top: 16px; }
.daily-challenge-reward-text { font-weight: 700; color: var(--premium); }
.daily-challenge-streak { display: flex; align-items: center; gap: 8px; color: var(--warning); font-weight: 700; }
@keyframes slideUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
`;

const DAILY_QUESTIONS = [
  { ar: { q: "ما هي دالة التنشيط الأكثر شيوعاً في الشبكات العصبية العميقة؟", opts: ["ReLU", "Sigmoid", "Tanh", "Linear"], ans: 0 }, en: { q: "What is the most common activation function in deep neural networks?", opts: ["ReLU", "Sigmoid", "Tanh", "Linear"], ans: 0 } },
  { ar: { q: "ما هو الهدف من دالة الخسارة (Loss Function)؟", opts: ["قياس خطأ النموذج", "تسريع التدريب", "ضغط البيانات", "توليد الأرقام العشوائية"], ans: 0 }, en: { q: "What is the purpose of a loss function?", opts: ["Measure model error", "Speed up training", "Compress data", "Generate random numbers"], ans: 0 } },
  { ar: { q: "أي خوارزمية تحسين تُستخدم غالباً في تدريب الشبكات العصبية؟", opts: ["Adam", "K-Means", "Apriori", "FP-Growth"], ans: 0 }, en: { q: "Which optimizer is commonly used for training neural networks?", opts: ["Adam", "K-Means", "Apriori", "FP-Growth"], ans: 0 } },
  { ar: { q: "ما هو الـ Overfitting؟", opts: ["حفظ بيانات التدريب", "أداء ضعيف على التدريب", "سرعة تدريب عالية", "نموذج بسيط جداً"], ans: 0 }, en: { q: "What is overfitting?", opts: ["Memorizing training data", "Poor training performance", "High training speed", "Too simple model"], ans: 0 } },
  { ar: { q: "ما الهدف من الـ Dropout في الشبكات العصبية؟", opts: ["منع الـ Overfitting", "زيادة الدقة", "تسريع الاستنتاج", "تقليل المعلمات"], ans: 0 }, en: { q: "What is the purpose of Dropout in neural networks?", opts: ["Prevent overfitting", "Increase accuracy", "Speed up inference", "Reduce parameters"], ans: 0 } },
];

export default function DailyChallenge({ lang = "ar", onComplete }) {
  const [question, setQuestion] = useState(null);
  const [selected, setSelected] = useState(null);
  const [answered, setAnswered] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [streak, setStreak] = useState(0);
  const [xp, setXp] = useState(0);

  useEffect(() => {
    const today = new Date().toDateString();
    const saved = localStorage.getItem(`daily-challenge-${today}`);
    if (saved) {
      const data = JSON.parse(saved);
      setQuestion(data);
      setStreak(data.streak || 0);
    } else {
      const q = DAILY_QUESTIONS[Math.floor(Math.random() * DAILY_QUESTIONS.length)];
      setQuestion({ ...q, streak: 0 });
    }
    
    const streakData = localStorage.getItem("ml-streak");
    if (streakData) {
      const { date, count } = JSON.parse(streakData);
      if (new Date(date).toDateString() === new Date().toDateString()) {
        setStreak(count);
      }
    }
  }, []);

  const handleSelect = (idx) => {
    if (answered) return;
    setSelected(idx);
    setAnswered(true);
    
    const isCorrect = idx === question[lang].ans;
    if (isCorrect) {
      const newStreak = streak + 1;
      setFeedback({ type: "correct", xp: 10 });
      localStorage.setItem(`daily-challenge-${new Date().toDateString()}`, JSON.stringify({ ...question, completed: true }));
      
      const today = new Date().toDateString();
      localStorage.setItem("ml-streak", JSON.stringify({ date: today, count: streak + 1 }));
      setStreak(streak + 1);
      
      if (onComplete) onComplete(10, streak + 1);
    } else {
      setFeedback({ type: "incorrect", correctIdx: question[lang].ans });
    }
  };

  if (!question) return null;

  const q = question[lang];
  const t = { 
    ar: { title: "🎯 تحدي اليوم", subtitle: "حل السؤال واكسب +10 XP", submit: "تحقق", streak: "سلسلة" },
    en: { title: "🎯 Daily Challenge", subtitle: "Solve & earn +10 XP", submit: "Check", streak: "Streak" }
  }[lang];

  return (
    <div className="daily-challenge">
      <style>{CSS}</style>
      <div className="daily-challenge-header">
        <div className="daily-challenge-icon">🎯</div>
        <div>
          <div className="daily-challenge-title">{t.title}</div>
          <div className="daily-challenge-subtitle">{t.subtitle}</div>
        </div>
        <div className="daily-challenge-streak" style={{ marginRight: "auto" }}>
          🔥 {t.streak}: {streak}
        </div>
      </div>

      <div className="daily-challenge-question">
        <div className="daily-challenge-question-text">{q.q}</div>
        <div className="daily-challenge-options">
          {q.opts.map((opt, i) => (
            <button
              key={i}
              className={`daily-challenge-option${answered ? (i === q.ans ? " correct" : (i === selected ? " wrong" : "")) : ""}`}
              onClick={() => !answered && handleSelect(i)}
              disabled={answered}
            >
              <span className="daily-challenge-option-letter">{String.fromCharCode(65 + i)}</span>
              <span>{opt}</span>
            </button>
          ))}
        </div>
      </div>

      {feedback && (
        <div className={`daily-challenge-feedback ${feedback.type}`}>
          <span>{feedback.type === "correct" ? "✅" : "❌"}</span>
          <span>
            {feedback.type === "correct" 
              ? (lang === "ar" ? `إجابة صحيحة! +${feedback.xp} XP` : `Correct! +${feedback.xp} XP`)
              : (lang === "ar" ? `الإجابة الصحيحة: ${question[lang].opts[feedback.correctIdx]}` : `Correct answer: ${question[lang].opts[feedback.correctIdx]}`)}
          </span>
        </div>
      )}

      {answered && feedback?.type === "correct" && (
        <div className="daily-challenge-reward">
          <div className="daily-challenge-reward-text">
            {lang === "ar" ? `🎉 +10 XP! سلسلتك الآن: ${streak}` : `🎉 +10 XP! Your streak: ${streak}`}
          </div>
          <button 
            onClick={() => { if (onComplete) onComplete(); }}
            style={{ padding: "8px 16px", borderRadius: "var(--radius)", background: "var(--premium)", color: "#000", border: "none", fontWeight: 700, cursor: "pointer" }}
          >
            {lang === "ar" ? "رائع!" : "Awesome!"}
          </button>
        </div>
      )}
    </div>
  );
}