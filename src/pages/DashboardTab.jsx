import React, { useMemo } from "react";
import { t } from "../i18n.js";

export function DashboardTab({ users, logs, lang }) {
  const dashboardStats = useMemo(() => {
    const totalUsers = users.length;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const visitsToday = logs.filter(log => new Date(log.created_at) >= today).length;

    const ipCounts = {};
    logs.forEach(log => {
      if (log.ip) ipCounts[log.ip] = (ipCounts[log.ip] || 0) + 1;
    });
    const topIp = Object.entries(ipCounts).sort((a, b) => b[1] - a[1])[0];
    const mostVisitedIp = topIp ? `${topIp[0]} (${topIp[1]})` : "—";

    const lessonCounts = {};
    users.forEach(u => {
      if (u.progress) {
        u.progress.forEach(p => {
          if (p.status === "completed") {
            lessonCounts[p.lesson_id] = (lessonCounts[p.lesson_id] || 0) + 1;
          }
        });
      }
    });
    const topLesson = Object.entries(lessonCounts).sort((a, b) => b[1] - a[1])[0];
    const mostOpenedLesson = topLesson ? topLesson[0] : "—";

    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      d.setHours(0, 0, 0, 0);
      const next = new Date(d);
      next.setDate(next.getDate() + 1);
      const count = logs.filter(log => {
        const logDate = new Date(log.created_at);
        return logDate >= d && logDate < next;
      }).length;
      last7Days.push({ label: d.toLocaleDateString(lang, { weekday: "short", day: "numeric", month: "short" }), count });
    }

    return { totalUsers, visitsToday, mostVisitedIp, mostOpenedLesson, last7Days };
  }, [users, logs, lang]);

  if (!dashboardStats) return <div className="card"><p>جاري التحميل...</p></div>;

  const { totalUsers, visitsToday, mostVisitedIp, mostOpenedLesson, last7Days } = dashboardStats;
  const maxCount = Math.max(...last7Days.map(d => d.count), 1);

  return (
    <div className="page">
      <section className="page-head">
        <div>
          <h1>📊 {t(lang, "navDash")}</h1>
          <p>{lang === "ar" ? "نظرة عامة على إحصائيات المنصة" : "Platform statistics overview"}</p>
        </div>
      </section>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <b>{totalUsers}</b>
          <span>{lang === "ar" ? "إجمالي المستخدمين" : "Total Users"}</span>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📅</div>
          <b>{visitsToday}</b>
          <span>{lang === "ar" ? "الزيارات اليوم" : "Visits Today"}</span>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🌐</div>
          <b style={{ fontSize: "1.2rem" }}>{mostVisitedIp}</b>
          <span>{lang === "ar" ? "أكثر IP زيارة" : "Top Visiting IP"}</span>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📚</div>
          <b style={{ fontSize: "1.2rem" }}>{mostOpenedLesson}</b>
          <span>{lang === "ar" ? "أكثر درس مفتوح" : "Most Opened Lesson"}</span>
        </div>
      </div>

      <section className="card">
        <h2>{lang === "ar" ? "الزيارات خلال آخر 7 أيام" : "Visits Last 7 Days"}</h2>
        <div className="chart-container" style={{ display: "flex", alignItems: "flex-end", gap: "1rem", height: "200px", padding: "1rem 0" }}>
          {last7Days.map((day, i) => (
            <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: ".5rem" }}>
              <div
                style={{
                  width: "100%",
                  maxWidth: "50px",
                  height: `${(day.count / maxCount) * 180}px`,
                  minHeight: day.count > 0 ? "4px" : "0",
                  background: "var(--accent)",
                  borderRadius: "4px 4px 0 0",
                  transition: "height .3s"
                }}
              />
              <span style={{ fontSize: ".7rem", color: "var(--muted)", textAlign: "center", writingMode: "vertical-rl" }}>{day.label}</span>
              <span style={{ fontSize: ".85rem", fontWeight: 700, color: "var(--text)" }}>{day.count}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}