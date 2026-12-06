import React, { useMemo } from "react";
import { t } from "../i18n.js";

export function AlertsTab({ logs, lang }) {
  const alerts = useMemo(() => {
    const alertsList = [];
    const now = Date.now();
    const dayAgo = now - 24 * 60 * 60 * 1000;

    const userIpMap = {};
    logs.forEach(log => {
      if (!log.username || !log.ip) return;
      const logTime = new Date(log.created_at).getTime();
      if (logTime < dayAgo) return;
      if (!userIpMap[log.username]) userIpMap[log.username] = new Set();
      userIpMap[log.username].add(log.ip);
    });
    Object.entries(userIpMap).forEach(([username, ips]) => {
      if (ips.size > 3) {
        alertsList.push({
          type: "high",
          title: lang === "ar" ? "مستخدم سجل من IP غير معتاد" : "User logged in from unusual IPs",
          message: lang === "ar" ? `${username} استخدم ${ips.size} عناوين IP مختلفة في آخر 24 ساعة: ${Array.from(ips).join(", ")}` : `${username} used ${ips.size} different IPs in last 24h: ${Array.from(ips).join(", ")}`
        });
      }
    });

    const failedLogins = logs.filter(log => {
      const action = (log.action || "").toLowerCase();
      const path = (log.path || "").toLowerCase();
      return (action.includes("login") || action.includes("post")) && (action.includes("fail") || path.includes("fail") || path.includes("error"));
    });
    if (failedLogins.length > 5) {
      alertsList.push({
        type: "high",
        title: lang === "ar" ? "محاولات تسجيل دخول فاشلة متكررة" : "Repeated failed login attempts",
        message: lang === "ar" ? `تم رصد ${failedLogins.length} محاولة دخول فاشلة مؤخراً` : `${failedLogins.length} failed login attempts detected recently`
      });
    }

    logs.forEach(log => {
      if (!log.user_id && log.ip) {
        const logTime = new Date(log.created_at).getTime();
        if (logTime > dayAgo) {
          alertsList.push({
            type: "medium",
            title: lang === "ar" ? "مستخدم جديد من IP غير معروف" : "New visitor from unknown IP",
            message: lang === "ar" ? `زائر من ${log.ip} دخل في ${new Date(log.created_at).toLocaleString()}` : `Visitor from ${log.ip} accessed at ${new Date(log.created_at).toLocaleString()}`
          });
        }
      }
    });

    return alertsList.slice(0, 20);
  }, [logs, lang]);

  return (
    <div className="page">
      <section className="page-head">
        <div>
          <h1>⚠️ {lang === "ar" ? "التنبيهات" : "Alerts"}</h1>
          <p>{lang === "ar" ? "تنبيهات أمنية ونشاط مشبوه مولّدة تلقائياً" : "Auto-generated security and suspicious activity alerts"}</p>
        </div>
      </section>

      {alerts.length === 0 ? (
        <section className="card">
          <div className="empty">✅ {lang === "ar" ? "لا توجد تنبيهات حالياً" : "No alerts at this time"}</div>
        </section>
      ) : (
        alerts.map((alert, i) => (
          <section key={i} className="card" style={{ borderLeft: `4px solid ${alert.type === "high" ? "var(--red)" : "var(--green)"}`, marginBottom: "1rem" }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: "1rem" }}>
              <div style={{ fontSize: "1.5rem" }}>{alert.type === "high" ? "🔴" : "🟡"}</div>
              <div style={{ flex: 1 }}>
                <h3 style={{ margin: "0 0 .25rem", color: alert.type === "high" ? "var(--red)" : "var(--green)" }}>{alert.title}</h3>
                <p style={{ margin: 0, color: "var(--muted)" }}>{alert.message}</p>
              </div>
              <span className="badge" style={{ background: alert.type === "high" ? "rgba(243,66,95,.18)" : "rgba(247,185,40,.2)", color: alert.type === "high" ? "var(--red)" : "#d99b00" }}>
                {alert.type === "high" ? (lang === "ar" ? "عالي" : "High") : (lang === "ar" ? "متوسط" : "Medium")}
              </span>
            </div>
          </section>
        ))
      )}
    </div>
  );
}