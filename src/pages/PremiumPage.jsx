import React, { useState, useEffect } from "react";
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
      { q: "إزاي أدفع؟", a: "عبر WE Pay (محفظة وي) فقط." },
      { q: "هل في طرق دفع تانية؟", a: "حالياً WE Pay فقط، وسيتم إضافة المزيد مستقبلاً." },
      { q: "هل الاشتراك يتنقل بين الأجهزة؟", a: "أيوه، نفس الحساب يعمل على كل أجهزتك." }
    ],
    testimonial: "أفضل منصة عربية لتعلم الـ Machine Learning — الشرح واضح والأمثلة عملية.",
    testimonialAuthor: "أحمد محمد — طالب حاسبات",
    footerNote: "بالاشتراك، أنت توافق على شروط الاستخدام وسياسة الخصوصية.",
    subscribing: "جاري إنشاء طلب الاشتراك...",
    success: "تم إرسال طلب الاشتراك! سيتم التفعيل خلال 24 ساعة بعد مراجعة التحويل.",
    error: "حدث خطأ، حاول مرة أخرى.",
    loginRequired: "سجل الدخول أولاً للاشتراك.",
    paymentTitle: "طريقة الدفع",
    paymentSubtitle: "سعر {plan} — {price}",
    whatsappInstruction: "📸 ابعت screenshot التحويل + كودك على واتساب",
    whatsappBtn: "📱 ابعت على واتساب",
    close: "إغلاق",
    trialBtn: "ابدأ التجربة المجانية",
    activationNotice: "⏳ التفعيل خلال 24 ساعة من تأكيد التحويل",
    trialNotice: "🎁 7 أيام تجربة مجانية — ابدأ فوراً",
    wepayLabel: "WE Pay (محفظة وي)",
    copyNumber: "نسخ الرقم",
    copyName: "نسخ الاسم",
    copied: "تم النسخ!",
    requestSent: "تم إرسال طلب الاشتراك بنجاح! كودك: {code}",
    pendingApproval: "طلبك قيد المراجعة. سيقوم الأدمن بتفعيل الباقة بعد مراجعة التحويل.",
  },
  en: {
    title: "ML Learn Premium",
    subtitle: "Learn without limits — one subscription unlocks all features",
    trial: "7-day free trial",
    monthly: "Monthly",
    monthlyPrice: "99 EGP",
    monthlyPeriod: "/month",
    yearly: "Yearly",
    yearlyPrice: "699 EGP",
    yearlyPeriod: "/year",
    yearlyEquivalent: "(58 EGP/month only)",
    saveBadge: "Save 42%",
    features: [
      "Download lessons for offline",
      "Unlimited hearts",
      "Verified certificates",
      "No ads",
      "Priority support",
      "Advanced exams"
    ],
    extraFeature: "Priority support",
    subscribeMonthly: "Subscribe Monthly",
    subscribeYearly: "Subscribe Yearly",
    studentNotice: "🎓 Student plan available for partner universities only — contact anshgl0g+license@gmail.com",
    faqTitle: "FAQ",
    faqs: [
      { q: "Can I cancel my subscription?", a: "Yes, anytime from account settings." },
      { q: "Is there a free trial?", a: "Yes, 7 days free, cancel anytime." },
      { q: "How do I pay?", a: "Via WE Pay (Wallet) only." },
      { q: "Are there other payment methods?", a: "Currently WE Pay only, more coming soon." },
      { q: "Does subscription work across devices?", a: "Yes, same account works on all your devices." }
    ],
    testimonial: "Best Arabic platform for learning Machine Learning — clear explanations and practical examples.",
    testimonialAuthor: "Ahmed Mohamed — CS Student",
    footerNote: "By subscribing, you agree to Terms of Service and Privacy Policy.",
    subscribing: "Creating subscription request...",
    success: "Subscription request sent! Activation within 24 hours after transfer review.",
    error: "An error occurred, please try again.",
    loginRequired: "Please sign in to subscribe.",
    paymentTitle: "Payment Method",
    paymentSubtitle: "{plan} plan — {price}",
    whatsappInstruction: "📸 Send screenshot of transfer + your code on WhatsApp",
    whatsappBtn: "📱 Open WhatsApp",
    close: "Close",
    trialBtn: "Start Free Trial",
    activationNotice: "⏳ Activation within 24 hours of transfer confirmation",
    trialNotice: "🎁 7-day free trial — start now",
    wepayLabel: "WE Pay (Wallet)",
    copyNumber: "Copy Number",
    copyName: "Copy Name",
    copied: "Copied!",
    requestSent: "Subscription request sent! Your code: {code}",
    pendingApproval: "Your request is pending review. Admin will activate after verifying the transfer.",
  }
};

