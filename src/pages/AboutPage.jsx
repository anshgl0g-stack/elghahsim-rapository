import React from "react";
import { t } from "../i18n.js";

const techStack = [
  { name: "React 18", color: "#61dafb" },
  { name: "Vite", color: "#646cff" },
  { name: "Node.js", color: "#339933" },
  { name: "Express", color: "#000000" },
  { name: "PostgreSQL", color: "#336791" },
  { name: "Vercel", color: "#000000" },
  { name: "PWA", color: "#5a0fc8" },
];

const timeline = {
  ar: [
    { date: "ديسمبر 2026", title: "إطلاق النسخة الأولى", desc: "200+ درس، gamification، قلوب و streaks" },
    { date: "يناير 2027", title: "Offline Mode + Premium", desc: "تحميل الدروس، قلوب غير محدودة، شهادات" },
    { date: "فبراير 2027", title: "AI Assistant", desc: "Gemini-powered tutor للطلاب Premium" },
    { date: "مارس 2027", title: "Obsidian Theme", desc: "Glassmorphism، micro-interactions، accessibility" },
  ],
  en: [
    { date: "Dec 2026", title: "Initial Release", desc: "200+ lessons, gamification, hearts & streaks" },
    { date: "Jan 2027", title: "Offline Mode + Premium", desc: "Lesson downloads, unlimited hearts, certificates" },
    { date: "Feb 2027", title: "AI Assistant", desc: "Gemini-powered tutor for Premium users" },
    { date: "Mar 2027", title: "Obsidian Theme", desc: "Glassmorphism, micro-interactions, accessibility" },
  ]
};

