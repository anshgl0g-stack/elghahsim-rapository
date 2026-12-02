import React from "react";
import { t } from "../i18n.js";

export default function Dashboard({ stats, progress, lessons, lang }) {
  const recent = [...(progress || [])]
    .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
    .slice(0, 4);
  const byId = Object.fromEntries((lessons || []).map((l) => [l.id, l]));
  const achievements = stats?.achievements || [];
  const hasMathaber = achievements.some((a) => a.key === "mathaber_3_under_30");
  const terms = Array.from(new Set((lessons || []).flatMap((l) => l.keyTerms || []).filter(Boolean)));

  return (
    <div className="page">
      <h1>{t(lang, "welcome")} 👋</h1>
      <p className="page-sub">{t(lang, "dashSub")}</p>

      <div className="stats-grid">
        <div className="stat-card" style={{"--accent":"#34d399"}}><div className="stat-icon">✅</div><b>{stats?.completed || 0}</b><span>{t(lang, "statDone")}</span></div>
        <div className="stat-card" style={{"--accent":"#f59e0b"}}><div className="stat-icon">📚</div><b>{stats?.inProgress || 0}</b><span>{t(lang, "statProgress")}</span></div>
        <div className="stat-card" style={{"--accent":"#22d3ee"}}><div className="stat-icon">🎯</div><b>{stats?.accuracy || 0}%</b><span>{t(lang, "statAccuracy")}</span></div>
        <div className="stat-card" style={{"--accent":"#f472b6"}}><div className="stat-icon">🔥</div><b>{stats?.attempts || 0}</b><span>{t(lang, "statAttempts")}</span></div>
      </div>

      <div className="exam-cta">
        <div className="exam-cta-inner">
          <div className="exam-cta-emoji">🏆</div>
          <div className="exam-cta-text">
            <h2>{t(lang, "examTitle")}</h2>
            <p>{t(lang, "examSub")}</p>
          </div>
          <a className="btn btn-primary" href="#/exam">{t(lang, "examStart")}</a>
        </div>
      </div>

      <div className="section-head"><h2>📖 {lang === "ar" ? "المصطلحات" : "Glossary"}</h2></div>
      <div className="terms-cloud">
        {terms.map((term) => <span key={term} className="term">{term}</span>)}
      </div>

      <div className="section-head"><h2>{t(lang, "achievements")}</h2></div>
      <div className="achievement-grid">
        <div className={`achievement-card ${hasMathaber ? "" : "achievement-locked"}`}>
          <div className="ach-icon">🏅</div>
          <h3>{t(lang, "mathaber")}</h3>
          <p>{t(lang, "mathaberDesc")}</p>
        </div>
      </div>

      <div className="section-head">
        <h2>{t(lang, "continue")}</h2>
        <a className="btn btn-ghost" href="#/lessons">{t(lang, "navLessons")}</a>
      </div>
      {recent.length === 0 ? <div className="empty">{t(lang, "noProgress")}</div> : (
        <div className="lesson-grid">
          {recent.map((p) => {
            const l = byId[p.lesson_id];
            if (!l) return null;
            return (
              <a key={p.lesson_id} href={`#/lesson/${p.lesson_id}`} className="lesson-card">
                <span className={`badge ${p.status === "completed" ? "badge-done" : "badge-progress"}`}>
                  {p.status === "completed" ? t(lang, "completed") : t(lang, "inProgress")}
                </span>
                <h3>{l.title}</h3>
                <p>{l.summary}</p>
                <div className="lesson-meta"><span>⏱ {l.duration} {t(lang, "min")}</span><span>📝 {l.questionCount} {t(lang, "questions")}</span></div>
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
}