export default function PremiumPage({ user, lang }) {
  const t = STR[lang] || STR.ar;
  const [subscribing, setSubscribing] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [paymentInfo, setPaymentInfo] = useState(null);
  const [loadingPaymentInfo, setLoadingPaymentInfo] = useState(true);
  const [copiedField, setCopiedField] = useState(null);
  const [requestCode, setRequestCode] = useState(null);

  useEffect(() => {
    const fetchPaymentInfo = async () => {
      try {
        const info = await api.paymentInfo();
        setPaymentInfo(info);
      } catch (err) {
        console.error("Failed to load payment info:", err);
      } finally {
        setLoadingPaymentInfo(false);
      }
    };
    fetchPaymentInfo();
  }, []);

  const handleSubscribe = async (plan) => {
    if (!user) {
      alert(t.loginRequired);
      window.location.hash = "#/login";
      return;
    }
    setSelectedPlan(plan);
    setSubscribing(plan);
    try {
      const res = await api.premiumRequest(plan);
      setRequestCode(res.code);
      setSubscribing(null);
      alert(t.requestSent.replace("{code}", res.code));
      setShowPaymentModal(true);
    } catch (err) {
      console.error(err);
      alert(t.error);
      setSubscribing(null);
    }
  };

  const handleTrial = async () => {
    if (!user) {
      alert(t.loginRequired);
      window.location.hash = "#/login";
      return;
    }
    setSubscribing(selectedPlan);
    try {
      const res = await api.upgrade(selectedPlan, { trial: true });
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
      setShowPaymentModal(false);
    }
  };

  const openWhatsApp = () => {
    if (!paymentInfo?.whatsapp || !requestCode) return;
    const planLabel = selectedPlan === "monthly" ? (lang === "ar" ? "شهري" : "Monthly") : (lang === "ar" ? "سنوي" : "Yearly");
    const text = encodeURIComponent(`${lang === "ar" ? "مرحباً، أريد الاشتراك في Premium" : "Hello, I want to subscribe to Premium"} (${planLabel}). كودي: ${requestCode}`);
    window.open(`https://wa.me/${paymentInfo.whatsapp}?text=${text}`, "_blank");
  };

  const copyToClipboard = (text, field) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const formatPrice = (plan) => {
    return plan === "monthly" ? t.monthlyPrice : t.yearlyPrice;
  };

  const planLabel = (plan) => {
    return plan === "monthly" ? t.monthly : t.yearly;
  };

  if (loadingPaymentInfo) {
    return (
      <div className="page" dir={lang === "ar" ? "rtl" : "ltr"} style={{ maxWidth: "900px", margin: "0 auto", padding: "24px", textAlign: "center" }}>
        <div className="spinner" style={{ margin: "40px auto" }} />
      </div>
    );
  }

  return (
    <div className="page" dir={lang === "ar" ? "rtl" : "ltr"} style={{ maxWidth: "900px", margin: "0 auto", padding: "24px" }}>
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

      {/* Payment Modal - WE Pay Only */}
      {showPaymentModal && paymentInfo && requestCode && (
        <div className="modal-overlay" onClick={() => setShowPaymentModal(false)} style={{ 
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)", 
          zIndex: 10000, display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" 
        }}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ 
            width: "100%", maxWidth: "520px", background: "var(--bg-card)", 
            border: "1px solid var(--border)", borderRadius: "var(--radius-xl)", 
            boxShadow: "var(--shadow-lg)", overflow: "hidden", animation: "slideUp 0.3s ease"
          }}>
            <style>{`
              @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
              .payment-card { background: var(--bg-secondary); border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 20px; margin: 16px 0; }
              .payment-row { display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid var(--border); }
              .payment-row:last-child { border-bottom: none; }
              .payment-label { font-weight: 600; color: var(--text-primary); }
              .payment-value { font-family: monospace; color: var(--accent); font-size: 1.1rem; background: var(--bg-input); padding: 8px 12px; border-radius: var(--radius); border: 1px solid var(--border); }
              .btn-copy { background: var(--accent-light); color: var(--accent); border: 1px solid var(--accent); padding: 6px 12px; border-radius: var(--radius); font-size: .8rem; font-weight: 600; cursor: pointer; transition: all .2s; }
              .btn-copy:hover { background: var(--accent); color: #fff; }
              .btn-copy.copied { background: var(--success); color: #fff; border-color: var(--success); }
              .whatsapp-btn { background: #25D366; color: #fff; border: none; padding: 12px 24px; border-radius: var(--radius); font-weight: 700; font-size: 1rem; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; width: 100%; transition: background .2s; }
              .whatsapp-btn:hover { background: #1ea855; }
              .activation-notice { background: var(--warning-bg); border: 1px solid var(--warning); border-radius: var(--radius); padding: 12px; margin: 16px 0; color: var(--warning); font-size: .9rem; }
              .trial-notice { background: var(--success-bg); border: 1px solid var(--success); border-radius: var(--radius); padding: 12px; margin: 16px 0; color: var(--success); font-size: .9rem; }
              .trial-btn { background: var(--success); color: #fff; border: none; padding: 12px 24px; border-radius: var(--radius); font-weight: 700; font-size: 1rem; cursor: pointer; width: 100%; transition: background .2s; }
              .trial-btn:hover { background: #0ea36a; }
              .code-badge { background: var(--premium); color: #000; padding: 8px 16px; border-radius: var(--radius); font-family: monospace; font-size: 1.1rem; font-weight: 700; text-align: center; margin: 16px 0; letter-spacing: 2px; }
            `}</style>
            <div className="modal-header" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 24px", borderBottom: "1px solid var(--border)", background: "var(--bg-secondary)" }}>
              <h2 style={{ fontSize: "1.25rem", fontWeight: 800, color: "var(--text-primary)" }}>
                {t.paymentTitle}
              </h2>
              <button onClick={() => setShowPaymentModal(false)} style={{ background: "transparent", border: "none", color: "var(--text-muted)", fontSize: "1.5rem", cursor: "pointer", lineHeight: 1, padding: "4px" }}>×</button>
            </div>
            
            <div className="modal-body" style={{ padding: "20px 24px" }}>
              <p style={{ color: "var(--text-secondary)", marginBottom: "20px", textAlign: "center" }}>
                {t.paymentSubtitle.replace("{plan}", planLabel(selectedPlan)).replace("{price}", formatPrice(selectedPlan))}
              </p>

              {/* Request Code */}
              <div className="code-badge">
                {requestCode}
              </div>

              {/* WE Pay Payment Card */}
              <div className="payment-card">
                <h3 style={{ margin: "0 0 16px 0", fontSize: "1.1rem", fontWeight: 700, color: "var(--text-primary)", textAlign: "center" }}>
                  📱 {t.wepayLabel}
                </h3>
                <div className="payment-row">
                  <span className="payment-label">{lang === "ar" ? "الرقم" : "Number"}</span>
                  <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                    <span className="payment-value">{paymentInfo.wepay}</span>
                    <button className="btn-copy" onClick={() => copyToClipboard(paymentInfo.wepay, "wepay")} style={{ background: "var(--accent-light)", color: "var(--accent)", border: "1px solid var(--accent)", padding: "6px 12px", borderRadius: "var(--radius)", fontSize: "0.8rem", fontWeight: 600, cursor: "pointer", transition: "all .2s" }}>
                      {copiedField === "wepay" ? t.copied : t.copyNumber}
                    </button>
                  </div>
                </div>
                <div className="payment-row">
                  <span className="payment-label">{lang === "ar" ? "الاسم" : "Name"}</span>
                  <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                    <span className="payment-value">{paymentInfo.wepayName}</span>
                    <button className="btn-copy" onClick={() => copyToClipboard(paymentInfo.wepayName, "wepayName")} style={{ background: "var(--accent-light)", color: "var(--accent)", border: "1px solid var(--accent)", padding: "6px 12px", borderRadius: "var(--radius)", fontSize: "0.8rem", fontWeight: 600, cursor: "pointer", transition: "all .2s" }}>
                      {copiedField === "wepayName" ? t.copied : t.copyName}
                    </button>
                  </div>
                </div>
                <div style={{ marginTop: "16px", padding: "12px", background: "var(--success-bg)", border: "1px solid var(--success)", borderRadius: "var(--radius)", color: "var(--success)", fontSize: "0.9rem" }}>
                  {t.whatsappInstruction}
                </div>
                <button className="whatsapp-btn" onClick={openWhatsApp} style={{ background: "#25D366", color: "#fff", border: "none", padding: "12px 24px", borderRadius: "var(--radius)", fontWeight: "700", fontSize: "1rem", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "8px", width: "100%", transition: "background .2s" }}>
                  📱 {t.whatsappBtn}
                </button>
              </div>

              {/* Activation Notice */}
              <div className="activation-notice" style={{ background: "var(--warning-bg)", border: "1px solid var(--warning)", borderRadius: "var(--radius)", padding: "12px", margin: "16px 0", color: "var(--warning)", fontSize: "0.9rem" }}>
                {t.activationNotice}
              </div>

              {/* Pending Approval Notice */}
              <div style={{ background: "var(--accent-light)", border: "1px solid var(--accent)", borderRadius: "var(--radius)", padding: "12px", margin: "16px 0", color: "var(--accent)", fontSize: "0.9rem" }}>
                {t.pendingApproval}
              </div>

              {/* Trial Notice */}
              <div className="trial-notice" style={{ background: "var(--success-bg)", border: "1px solid var(--success)", borderRadius: "var(--radius)", padding: "12px", margin: "16px 0", color: "var(--success)", fontSize: "0.9rem" }}>
                {t.trialNotice}
                <button onClick={handleTrial} style={{ background: "var(--success)", color: "#fff", border: "none", padding: "12px 24px", borderRadius: "var(--radius)", fontWeight: "700", fontSize: "1rem", cursor: "pointer", width: "100%", marginTop: "12px", transition: "background .2s" }}>
                  {t.trialBtn}
                </button>
              </div>

              {/* Action Buttons */}
              <div style={{ display: "flex", gap: "12px", marginTop: "24px", paddingTop: "16px", borderTop: "1px solid var(--border)" }}>
                <button onClick={() => setShowPaymentModal(false)} className="btn btn-secondary" style={{ flex: 1 }}>
                  {t.close}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}