import React, { useState } from "react";
import { t } from "../i18n.js";

export default function ContactPage({ lang }) {
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    const subject = encodeURIComponent(`ML Learn Contact: ${formData.name}`);
    const body = encodeURIComponent(`Name: ${formData.name}\nEmail: ${formData.email}\n\nMessage:\n${formData.message}`);
    window.location.href = `mailto:anshgl0g+license@gmail.com?subject=${subject}&body=${body}`;
    setStatus("success");
    setFormData({ name: "", email: "", message: "" });
  };

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    if (status) setStatus(null);
  };

  return (
    <div className="page" dir="rtl" style={{ maxWidth: "700px", margin: "0 auto", padding: "24px" }}>
      <h1 style={{ fontSize: "2rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "8px" }}>
        تواصل معنا
      </h1>
      <p style={{ color: "var(--text-secondary)", marginBottom: "24px", lineHeight: 1.6 }}>
        يسعدنا سماع رأيك! املأ النموذج أدناه وسنرد عليك خلال 24-48 ساعة.
      </p>

      <form onSubmit={handleSubmit} style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "var(--radius)", padding: "24px" }}>
        <div style={{ marginBottom: "20px" }}>
          <label htmlFor="name" style={{ display: "block", fontWeight: 600, color: "var(--text-primary)", marginBottom: "8px" }}>
            الاسم الكامل
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            style={{ width: "100%", padding: "10px 12px", borderRadius: "var(--radius)", border: "1px solid var(--border)", background: "var(--bg-input)", color: "var(--text-primary)", fontSize: "1rem" }}
            placeholder="أحمد محمد"
          />
        </div>

        <div style={{ marginBottom: "20px" }}>
          <label htmlFor="email" style={{ display: "block", fontWeight: 600, color: "var(--text-primary)", marginBottom: "8px" }}>
            البريد الإلكتروني
          </label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            style={{ width: "100%", padding: "10px 12px", borderRadius: "var(--radius)", border: "1px solid var(--border)", background: "var(--bg-input)", color: "var(--text-primary)", fontSize: "1rem" }}
            placeholder="ahmed@example.com"
          />
        </div>

        <div style={{ marginBottom: "24px" }}>
          <label htmlFor="message" style={{ display: "block", fontWeight: 600, color: "var(--text-primary)", marginBottom: "8px" }}>
            الرسالة
          </label>
          <textarea
            id="message"
            name="message"
            value={formData.message}
            onChange={handleChange}
            required
            rows={6}
            style={{ width: "100%", padding: "10px 12px", borderRadius: "var(--radius)", border: "1px solid var(--border)", background: "var(--bg-input)", color: "var(--text-primary)", fontSize: "1rem", fontFamily: "inherit", resize: "vertical" }}
            placeholder="اكتب رسالتك هنا..."
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-block"
          style={{ padding: "12px 24px", fontSize: "1rem" }}
        >
          📧 إرسال الرسالة
        </button>

        {status === "success" && (
          <div style={{ marginTop: "16px", padding: "12px", background: "var(--success-bg)", border: "1px solid var(--success)", borderRadius: "var(--radius)", color: "var(--success)", textAlign: "center" }}>
            ✅ تم فتح برنامج البريد الإلكتروني. شكراً لتواصلك معنا!
          </div>
        )}
      </form>

      <div style={{ marginTop: "24px", padding: "16px", background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "var(--radius)", textAlign: "center" }}>
        <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: "0.9rem" }}>
          <strong>ملاحظة:</strong> سيتم فتح برنامج البريد الإلكتروني الافتراضي على جهازك لإرسال الرسالة.
        </p>
        <p style={{ margin: "8px 0 0", color: "var(--text-muted)", fontSize: "0.85rem" }}>
          أو راسلنا مباشرة على: <a href="mailto:anshgl0g+license@gmail.com" style={{ color: "var(--accent)" }}>anshgl0g+license@gmail.com</a>
        </p>
      </div>
    </div>
  );
}