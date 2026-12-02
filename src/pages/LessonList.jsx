import React, { useState } from "react";
import { t } from "../i18n.js";

export default function LessonList({ lessons, progress, lang }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const byId = Object.fromEntries((progress || []).map((p) => [p.lesson_id, p]));
  const cats = Array.from(new Set((lessons || []).map((l) => l.category).filter(Boolean)));
  const filtered = (lessons || []).filter((l) => {
    if (filter !== "all" && l.category !== filter) return false;
    if (!query) return true;
    const q = query.toLowerCase();
    return (l.title || "").toLowerCase().includes(q) || (l.summary || "").toLowerCase().includes(q);
  });

  return (
    <div className="page">
      <h1>{t(lang, "lessons")}</h1>
      <p className="page-sub">{t(lang, "lessonsSub")}</p>
      <input className="search" placeholder={t(lang, "search")} value={query} onChange={(e) => setQuery(e.target.value)} />
      <div className="filters">
        <button className={`filter-btn ${filter === "all" ? "active" : ""}`} onClick={() => setFilter("all")}>{t(lang, "all")}</button>
        {cats.map((c) => <button key={c} className={`filter-btn ${filter === c ? "active" : ""}`} onClick={() => setFilter(c)}>{c}</button>)}
      </div>
      <div className="lesson-grid">
        {filtered.map((l) => {
          const p = byId[l.id];
          const status = p?.status || "not_started";
          return (
            <a key={l.id} href={`#/lesson/${l.id}`} className="lesson-card">
              <span className={`badge ${status === "completed" ? "badge-done" : status === "in_progress" ? "badge-progress" : "badge-new"}`}>
                {status === "completed" ? t(lang, "completed") : status === "in_progress" ? t(lang, "inProgress") : t(lang, "notStarted")}
              </span>
              <h3>{l.title}</h3>
              <p>{l.summary}</p>
              <div className="lesson-meta">
                <span>⏱ {l.duration} {t(lang, "min")}</span>
                <span>📊 {l.difficulty}</span>
                <span>📝 {l.questionCount} {t(lang, "questions")}</span>
              </div>
              <span className="btn btn-primary">{t(lang, "start")}</span>
            </a>
          );
        })}
      </div>
      {filtered.length === 0 && <div className="empty">{t(lang, "noProgress")}</div>}
    </div>
  );
}
