import React, { useEffect, useState } from "react";
import { t } from "../i18n.js";

export default function LessonView({ lessonId, api, lang, notify, onStats }) {
  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [completing, setCompleting] = useState(false);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    api.lesson(lessonId)
      .then((d) => { if (alive) setLesson(d.lesson); })
      .catch((e) => { if (alive) setError(e.message); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [lessonId]);

  const markComplete = async () => {
    setCompleting(true);
    try {
      await api.saveProgress(lessonId, { status: "completed" });
      notify(lang === "ar" ? "تم حفظ التقدم ✅" : "Progress saved ✅");
      onStats && onStats();
    } catch (e) { notify(e.message); }
    finally { setCompleting(false); }
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /><p>...</p></div>;
  if (error) return <div className="error-box">{error}</div>;
  if (!lesson) return null;

  return (
    <div className="lesson-page">
      <a href="#/lessons" className="back-link">← {t(lang, "backToLessons")}</a>
      <div className="lesson-hero">
        <div className="meta-row">
          <span className="q-pill">{lesson.category}</span>
          <span>⏱ {lesson.duration} {t(lang, "min")}</span>
          <span>📊 {lesson.difficulty}</span>
        </div>
        <h1>{lesson.title}</h1>
        <p>{lesson.summary}</p>
      </div>

      {lesson.sections?.map((s, i) => (
        <section key={i} className="content-section">
          <h2>{s.heading}</h2>
          <p>{s.body}</p>
        </section>
      ))}

      {lesson.inventor && (
        <section className="content-section">
          <h2>💡 {t(lang, "inventor")}</h2>
          <p>{lesson.inventor}</p>
        </section>
      )}
      {lesson.evidence?.length > 0 && (
        <section className="content-section">
          <h2>📚 {t(lang, "evidence")}</h2>
          {lesson.evidence.map((e, i) => (
            <p key={i}><b>{e.source}</b> — {e.detail}</p>
          ))}
        </section>
      )}
      {lesson.correctUsage && (
        <section className="content-section">
          <h2>✅ {t(lang, "correctUsage")}</h2>
          <p>{lesson.correctUsage}</p>
        </section>
      )}
      {lesson.keyTerms?.length > 0 && (
        <div className="key-terms">
          <h2>🔑 {t(lang, "keyTerms")}</h2>
          <div className="terms-list">
            {lesson.keyTerms.map((k, i) => <span key={i} className="term">{k}</span>)}
          </div>
        </div>
      )}
      {lesson.resources?.length > 0 && (
        <div className="resources">
          <h2>🔗 {t(lang, "resources")}</h2>
          {lesson.resources.map((r, i) => <a key={i} className="resource-link" href={r.url} target="_blank" rel="noreferrer">{r.label}</a>)}
        </div>
      )}

      <div className="lesson-actions">
        <button className="btn btn-ghost" onClick={markComplete} disabled={completing}>{t(lang, "markComplete")}</button>
        <a className="btn btn-primary" href={`#/quiz/${lessonId}?count=2`}>⚡ {t(lang, "startQuickQuiz")}</a>
        <a className="btn btn-primary" href={`#/quiz/${lessonId}`}>📝 {t(lang, "takeQuiz")}</a>
      </div>

      <div className="exam-cta-inner" style={{marginTop:"1rem"}}>
        <div className="exam-cta-emoji">⚡</div>
        <div className="exam-cta-text">
          <h3>{t(lang, "postLessonQuiz")}</h3>
          <p>{t(lang, "postLessonQuizSub")}</p>
        </div>
        <a className="btn btn-primary" href={`#/quiz/${lessonId}?count=2`}>{t(lang, "startQuickQuiz")}</a>
      </div>
    </div>
  );
}
