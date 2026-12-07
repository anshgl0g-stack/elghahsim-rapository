import React from "react";
import { t } from "../i18n.js";

const ML_JOKES = {
  ar: [
    "حتى الـ Neural Networks مش قادرة تتوقع الصفحة دي",
    "الـ Model overfit على الصفحة الغلط",
    "404: Loss function = ∞",
    "الـ Gradient descent وصل لـ local minimum غلط",
    "Even ChatGPT مش عارف الصفحة دي فين"
  ],
  en: [
    "Even Neural Networks can't predict this page",
    "The Model overfit on the wrong page",
    "404: Loss function = ∞",
    "Gradient descent reached a wrong local minimum",
    "Even ChatGPT doesn't know where this page is"
  ]
};

export default function NotFound({ lang }) {
  const jokes = ML_JOKES[lang] || ML_JOKES.ar;
  const randomJoke = jokes[Math.floor(Math.random() * jokes.length)];
  const t = { 
    ar: { 
      title: "الصفحة مش موجودة", 
      home: "🏠 ارجع للرئيسية", 
      lessons: "📚 استكشف الدروس",
      jokePrefix: "💡 "
    },
    en: { 
      title: "Page Not Found", 
      home: "🏠 Back to Home", 
      lessons: "📚 Explore Lessons",
      jokePrefix: "💡 "
    }
  }[lang] || ML_JOKES.ar;

  return (
    <div className="page" dir={lang === "ar" ? "rtl" : "ltr"} style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 20px", textAlign: "center" }}>
      <div style={{ marginBottom: "24px" }}>
        <svg width="120" height="120" viewBox="0 0 120 120" style={{ marginBottom: "16px" }}>
          <circle cx="60" cy="60" r="50" fill="none" stroke="var(--border)" strokeWidth="2"/>
          <circle cx="60" cy="45" r="12" fill="var(--text-muted)"/>
          <path d="M48 75 Q60 65 72 75" stroke="var(--text-muted)" strokeWidth="2" fill="none" strokeLinecap="round"/>
          <line x1="60" y1="57" x2="60" y2="65" stroke="var(--text-muted)" strokeWidth="2" strokeLinecap="round"/>
        </svg>
        <h1 style={{ fontSize: "8rem", fontWeight: 900, lineHeight: 1, marginBottom: "8px", background: "linear-gradient(135deg, var(--accent), var(--premium))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>404</h1>
        <p style={{ fontSize: "1.5rem", color: "var(--text-secondary)", marginBottom: "8px" }}>{t.title}</p>
        <p style={{ fontSize: "1rem", color: "var(--warning)", marginBottom: "32px" }}>{t.jokePrefix}{randomJoke}</p>
        <div style={{ display: "flex", gap: "16px", justifyContent: "center", flexWrap: "wrap" }}>
          <a href="#/" className="btn btn-primary" style={{ padding: "14px 28px", fontSize: "1rem" }}>{t.home}</a>
          <a href="#/chapters" className="btn btn-secondary" style={{ padding: "14px 28px", fontSize: "1rem" }}>{t.lessons}</a>
        </div>
      </div>
    </div>
  );
}