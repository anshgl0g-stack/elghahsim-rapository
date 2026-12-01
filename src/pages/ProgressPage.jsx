import React from "react";
import { t } from "../i18n.js";

export default function ProgressPage({ stats, progress, lang }) {
  const completed = progress.filter((p) => p.status === "completed");
  const inProgress = progress.filter((p) => p.status === "in_progress");
  const total = progress.length || 1;
  const pct = Math.round((completed.length / total) * 100);

  return (
    <div className="progress-page">
      <h1>📈 {t(lang, "progressTitle")}</h1>

      <div className="progress-summary">
        <div className="big-ring">
          <svg width="160" height="160">
            <circle cx="80" cy="80" r="66" className="ring-bg" />
            <circle
              cx="80"
              cy="80"
              r="66"
              className="ring-fill"
              strokeDasharray={2 * Math.PI * 66}
              strokeDashoffset={2 * Math.PI * 66 - (pct / 100) * 2 * Math.PI * 66}
            />
          </svg>
          <div className="ring-label">
            <b>{pct}%</b>
            <small>{t(lang, "completionRate")}</small>
          </div>
        </div>
        <div className="summary-stats">
          <SummaryItem icon="✅" label={t(lang, "completed")} value={completed.length} />
          <SummaryItem icon="⏳" label={t(lang, "statProgress")} value={inProgress.length} />
          <SummaryItem icon="🎯" label={t(lang, "accuracy")} value={`${stats ? stats.accuracy : 0}%`} />
          <SummaryItem icon="📝" label={t(lang, "attempts")} value={stats ? stats.attempts : 0} />
          <SummaryItem icon="🔖" label={t(lang, "bookmarks")} value={stats ? stats.bookmarks.length : 0} />
        </div>
      </div>

      <h2>{t(lang, "history")}</h2>
      {progress.length === 0 ? (
        <p className="empty">{t(lang, "noProgress")}</p>
      ) : (
        <div className="progress-table">
          <div className="pt-row pt-head">
            <span>{t(lang, "lesson")}</span>
            <span>{t(lang, "status")}</span>
            <span>{t(lang, "score")}</span>
            <span>{t(lang, "lastUpdate")}</span>
          </div>
          {progress.map((p) => (
            <div key={p.lesson_id} className="pt-row">
              <a href={`#/lesson/${p.lesson_id}`} className="pt-lesson">{p.lesson_id}</a>
              <span><StatusBadge status={p.status} lang={lang} /></span>
              <span>{p.quiz_total ? `${p.quiz_score}/${p.quiz_total}` : "—"}</span>
              <span className="pt-date">{p.updated_at}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function SummaryItem({ icon, label, value }) {
  return (
    <div className="summary-item">
      <span className="si-icon">{icon}</span>
      <b>{value}</b>
      <small>{label}</small>
    </div>
  );
}

function StatusBadge({ status, lang }) {
  const map = {
    completed: "stCompleted",
    in_progress: "stProgress",
    not_started: "stNone",
  };
  const cls = { completed: "st-completed", in_progress: "st-progress", not_started: "st-none" };
  const key = map[status] || "stNone";
  return <span className={`status-badge ${cls[status] || "st-none"}`}>{t(lang, key)}</span>;
}