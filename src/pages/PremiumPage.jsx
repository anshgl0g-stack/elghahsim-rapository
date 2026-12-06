import React, { useState } from "react";
import { api } from "../api.js";

const STR = {
  ar: {
    title: "ML Learn Premium",
    subtitle: "تعلم بدون حدود — اشتراك واحد يفتح كل المميزات",
    trial: "7 أيام تجربة مجانية",
    monthly: "شهري",
    monthlyPrice: "99 جنيه",
    monthlyPeriod: "/شهر",
    yearly: "سنوي",
    yearlyPrice: "699 جنيه",
    yearlyPeriod: "/سنة",
    yearlyEquivalent: "(58 جنيه/شهر فقط)",
    saveBadge: "وفر 42%",
    features: [
      "تحميل الدروس للـ offline",
      "قلوب غير محدودة",
      "شهادات إتمام معتمدة",
      "بدون إعلانات",
      "دعم فني أولوي",
      "امتحانات متقدمة"
    ],
    extraFeature: "أولوية في الدعم الفني",
    subscribeMonthly: "اشترك شهرياً",
    subscribeYearly: "اشترك سنوياً",
    studentNotice: "🎓 خطة الطلاب متاحة للجامعات المتعاقدة فقط — تواصل معنا على anshgl0g+license@gmail.com",
    faqTitle: "أسئلة شائعة",
    faqs: [
      { q: "هل أقدر ألغي الاشتراك؟", a: "أيوه، في أي وقت من إعدادات الحساب." },
      { q: "هل في فترة تجربة؟", a: "أيوه، 7 أيام مجانية تقدر تلغيها في أي وقت." },
      { q: "إزاي أدفع؟", a: "نقبل فودافون كاش، فوري، وبطاقات الائتمان (قريباً)." },
      { q: "هل الاشتراك يتنقل بين الأجهزة؟", a: "أيوه، نفس الحساب يعمل على كل أجهزتك." }
    ],
    testimonial: "أفضل منصة عربية لتعلم الـ Machine Learning — الشرح واضح والأمثلة عملية.",
    testimonialAuthor: "أحمد محمد — طالب حاسبات",
    footerNote: "بالاشتراك، أنت توافق على شروط الاستخدام وسياسة الخصوصية.",
    subscribing: "جاري الاشتراك...",
    success: "تم الاشتراك بنجاح! استمتع بالمميزات.",
    error: "حدث خطأ، حاول مرة أخرى.",
    loginRequired: "سجل الدخول أولاً للاشتراك."
  }
};

