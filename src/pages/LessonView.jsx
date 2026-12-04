import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { api } from '../api';
import { useHearts } from '../context/HeartsContext';
import Loading from '../components/Loading';
import HeartDisplay from '../components/HeartDisplay';

export default function LessonView() {
  const { t, i18n } = useTranslation();
  const { chapterId, lessonId } = useParams();
  const { hearts, consumeHeart, recordLessonComplete, getRefillCountdown } = useHearts();
  const navigate = useNavigate();
  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentSection, setCurrentSection] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [quizUnlocked, setQuizUnlocked] = useState(false);

  useEffect(() => {
    loadLesson();
  }, [chapterId, lessonId]);

  const loadLesson = async () => {
    try {
      const res = await api.get(`/api/lessons/${lessonId}`);
      setLesson(res.data.lesson);
      setCompleted(res.data.lesson.completed);
      setQuizUnlocked(res.data.lesson.completed);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    if (currentSection < (lesson?.sections?.length || 0) - 1) {
      setCurrentSection(prev => prev + 1);
    } else if (!completed) {
      completeLesson();
    }
  };

  const handlePrev = () => {
    if (currentSection > 0) {
      setCurrentSection(prev => prev - 1);
    }
  };

  const completeLesson = async () => {
    try {
      await api.post(`/api/lessons/${lessonId}/complete`);
      setCompleted(true);
      setQuizUnlocked(true);
      recordLessonComplete();
    } catch (err) {
      console.error('Failed to complete lesson:', err);
    }
  };

  const refillTime = getRefillCountdown();
  const current = lesson?.sections?.[currentSection];

  if (loading) return <Loading size="lg" />;
  if (error) return <div className="container"><div className="card text-center py-12"><p className="text-[var(--error)]">{error}</p></div></div>;
  if (!lesson) return <div className="container"><div className="card text-center py-12">{t('errors.notFound')}</div></div>;

  return (
    <div className="container">
      <nav className="mb-6" aria-label="Breadcrumb">
        <ol className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
          <li><Link to="/chapters" className="hover:text-[var(--accent)]">{t('nav.chapters')}</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link to={`/chapters/${chapterId}`} className="hover:text-[var(--accent)]">Chapter {chapterId}</Link></li>
          <li aria-hidden="true">/</li>
          <li className="text-[var(--text-primary)] font-medium" aria-current="page">{lesson.title[i18n.language] || lesson.title.ar || lesson.title.en}</li>
        </ol>
      </nav>

      <div className="grid lg:grid-cols-4 gap-6">
        <aside className="lg:col-span-1">
          <div className="card sticky top-24">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">{t('lesson.sections')}</h3>
              <span className="badge badge-primary">{currentSection + 1} / {lesson.sections?.length || 0}</span>
            </div>
            <nav aria-label={t('lesson.sections')}>
              <ul className="space-y-2">
                {lesson.sections?.map((section, idx) => (
                  <li key={section.id}>
                    <button
                      onClick={() => setCurrentSection(idx)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${
                        idx === currentSection
                          ? 'bg-[var(--accent-muted)] text-[var(--accent)] font-medium'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                      }`}
                      aria-current={idx === currentSection ? 'step' : undefined}
                    >
                      <span className="flex items-center gap-2">
                        <span className={`w-6 h-6 flex items-center justify-center rounded-full text-xs ${idx === currentSection ? 'bg-[var(--accent)] text-black' : idx < currentSection ? 'bg-[var(--success)] text-white' : 'bg-[var(--bg-tertiary)] text-[var(--text-muted)]'}`}>
                          {idx < currentSection ? (
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
                          ) : idx + 1}
                        </span>
                        {section.title[i18n.language] || section.title.ar || section.title.en}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="mt-4 pt-4 border-t border-[var(--border)]">
              <HeartDisplay hearts={hearts} refillCountdown={refillTime} />
            </div>
          </div>
        </aside>

        <main className="lg:col-span-3">
          <article className="card">
            <header className="mb-6 pb-4 border-b border-[var(--border)]">
              <div className="flex items-center gap-3 mb-3">
                <span className="badge badge-primary">{t('lesson.section')} {currentSection + 1} {t('lesson.of')} {lesson.sections?.length || 0}</span>
                <Link to={`/chapters/${chapterId}`} className="btn btn-ghost text-sm">{t('common.back')}</Link>
              </div>
              <h1 className="text-2xl font-bold">{current?.title[i18n.language] || current?.title.ar || current?.title.en}</h1>
              <p className="text-[var(--text-secondary)] mt-1">{current?.description[i18n.language] || current?.description.ar || current?.description.en}</p>
            </header>

            <section className="prose prose-invert max-w-none" aria-label={t('lesson.sections')}>
              <div dangerouslySetInnerHTML={{ __html: current?.content[i18n.language] || current?.content.ar || current?.content.en || '' }} />
            </section>

            <footer className="mt-8 pt-6 border-t border-[var(--border)] flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <button onClick={handlePrev} disabled={currentSection === 0} className="btn btn-secondary">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>
                  {t('lesson.previous')}
                </button>
                <button onClick={handleNext} className="btn btn-primary">
                  {currentSection === (lesson.sections?.length || 0) - 1 && !completed ? t('lesson.complete') : t('lesson.next')}
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>
                </button>
              </div>

              {completed && quizUnlocked && (
                <Link to={`/quiz/${lessonId}`} className="btn btn-primary">
                  {t('lesson.quiz')}
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <circle cx="12" cy="12" r="10"/>
                    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/>
                    <line x1="12" y1="17" x2="12.01" y2="17"/>
                  </svg>
                </Link>
              )}
            </footer>
          </article>

          {refillTime && (
            <div className="mt-4 p-4 card bg-[var(--warning-muted)] border-[var(--warning)]" role="alert">
              <p className="flex items-center gap-2 text-[var(--warning)]">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                </svg>
                {t('lesson.noHearts')} - {t('lesson.refillIn')} <span className="font-mono">{refillTime}</span>
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}