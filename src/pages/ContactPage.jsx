import React, { useState } from "react";
import { t } from "../i18n.js";

const subjects = {
  ar: ["سؤال عام", "اقتراح", "بلاغ خطأ", "استفسار ترخيص", "أخرى"],
  en: ["General Question", "Suggestion", "Bug Report", "License Inquiry", "Other"]
};

export default function ContactPage({ lang }) {
  const t = {
    ar: {
      title: "تواصل معنا",
      subtitle: "عندك سؤال أو اقتراح؟ احنا بنرد خلال 24-48 ساعة",
      name: "الاسم",
      email: "البريد الإلكتروني",
      subject: "الموضوع",
      message: "الرسالة",
      send: "إرسال",
      sending: "جاري الإرسال...",
      success: "تم الإرسال بنجاح! هنتواصل معاك قريباً.",
      error: "حصل خطأ، حاول تاني",
      validation: { name: "الاسم مطلوب (حرفين على الأقل)", email: "بريد إلكتروني صحيح مطلوب", subject: "اختر موضوع", message: "الرسالة مطلوبة (10 حروف على الأقل)" },
      faqTitle: "الأسئلة الشائعة",
      faqs: [
        { q: "هل المنصة مجانية؟", a: "أيوه، المحتوى الأساسي مجاني تماماً" },
        { q: "إزاي أشترك في Premium؟", a: "من صفحة Premium، 99 جنيه/شهر أو 699 جنيه/سنة" },
        { q: "هل أقدر أستخدم المنصة offline؟", a: "أيوه، لو مشترك Premium" },
        { q: "هل في شهادات؟", a: "أيوه، شهادات إتمام للمشتركين Premium" },
        { q: "إزاي أبلغ عن مشكلة؟", a: "من الفورم ده أو على anshgl0g+license@gmail.com" },
      ]
    },
    en: {
      title: "Contact Us",
      subtitle: "Have a question or suggestion? We reply within 24-48 hours",
      name: "Name",
      email: "Email",
      subject: "Subject",
      message: "Message",
      send: "Send",
      sending: "Sending...",
      success: "Sent successfully! We'll get back to you soon.",
      error: "Something went wrong, please try again",
      validation: { name: "Name required (min 2 chars)", email: "Valid email required", subject: "Select a subject", message: "Message required (min 10 chars)" },
      faqTitle: "FAQ",
      faqs: [
        { q: "Is the platform free?", a: "Yes, core content is completely free" },
        { q: "How to subscribe to Premium?", a: "From Premium page: 99 EGP/month or 699 EGP/year" },
        { q: "Can I use the platform offline?", a: "Yes, if you're a Premium subscriber" },
        { q: "Are there certificates?", a: "Yes, completion certificates for Premium users" },
        { q: "How to report an issue?", a: "Use this form or email anshgl0g+license@gmail.com" },
      ]
    }
  }[lang] || { ar: {}, en: {} };

  const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "" });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const newErrors = {};
    if (!formData.name || formData.name.trim().length < 2) newErrors.name = t.validation.name;
    if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = t.validation.email;
    if (!formData.subject) newErrors.subject = t.validation.subject;
    if (!formData.message || formData.message.trim().length < 10) newErrors.message = t.validation.message;
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    
    // Simulate sending via mailto
    setTimeout(() => {
      const subject = encodeURIComponent(`ML Learn Contact: ${formData.subject}`);
      const body = encodeURIComponent(`Name: ${formData.name}\nEmail: ${formData.email}\n\nMessage:\n${formData.message}`);
      window.location.href = `mailto:anshgl0g+license@gmail.com?subject=${subject}&body=${body}`;
      setStatus("success");
      setFormData({ name: "", email: "", subject: "", message: "" });
      setSubmitting(false);
    }, 500);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: null }));
  };

  return (
    <div className="page" dir={lang === "ar" ? "rtl" : "ltr"}>
      <div style={{ maxWidth: "700px", margin: "0 auto", padding: "40px 20px" }}>
        <header style={{ textAlign: "center", marginBottom: "40px" }}>
          <h1 style={{ fontSize: "clamp(2rem, 4vw, 3rem)", fontWeight: 900, marginBottom: "12px", background: "linear-gradient(135deg, var(--text-primary), var(--accent))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            {t.title}
          </h1>
          <p style={{ fontSize: "1.1rem", color: "var(--text-secondary)", maxWidth: "500px", margin: "0 auto" }}>{t.subtitle}</p>
        </header>

        <form onSubmit={handleSubmit} className="card" style={{ marginBottom: "40px" }}>
          <div style={{ marginBottom: "20px" }}>
            <label htmlFor="name" style={{ display: "block", fontWeight: 600, marginBottom: "8px", color: "var(--text-primary)" }}>{t.name}</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder={lang === "ar" ? "أحمد محمد" : "Ahmed Mohamed"}
              className={errors.name ? "input-error" : ""}
              style={{ width: "100%", padding: "12px 16px", borderRadius: "var(--radius)", border: errors.name ? "2px solid var(--error)" : "1px solid var(--border)", background: "var(--bg-input)", color: "var(--text-primary)", fontSize: "1rem", outline: "none", transition: "all 0.2s" }}
            />
            {errors.name && <p style={{ color: "var(--error)", fontSize: ".8rem", marginTop: "6px" }}>{errors.name}</p>}
          </div>

          <div style={{ marginBottom: "20px" }}>
            <label htmlFor="email" style={{ display: "block", fontWeight: 600, marginBottom: "8px", color: "var(--text-primary)" }}>{t.email}</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="ahmed@example.com"
              className={errors.email ? "input-error" : ""}
              style={{ width: "100%", padding: "12px 16px", borderRadius: "var(--radius)", border: errors.email ? "2px solid var(--error)" : "1px solid var(--border)", background: "var(--bg-input)", color: "var(--text-primary)", fontSize: "1rem", outline: "none", transition: "all 0.2s" }}
            />
            {errors.email && <p style={{ color: "var(--error)", fontSize: ".8rem", marginTop: "6px" }}>{errors.email}</p>}
          </div>

          <div style={{ marginBottom: "20px" }}>
            <label htmlFor="subject" style={{ display: "block", fontWeight: 600, marginBottom: "8px", color: "var(--text-primary)" }}>{t.subject}</label>
            <select
              id="subject"
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              className={errors.subject ? "input-error" : ""}
              style={{ width: "100%", padding: "12px 16px", borderRadius: "var(--radius)", border: errors.subject ? "2px solid var(--error)" : "1px solid var(--border)", background: "var(--bg-input)", color: "var(--text-primary)", fontSize: "1rem", outline: "none", cursor: "pointer" }}
            >
              <option value="">{lang === "ar" ? "اختر الموضوع" : "Select subject"}</option>
              {subjects[lang].map((s, i) => <option key={i} value={s}>{s}</option>)}
            </select>
            {errors.subject && <p style={{ color: "var(--error)", fontSize: ".8rem", marginTop: "6px" }}>{errors.subject}</p>}
          </div>

          <div style={{ marginBottom: "24px" }}>
            <label htmlFor="message" style={{ display: "block", fontWeight: 600, marginBottom: "8px", color: "var(--text-primary)" }}>{t.message}</label>
            <textarea
              id="message"
              name="message"
              value={formData.message}
              onChange={handleChange}
              rows={6}
              placeholder={lang === "ar" ? "اكتب رسالتك هنا..." : "Write your message..."}
              className={errors.message ? "input-error" : ""}
              style={{ width: "100%", padding: "12px 16px", borderRadius: "var(--radius)", border: errors.message ? "2px solid var(--error)" : "1px solid var(--border)", background: "var(--bg-input)", color: "var(--text-primary)", fontSize: "1rem", fontFamily: "inherit", resize: "vertical", outline: "none", transition: "all 0.2s" }}
            />
            {errors.message && <p style={{ color: "var(--error)", fontSize: ".8rem", marginTop: "6px" }}>{errors.message}</p>}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary btn-block"
            style={{ padding: "14px 24px", fontSize: "1rem" }}
          >
            {submitting ? t.sending : t.send}
          </button>

          {status === "success" && (
            <div style={{ marginTop: "16px", padding: "12px 16px", background: "var(--success-bg)", border: "1px solid var(--success)", borderRadius: "var(--radius)", color: "var(--success)", textAlign: "center" }}>
              {t.success}
            </div>
          )}
          {status === "error" && (
            <div style={{ marginTop: "16px", padding: "12px 16px", background: "var(--error-bg)", border: "1px solid var(--error)", borderRadius: "var(--radius)", color: "var(--error)", textAlign: "center" }}>
              {t.error}
            </div>
          )}
        </form>

        {/* FAQ */}
        <section className="card">
          <h2 style={{ fontSize: "1.5rem", fontWeight: 800, marginBottom: "24px", textAlign: "center", color: "var(--text-primary)" }}>
            {t.faqTitle}
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {t.faqs.map((faq, i) => (
              <details key={i} style={{ background: "var(--bg-card)", backdropFilter: "blur(20px)", border: "1px solid var(--border)", borderRadius: "var(--radius)", overflow: "hidden" }}>
                <summary style={{ padding: "16px 20px", fontWeight: 600, color: "var(--text-primary)", cursor: "pointer", listStyle: "none", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  {faq.q}
                  <span style={{ color: "var(--text-muted)", fontSize: ".85rem" }}>▼</span>
                </summary>
                <div style={{ padding: "0 20px 16px", color: "var(--text-secondary)", lineHeight: 1.6 }}>{faq.a}</div>
              </details>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}