export default function PremiumPage({ user, lang }) {
  const t = STR[lang] || STR.ar;
  const [subscribing, setSubscribing] = useState(null);

  const handleSubscribe = async (plan) => {
    if (!user) {
      alert(t.loginRequired);
      window.location.hash = "#/login";
      return;
    }
    setSubscribing(plan);
    try {
      const res = await api.upgrade(plan);
      if (res.ok) {
        alert(t.success);
        window.location.reload();
      } else {
        alert(t.error);
      }
    } catch (err) {
      alert(t.error);
    } finally {
      setSubscribing(null);
    }
  };

  return (
    <div className="page" dir="rtl" style={{ maxWidth: "900px", margin: "0 auto", padding: "24px" }}>
      {/* Header */}
      <header style={{ textAlign: "center", marginBottom: "32px" }}>
        <h1 style={{ fontSize: "2.5rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "8px" }}>
          {t.title}
        </h1>
        <p style={{ fontSize: "1.1rem", color: "var(--text-secondary)", marginBottom: "16px" }}>
          {t.subtitle}
        </p>
        <span style={{ background: "var(--success-bg)", color: "var(--success)", padding: "4px 12px", borderRadius: "999px", fontSize: "0.85rem", fontWeight: 600 }}>
          {t.trial}
        </span>
      </header>

      {/* Pricing Cards */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "20px", justifyContent: "center", marginBottom: "32px" }}>
        {/* Monthly Card */}
        <article style={{ 
          flex: "1 1 380px", 
          maxWidth: "420px", 
          background: "var(--bg-card)", 
          border: "1px solid var(--border)", 
          borderRadius: "var(--radius-lg)", 
          padding: "24px",
          transition: "border-color 0.2s"
        }}>
          <h2 style={{ fontSize: "1.25rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "16px", textAlign: "center" }}>
            {t.monthly}
          </h2>
          <div style={{ textAlign: "center", marginBottom: "24px" }}>
            <span style={{ fontSize: "3rem", fontWeight: 800, color: "var(--text-primary)" }}>{t.monthlyPrice}</span>
            <span style={{ fontSize: "1rem", color: "var(--text-muted)", marginRight: "8px" }}>{t.monthlyPeriod}</span>
          </div>
          <ul style={{ listStyle: "none", padding: 0, margin: "0 0 24px 0" }}>
            {t.features.map((feature, i) => (
              <li key={i} style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px", fontSize: "0.95rem", color: "var(--text-secondary)" }}>
                <span style={{ color: "var(--success)", fontSize: "1.1rem" }}>✓</span>
                {feature}
              </li>
            ))}
          </ul>
          <button
            onClick={() => handleSubscribe("monthly")}
            disabled={subscribing !== null}
            style={{
              width: "100%",
              background: "var(--accent)",
              color: "#fff",
              border: "none",
              padding: "12px 24px",
              borderRadius: "var(--radius)",
              fontSize: "1rem",
              fontWeight: 600,
              cursor: subscribing ? "not-allowed" : "pointer",
              opacity: subscribing ? 0.7 : 1,
              transition: "background 0.2s"
            }}
          >
            {subscribing === "monthly" ? t.subscribing : t.subscribeMonthly}
          </button>
        </article>

        {/* Yearly Card */}
        <article style={{ 
          flex: "1 1 380px", 
          maxWidth: "420px", 
          background: "var(--bg-card)", 
          border: "2px solid var(--premium)", 
          borderRadius: "var(--radius-lg)", 
          padding: "24px",
          position: "relative"
        }}>
          <span style={{ 
            position: "absolute", 
            top: "-12px", 
            right: "24px", 
            background: "var(--premium)", 
            color: "#000", 
            padding: "4px 12px", 
            borderRadius: "999px", 
            fontSize: "0.75rem", 
            fontWeight: 700 
          }}>
            {t.saveBadge}
          </span>
          <h2 style={{ fontSize: "1.25rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "16px", textAlign: "center" }}>
            {t.yearly}
          </h2>
          <div style={{ textAlign: "center", marginBottom: "8px" }}>
            <span style={{ fontSize: "3rem", fontWeight: 800, color: "var(--text-primary)" }}>{t.yearlyPrice}</span>
            <span style={{ fontSize: "1rem", color: "var(--text-muted)", marginRight: "8px" }}>{t.yearlyPeriod}</span>
          </div>
          <p style={{ textAlign: "center", color: "var(--premium)", fontWeight: 600, fontSize: "0.9rem", marginBottom: "24px" }}>
            {t.yearlyEquivalent}
          </p>
          <ul style={{ listStyle: "none", padding: 0, margin: "0 0 24px 0" }}>
            {t.features.map((feature, i) => (
              <li key={i} style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px", fontSize: "0.95rem", color: "var(--text-secondary)" }}>
                <span style={{ color: "var(--success)", fontSize: "1.1rem" }}>✓</span>
                {feature}
              </li>
            ))}
            <li style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px", fontSize: "0.95rem", color: "var(--text-secondary)" }}>
              <span style={{ color: "var(--success)", fontSize: "1.1rem" }}>✓</span>
              {t.extraFeature}
            </li>
          </ul>
          <button
            onClick={() => handleSubscribe("yearly")}
            disabled={subscribing !== null}
            style={{
              width: "100%",
              background: "var(--premium)",
              color: "#000",
              border: "none",
              padding: "12px 24px",
              borderRadius: "var(--radius)",
              fontSize: "1rem",
              fontWeight: 600,
              cursor: subscribing ? "not-allowed" : "pointer",
              opacity: subscribing ? 0.7 : 1,
              transition: "background 0.2s"
            }}
          >
            {subscribing === "yearly" ? t.subscribing : t.subscribeYearly}
          </button>
        </article>
      </div>

      {/* Student Plan Notice */}
      <div style={{ 
        background: "var(--bg-card)", 
        border: "1px solid var(--border)", 
        borderRadius: "var(--radius)", 
        padding: "16px", 
        marginBottom: "32px",
        textAlign: "center"
      }}>
        <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: "0.85rem" }}>
          {t.studentNotice}
        </p>
      </div>

      {/* FAQ Section */}
      <section style={{ marginBottom: "32px" }}>
        <h2 style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "16px", textAlign: "center" }}>
          {t.faqTitle}
        </h2>
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {t.faqs.map((faq, i) => (
            <details key={i} style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "var(--radius)", overflow: "hidden" }}>
              <summary style={{ 
                padding: "16px 20px", 
                fontWeight: 600, 
                color: "var(--text-primary)", 
                cursor: "pointer",
                listStyle: "none",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}>
                {faq.q}
                <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>▼</span>
              </summary>
              <div style={{ padding: "0 20px 16px", color: "var(--text-secondary)", lineHeight: 1.6 }}>
                {faq.a}
              </div>
            </details>
          ))}
        </div>
      </section>

      {/* Testimonial */}
      <div style={{ 
        background: "var(--bg-card)", 
        border: "1px solid var(--border)", 
        borderRadius: "var(--radius)", 
        padding: "20px", 
        marginBottom: "24px",
        textAlign: "center"
      }}>
        <p style={{ margin: "0 0 12px 0", color: "var(--text-secondary)", fontSize: "1rem", lineHeight: 1.6, fontStyle: "italic" }}>
          "{t.testimonial}"
        </p>
        <p style={{ margin: 0, color: "var(--text-muted)", fontSize: "0.85rem" }}>
          — {t.testimonialAuthor}
        </p>
      </div>

      {/* Footer Note */}
      <p style={{ textAlign: "center", color: "var(--text-muted)", fontSize: "0.75rem" }}>
        {t.footerNote}
      </p>
    </div>
  );
}