import React from "react";
import { t } from "../i18n.js";

export default function ProgressPage({ stats, progress, lang }) {
  const completed = (progress || []).filter((p) => p.status === "completed");
  const inProgress = (progress || []).filter((p) => p.status === "in_progress");
  const total = (progress || []).length || 14;
  const pct = Math.round((completed.length / total) * 100);
  const achievements = stats?.achievements || [];
  const hasMathaber = achievements.some((a) => a.key === "mathaber_3_under_30");

  return (
    <div className="page">
      <h1>📈 {t(lang, "progressTitle")}</h1>
      <p className="page-sub">{t(lang, "dashSub")}</p>

      <div className="progress-summary">
        <div className="big-ring">
          <svg width="160" height="160">
            <circle cx="80" cy="80" r="66" className="ring-bg" />
            <circle cx="80" cy="80" r="66" className="ring-fill"
              strokeDasharray={2 * Math.PI * 66}
              strokeDashoffset={2 * Math.PI * 66 - (pct / 100) * 2 * Math.PI * 66} />
          </svg>
          <div className="ring-label"><b>{pct}%</b><small>{t(lang, "completionRate")}</small></div>
        </div>
        <div className="summary-stats">
          <SummaryItem icon="✅" label={t(lang, "completed")} value={completed.length} />
          <SummaryItem icon="⏳" label={t(lang, "statProgress")} value={inProgress.length} />
          <SummaryItem icon="🎯" label={t(lang, "accuracy")} value={`${stats?.accuracy || 0}%`} />
          <SummaryItem icon="📝" label={t(lang, "attempts")} value={stats?.attempts || 0} />
          <SummaryItem icon="⚡" label={t(lang, "metricSpeed")} value={`${stats?.examAvgDurationSec ? Math.round(stats.examAvgDurationSec) + t(lang,"sec") : "—"}`} />
        </div>
      </div>

      <div className="section-head"><h2>{t(lang, "achievements")}</h2></div>
      <div className="achievement-grid">
        <div className={`achievement-card ${hasMathaber ? "" : "achievement-locked"}`}>
          <div className="ach-icon">🏅</div>
          <h3>{t(lang, "mathaber")}</h3>
          <p>{t(lang, "mathaberDesc")}</p>
        </div>
      </div>

      <div className="section-head"><h2>{t(lang, "history")}</h2></div>
      {(!progress || progress.length === 0) ? <div className="empty">{t(lang, "noProgress")}</div> : (
        <div className="progress-table">
          <div className="pt-row pt-head">
            <span>{t(lang, "lesson")}</span><span>{t(lang, "status")}</span><span>{t(lang, "score")}</span><span>{t(lang, "lastUpdate")}</span>
          </div>
          {progress.map((p) => (
            <div key={p.lesson_id} className="pt-row">
              <a href={`#/lesson/${p.lesson_id}`} className="pt-lesson">{p.lesson_id}</a>
              <span><StatusBadge status={p.status} lang={lang} /></span>
              <span>{p.quiz_total ? `${p.quiz_score}/${p.quiz_total}` : "—"}</span>
              <span className="pt-date">{p.updated_at ? new Date(p.updated_at).toLocaleString() : "—"}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function SummaryItem({ icon, label, value }) {
  return <div className="summary-item"><span className="si-icon">{icon}</span><b>{value}</b><small>{label}</small></div>;
}

function StatusBadge({ status, lang }) {
  const map = { completed: "stCompleted", in_progress: "stProgress", not_started: "stNone" };
  const cls = { completed: "st-completed", in_progress: "st-progress", not_started: "st-none" };
  return <span className={`status-badge ${cls[status] || "st-none"}`}>{t(lang, map[status] || "stNone")}</span>;
}
