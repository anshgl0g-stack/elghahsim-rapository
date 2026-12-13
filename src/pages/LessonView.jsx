import React, { useEffect, useState } from "react";
import { t } from "../i18n.js";
import { saveLesson, getLesson, isOnline, onOnlineChange } from "../utils/offlineDB";
import AIAssistant from "../components/AIAssistant.jsx";

export default function LessonView({ lessonId, api, lang, notify, onStats, unlocked = true, user }) {
  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [completing, setCompleting] = useState(false);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [isDownloaded, setIsDownloaded] = useState(false);
  const [downloadLoading, setDownloadLoading] = useState(false);

  useEffect(() => {
    const cleanup = onOnlineChange((online) => setIsOffline(!online));
    return cleanup;
  }, []);

  useEffect(() => {
    if (lesson?.id) {
      getLesson(lesson.id).then((cached) => setIsDownloaded(!!cached));
    }
  }, [lesson?.id]);

  const loadLesson = async () => {
    setLoading(true);
    setError(null);
    try {
      if (isOffline) {
        const cached = await getLesson(lessonId);
        if (cached) {
          setLesson(cached);
          return;
        }
        setError('الدرس غير محمل. اتصل بالإنترنت لتحميله.');
        return;
      }
      const d = await api.lesson(lessonId);
      setLesson(d.lesson);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let alive = true;
    loadLesson();
    return () => { alive = false; };
  }, [lessonId, lang, isOffline]);

  const markComplete = async () => {
    setCompleting(true);
    try {
      await api.saveProgress(lessonId, { status: "completed" });
      notify(lang === "ar" ? "تم الحفظ ✅ — فُتح الدرس التالي" : "Saved ✅ — next lesson unlocked");
      onStats && onStats();
    } catch (e) { notify(e.message); }
    finally { setCompleting(false); }
  };

  const handleDownload = async () => {
    if (!user?.is_premium) {
      alert('هذه الميزة متاحة للمشتركين في Premium فقط');
      return;
    }
    setDownloadLoading(true);
    try {
      await saveLesson({
        id: lesson.id,
        title: lesson.title,
        summary: lesson.summary,
        category: lesson.category,
        duration: lesson.duration,
        difficulty: lesson.difficulty,
        content: lesson.content,
        sections: lesson.sections,
        questions: lesson.questions,
        keyTerms: lesson.keyTerms,
        inventor: lesson.inventor,
        evidence: lesson.evidence,
        correctUsage: lesson.correctUsage,
        version: 1
      });
      setIsDownloaded(true);
      notify(lang === "ar" ? "تم تحميل الدرس للـ offline ✅" : "Lesson downloaded for offline ✅");
    } catch (err) {
      console.error('Download failed:', err);
      alert('فشل تحميل الدرس');
    } finally {
      setDownloadLoading(false);
    }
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
      
      {!isOffline && user?.is_premium && (
        <button
          onClick={handleDownload}
          disabled={downloadLoading || isDownloaded}
          style={{
            background: isDownloaded ? 'var(--success)' : 'var(--accent)',
            color: '#fff',
            border: 'none',
            padding: '6px 12px',
            borderRadius: '6px',
            cursor: downloadLoading ? 'not-allowed' : 'pointer',
            fontSize: '13px',
            marginBottom: '12px',
            opacity: downloadLoading || isDownloaded ? 0.7 : 1
          }}
        >
          {downloadLoading ? 'جاري التحميل...' : isDownloaded ? '✓ تم التحميل' : '⬇ تحميل للـ offline'}
        </button>
      )}

      {isOffline && isDownloaded && (
        <div style={{ background: 'var(--warning-bg)', color: 'var(--warning)', padding: '8px 12px', borderRadius: '6px', fontSize: '13px', marginBottom: '12px' }}>
          ⚠️ {lang === "ar" ? "أنت offline — عرض النسخة المحملة" : "You're offline — showing downloaded version"}
        </div>
      )}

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