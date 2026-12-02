import React, { useEffect, useState } from "react";
import { t } from "../i18n.js";

export default function LessonView({ lessonId, api, lang, notify, onStats, unlocked = true }) {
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
  }, [lessonId, lang]);

  const markComplete = async () => {
    setCompleting(true);
    try {
      await api.saveProgress(lessonId, { status: "completed" });
      notify(lang === "ar" ? "تم الحفظ ✅ — فُتح الدرس التالي" : "Saved ✅ — next lesson unlocked");
      onStats && onStats();
    } catch (e) { notify(e.message); }
    finally { setCompleting(false); }
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /><p>...</p></div>;
  if (error) return <div className="error-box">{error}</div>;
  if (!lesson) return null;

  if (!unlocked) {
    return (
      <div className="lesson-page">
        <a href="#/chapters" className="back-link">← {t(lang, "backToLessons")}</a>
        <div className="empty">
          🔒 {lang === "ar" ? "هذا الدرس مقفل — أكمل الدرس السابق أولاً" : "This lesson is locked — complete the previous lesson first"}
        </div>
      </div>
    );
  }

  return (
    <div className="lesson-page">
      <a href="#/chapters" className="back-link">← {t(lang, "backToLessons")}</a>
      <div className="lesson-hero">
        <div className="meta-row">
          <span className="q-pill">{lesson.category}</span>
          <span>⏱ {lesson.duration} {t(lang, "min")}</span>
          <span>📊 {lesson.difficulty}</span>
        </div>
        <h1>{lesson.title}</h1>
        <p>{lesson.summary}</p>
      </div>

      <div className="lesson-flow">
        {lesson.sections?.map((s, i) => (
          <div key={i} className="flow-block">
            <h3>{s.heading}</h3>
            <p>{s.body}</p>
          </div>
        ))}

        {lesson.inventor && (
          <div className="flow-block">
            <h3>💡 {t(lang, "inventor")}</h3>
            <p>{lesson.inventor}</p>
          </div>
        )}

        {lesson.evidence?.length > 0 && (
          <div className="flow-block">
            <h3>📚 {t(lang, "evidence")}</h3>
            {lesson.evidence.map((e, i) => (
              <p key={i}><b>{e.source}</b> — {e.detail}</p>
            ))}
          </div>
        )}

        {lesson.correctUsage && (
          <div className="flow-block">
            <h3>✅ {t(lang, "correctUsage")}</h3>
            <p>{lesson.correctUsage}</p>
          </div>
        )}

        {lesson.keyTerms?.length > 0 && (
          <div className="flow-block">
            <h3>🔑 {t(lang, "keyTerms")}</h3>
            <p>{lesson.keyTerms.join(" · ")}</p>
          </div>
        )}
      </div>

      <div className="lesson-actions">
        <button className="btn btn-ghost" onClick={markComplete} disabled={completing}>{t(lang, "markComplete")}</button>
        <a className="btn btn-primary" href={`#/quiz/${lessonId}?count=2`}>⚡ {t(lang, "startQuickQuiz")}</a>
        <a className="btn btn-primary" href={`#/quiz/${lessonId}`}>📝 {t(lang, "takeQuiz")}</a>
      </div>
    </div>
  );
}