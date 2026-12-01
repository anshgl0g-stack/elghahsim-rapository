import React, { useEffect, useState } from "react";
import { api } from "../api.js";
import { t } from "../i18n.js";

export default function LessonList({ progress, bookmarks, lang }) {
  const [lessons, setLessons] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");

  useEffect(() => {
    Promise.all([api.lessons(), api.categories()]).then(([l, c]) => {
      setLessons(l.lessons);
      setCategories(c.categories);
    });
    setFilter("all");
  }, [lang]);

  const filtered = lessons.filter((l) => {
    if (filter !== "all" && l.category !== filter) return false;
    if (query && !l.title.includes(query) && !l.summary.includes(query)) return false;
    return true;
  });

  return (
    <div className="lessons-page">
      <div className="page-head">
        <h1>{t(lang, "lessonsTitle")}</h1>
        <input
          className="search"
          placeholder={t(lang, "search")}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="filter-row">
        <button className={filter === "all" ? "chip active" : "chip"} onClick={() => setFilter("all")}>
          {t(lang, "all")}
        </button>
        {categories.map((c) => (
          <button key={c.id} className={filter === c.id ? "chip active" : "chip"} onClick={() => setFilter(c.id)}>
            {c.icon} {c.name}
          </button>
        ))}
      </div>

      <div className="lesson-grid">
        {filtered.map((l) => {
          const p = progress[l.id];
          const status = p ? p.status : "not_started";
          const isBookmarked = bookmarks.includes(l.id);
          return (
            <a key={l.id} href={`#/lesson/${l.id}`} className={`lesson-card status-${status}`}>
              <div className="lesson-top">
                <span className="badge">{l.difficulty}</span>
                {isBookmarked && <span className="bm">🔖</span>}
                {status === "completed" && <span className="done">✓</span>}
                {status === "in_progress" && <span className="wip">⏳</span>}
              </div>
              <h3>{l.title}</h3>
              <p>{l.summary}</p>
              <div className="lesson-meta">
                <span>⏱ {l.duration} {t(lang, "minutes")}</span>
                <span>❓ {l.questionCount} {t(lang, "questions")}</span>
              </div>
            </a>
          );
        })}
      </div>
      {filtered.length === 0 && <p className="empty">{t(lang, "empty")}</p>}
    </div>
  );
}