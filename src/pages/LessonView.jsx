import React, { useEffect, useState } from "react";
import { t } from "../i18n.js";

export default function LessonView({ id, progress, api, notify, onUpdate, lang }) {
  const [lesson, setLesson] = useState(null);
  const [bookmarked, setBookmarked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    api
      .lesson(id)
      .then((d) => {
        setLesson(d.lesson);
        setLoading(false);
        if (!progress || progress.status === "not_started") {
          api.saveProgress(id, { status: "in_progress" }).then(onUpdate);
        }
      })
      .catch((e) => {
        setError(e.message);
        setLoading(false);
      });
    api.bookmarks().then((b) => setBookmarked(b.bookmarks.includes(id)));
  }, [id, lang]);

  const toggleBm = async () => {
    const r = await api.toggleBookmark(id);
    setBookmarked(r.active);
    notify(t(lang, r.active ? "addedBookmark" : "removedBookmark"));
    onUpdate();
  };

  const markComplete = async () => {
    await api.saveProgress(id, {
      status: "completed",
      quizScore: progress ? progress.quiz_score : 0,
      quizTotal: progress ? progress.quiz_total : 0,
    });
    notify(t(lang, "markedComplete"));
    onUpdate();
  };

  if (loading)
    return (
      <div className="loading-screen">
        <div className="spinner" />
      </div>
    );
  if (error) return <div className="error-box">{error}</div>;
  if (!lesson) return null;

  return (
    <div className="lesson-view">
      <div className="lesson-header">
        <div>
          <a href="#/lessons" className="back-link">{t(lang, "backLessons")}</a>
          <h1>{lesson.title}</h1>
          <div className="lesson-badges">
            <span className="badge">{lesson.difficulty}</span>
            <span className="badge">⏱ {lesson.duration} {t(lang, "minutes")}</span>
            {progress && progress.status === "completed" && (
              <span className="badge done-badge">{t(lang, "completedBadge")}</span>
            )}
          </div>
        </div>
        <button className="btn btn-ghost" onClick={toggleBm}>
          {bookmarked ? `🔖 ${t(lang, "saved")}` : `🔖 ${t(lang, "save")}`}
        </button>
      </div>

      <div className="lesson-content">
        {lesson.sections.map((s, i) => (
          <section key={i} className="content-section">
            <h2>{s.heading}</h2>
            <p>{s.body}</p>
          </section>
        ))}

        {lesson.inventor && (
          <section className="content-section inventor-box">
            <h2>💡 {t(lang, "inventor")}</h2>
            <p>{lesson.inventor}</p>
          </section>
        )}

        {lesson.evidence && lesson.evidence.length > 0 && (
          <section className="content-section evidence-box">
            <h2>📚 {t(lang, "evidence")}</h2>
            {lesson.evidence.map((ev, i) => (
              <div key={i} className="evidence-item">
                <b>{ev.source}</b>
                <p>{ev.detail}</p>
              </div>
            ))}
          </section>
        )}

        {lesson.correctUsage && (
          <section className="content-section usage-box">
            <h2>✅ {t(lang, "usage")}</h2>
            <p>{lesson.correctUsage}</p>
          </section>
        )}

        <div className="key-terms">
          <h3>{t(lang, "keyTerms")}</h3>
          <div className="term-row">
            {lesson.keyTerms.map((term) => (
              <span key={term} className="term">{term}</span>
            ))}
          </div>
        </div>

        {lesson.resources && lesson.resources.length > 0 && (
          <div className="resources">
            <h3>{t(lang, "resources")}</h3>
            {lesson.resources.map((r) => (
              <a key={r.url} href={r.url} target="_blank" rel="noreferrer" className="resource-link">
                {r.label} ↗
              </a>
            ))}
          </div>
        )}
      </div>

      <div className="lesson-actions">
        <button className="btn btn-ghost" onClick={markComplete}>{t(lang, "markComplete")}</button>
        <a className="btn btn-primary" href={`#/quiz/${id}`}>{t(lang, "startQuiz")} ←</a>
      </div>
    </div>
  );
}