import React from "react";
import { t } from "../i18n.js";

export default function AboutPage({ lang }) {
  return (
    <div className="page" dir="rtl" style={{ maxWidth: "800px", margin: "0 auto", padding: "24px" }}>
      <h1 style={{ fontSize: "2rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "16px" }}>
        عن ML Learn
      </h1>
      <p style={{ fontSize: "1.1rem", color: "var(--text-secondary)", lineHeight: 1.7, marginBottom: "24px" }}>
        منصة تعليمية تفاعلية لتعلم Machine Learning بالعربي، هدفها تقديم محتوى عالي الجودة للطلاب العرب. 
        نؤمن بأن التعليم الجيد يجب أن يكون متاحاً للجميع، ونعمل على تبسيط مفاهيم التعلم الآلي المعقدة 
        وتقديمها بأسلوب عملي وممتع.
      </p>
      
      <section style={{ marginBottom: "32px", padding: "20px", background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}>
        <h2 style={{ fontSize: "1.3rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "12px" }}>
          المطور
        </h2>
        <p style={{ color: "var(--text-secondary)", lineHeight: 1.7, marginBottom: "8px" }}>
          <strong>Mohamed Mahmod Bakr (elghashim)</strong>
        </p>
        <p style={{ color: "var(--text-secondary)", lineHeight: 1.7 }}>
          مؤسس ومنفذ منصة ML Learn، مهتم بتعليم الآلة والذكاء الاصطناعي وتطوير أدوات تعليمية عربية عالية الجودة.
        </p>
      </section>
      
      <section style={{ marginBottom: "32px", padding: "20px", background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}>
        <h2 style={{ fontSize: "1.3rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "12px" }}>
          التواصل
        </h2>
        <p style={{ color: "var(--text-secondary)", lineHeight: 1.7, marginBottom: "16px" }}>
          للاستفسارات، الاقتراحات، أو فرص التعاون:
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", marginBottom: "16px" }}>
          <a href="mailto:anshgl0g+license@gmail.com" className="btn btn-secondary" style={{ textDecoration: "none" }}>
            ✉️ anshgl0g+license@gmail.com
          </a>
          <a href="https://github.com/anshgl0g-stack" target="_blank" rel="noopener" className="btn btn-secondary" style={{ textDecoration: "none" }}>
            💻 GitHub
          </a>
          <a href="https://linkedin.com/in/elghashim-elmaftol" target="_blank" rel="noopener" className="btn btn-secondary" style={{ textDecoration: "none" }}>
            💼 LinkedIn
          </a>
        </div>
      </section>
      
      <section style={{ padding: "20px", background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}>
        <h2 style={{ fontSize: "1.3rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "12px" }}>
          المميزات الرئيسية
        </h2>
        <ul style={{ listStyle: "none", padding: 0, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "12px" }}>
          <li style={{ display: "flex", alignItems: "center", gap: "10px", color: "var(--text-secondary)" }}>
            <span style={{ color: "var(--success)" }}>✓</span> 200+ درس بالعربي والإنجليزي
          </li>
          <li style={{ display: "flex", alignItems: "center", gap: "10px", color: "var(--text-secondary)" }}>
            <span style={{ color: "var(--success)" }}>✓</span> اختبارات تفاعلية مع شرح فوري
          </li>
          <li style={{ display: "flex", alignItems: "center", gap: "10px", color: "var(--text-secondary)" }}>
            <span style={{ color: "var(--success)" }}>✓</span> Gamification: قلوب، streaks، إنجازات
          </li>
          <li style={{ display: "flex", alignItems: "center", gap: "10px", color: "var(--text-secondary)" }}>
            <span style={{ color: "var(--success)" }}>✓</span> محاكاة عملية: TerminalLab + Simulator
          </li>
          <li style={{ display: "flex", alignItems: "center", gap: "10px", color: "var(--text-secondary)" }}>
            <span style={{ color: "var(--success)" }}>✓</span> PWA + Offline mode للـ Premium
          </li>
          <li style={{ display: "flex", alignItems: "center", gap: "10px", color: "var(--text-secondary)" }}>
            <span style={{ color: "var(--success)" }}>✓</span> أمان عالي: scrypt، rate limiting، CSP
          </li>
        </ul>
      </section>
    </div>
  );
}