export default function AboutPage({ lang }) {
  const t = timeline[lang] || timeline.ar;
  
  return (
    <div className="page" dir={lang === "ar" ? "rtl" : "ltr"}>
      {/* Hero */}
      <section style={{ padding: "60px 20px", textAlign: "center", background: "radial-gradient(ellipse at top, rgba(99,102,241,0.15) 0%, transparent 50%)" }}>
        <h1 style={{ fontSize: "clamp(2.5rem, 5vw, 4rem)", fontWeight: 900, marginBottom: "16px", background: "linear-gradient(135deg, var(--text-primary), var(--accent))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          {lang === "ar" ? "عن ML Learn" : "About ML Learn"}
        </h1>
        <p style={{ fontSize: "1.25rem", color: "var(--text-secondary)", maxWidth: "700px", margin: "0 auto 32px", lineHeight: 1.7 }}>
          {lang === "ar" 
            ? "منصة تعليمية تفاعلية لتعلم Machine Learning بالعربي، هدفنا تقديم محتوى عالي الجودة للطلاب العرب — مع gamification، AI tutor، و offline mode." 
            : "Interactive platform for learning Machine Learning in Arabic. Our mission: high-quality content for Arab students — with gamification, AI tutor, and offline mode."
          }
        </p>
      </section>

      {/* Stats */}
      <section style={{ padding: "40px 20px", maxWidth: "1000px", margin: "0 auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "20px", marginBottom: "48px" }}>
          {[
            { icon: "📚", value: "200+", label: lang === "ar" ? "درس" : "Lessons" },
            { icon: "🎯", value: "800+", label: lang === "ar" ? "سؤال" : "Questions" },
            { icon: "🌍", value: "2", label: lang === "ar" ? "لغات" : "Languages" },
            { icon: "🔒", value: "100%", label: lang === "ar" ? "آمن" : "Secure" },
          ].map((stat, i) => (
            <div key={i} className="card" style={{ textAlign: "center", padding: "24px" }}>
              <div style={{ fontSize: "2.5rem", marginBottom: "8px" }}>{stat.icon}</div>
              <div style={{ fontSize: "2.5rem", fontWeight: 800, color: "var(--accent)" }}>{stat.value}</div>
              <div style={{ color: "var(--text-secondary)", fontWeight: 600 }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Timeline */}
        <div className="card" style={{ position: "relative", paddingLeft: "24px" }}>
          <h2 style={{ fontSize: "1.5rem", fontWeight: 800, marginBottom: "24px", color: "var(--text-primary)" }}>
            {lang === "ar" ? "رحلة التطوير" : "Development Timeline"}
          </h2>
          <div style={{ position: "relative" }}>
            <div style={{ position: "absolute", left: lang === "ar" ? "auto" : "20px", right: lang === "ar" ? "20px" : "auto", top: 0, bottom: 0, width: "2px", background: "linear-gradient(var(--accent), var(--premium))" }} />
            {t.map((item, i) => (
              <div key={i} style={{ position: "relative", paddingBottom: i === t.length - 1 ? 0 : "32px", paddingLeft: "32px" }}>
                <div style={{ position: "absolute", left: lang === "ar" ? "auto" : 0, right: lang === "ar" ? 0 : "auto", top: 4, width: "16px", height: "16px", borderRadius: "50%", background: "linear-gradient(135deg, var(--accent), var(--premium))", border: "3px solid var(--bg-primary)", boxShadow: "0 0 0 4px var(--bg-primary)" }} />
                <div style={{ color: "var(--text-muted)", fontSize: ".85rem", fontWeight: 600, marginBottom: "4px" }}>{item.date}</div>
                <div style={{ fontWeight: 700, color: "var(--text-primary)", marginBottom: "4px" }}>{item.title}</div>
                <div style={{ color: "var(--text-secondary)", fontSize: ".9rem" }}>{item.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tech Stack */}
      <section style={{ padding: "40px 20px", maxWidth: "1000px", margin: "0 auto" }}>
        <h2 style={{ fontSize: "1.5rem", fontWeight: 800, textAlign: "center", marginBottom: "24px", color: "var(--text-primary)" }}>
          {lang === "ar" ? "التقنيات المستخدمة" : "Tech Stack"}
        </h2>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", justifyContent: "center" }}>
          {techStack.map((tech, i) => (
            <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "10px 16px", borderRadius: "999px", background: "var(--bg-card)", backdropFilter: "blur(20px)", border: "1px solid var(--border)", color: tech.color, fontWeight: 600, fontSize: ".9rem" }}>
              {tech.name}
            </span>
          ))}
        </div>
      </section>

      {/* Developer */}
      <section style={{ padding: "40px 20px", maxWidth: "1000px", margin: "0 auto" }}>
        <div className="card" style={{ maxWidth: "600px", margin: "0 auto", textAlign: "center" }}>
          <div style={{ width: "80px", height: "80px", borderRadius: "50%", background: "linear-gradient(135deg, var(--accent), var(--premium))", display: "grid", placeItems: "center", fontSize: "2rem", fontWeight: 900, color: "#fff", margin: "0 auto 16px", boxShadow: "0 4px 16px var(--accent-glow)" }}>EM</div>
          <h2 style={{ fontSize: "1.75rem", fontWeight: 800, marginBottom: "8px", color: "var(--text-primary)" }}>Mohamed Mahmod Bakr (elghashim)</h2>
          <p style={{ color: "var(--text-secondary)", marginBottom: "16px", lineHeight: 1.6 }}>
            {lang === "ar" 
              ? "طالب ثانوي شغوف بالبرمجة والذكاء الاصطناعي، أؤمن بأن التعليم الجيد يجب أن يكون متاحاً للجميع." 
              : "High school student passionate about programming and AI. I believe quality education should be accessible to everyone."
            }
          </p>
          <div style={{ display: "flex", gap: "16px", justifyContent: "center", flexWrap: "wrap" }}>
            <a href="mailto:anshgl0g+license@gmail.com" className="btn btn-secondary" style={{ textDecoration: "none" }}>✉️ anshgl0g+license@gmail.com</a>
            <a href="https://github.com/anshgl0g-stack" target="_blank" rel="noopener" className="btn btn-secondary" style={{ textDecoration: "none" }}>💻 GitHub</a>
          </div>
        </div>
      </section>
    </div>
  );
}