import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { api } from '../api';
import Loading from '../components/Loading';

const DIFFICULTY_LABELS = {
  beginner: { ar: 'مبتدئ', en: 'Beginner', de: 'Anfänger', fr: 'Débutant', tr: 'Başlangıç' },
  intermediate: { ar: 'متوسط', en: 'Intermediate', de: 'Mittel', fr: 'Intermédiaire', tr: 'Orta' },
  advanced: { ar: 'متقدم', en: 'Advanced', de: 'Fortgeschritten', fr: 'Avancé', tr: 'İleri' },
  professional: { ar: 'احترافي', en: 'Professional', de: 'Professionell', fr: 'Professionnel', tr: 'Profesyonel' }
};

const DIFFICULTY_COLORS = {
  beginner: 'bg-green-500/20 text-green-400 border-green-500/30',
  intermediate: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  advanced: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  professional: 'bg-purple-500/20 text-purple-400 border-purple-500/30'
};

export default function Chapters() {
  const { t, i18n } = useTranslation();
  const [chapters, setChapters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expanded, setExpanded] = useState({});

  useEffect(() => {
    loadChapters();
  }, []);

  const loadChapters = async () => {
    try {
      const res = await api.get('/api/chapters');
      setChapters(res.data.chapters || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getDifficulty = (chapterNum) => {
    if (chapterNum <= 12) return 'beginner';
    if (chapterNum <= 24) return 'intermediate';
    if (chapterNum <= 49) return 'advanced';
    return 'professional';
  };

  const getProgress = (chapter) => {
    if (!chapter.lessons?.length) return 0;
    const completed = chapter.lessons.filter(l => l.completed).length;
    return Math.round((completed / chapter.lessons.length) * 100);
  };

  if (loading) return <Loading size="lg" />;

  if (error) {
    return (
      <div className="container">
        <div className="card text-center py-12">
          <p className="text-[var(--error)] mb-4">{error}</p>
          <button onClick={loadChapters} className="btn btn-primary">{t('common.retry')}</button>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <header className="mb-8">
        <h1 className="text-3xl font-bold mb-2">{t('chapters.title')}</h1>
        <p className="text-[var(--text-secondary)]">{t('chapters.sections')} • {t('chapters.lessons')} • {t('chapters.quizzes')}</p>
      </header>

      <div className="space-y-6">
        {chapters.map((chapter, idx) => {
          const difficulty = getDifficulty(chapter.id);
          const progress = getProgress(chapter);
          const isExpanded = expanded[chapter.id];
          const completedCount = chapter.lessons?.filter(l => l.completed).length || 0;
          const totalLessons = chapter.lessons?.length || 0;

          return (
            <article key={chapter.id} className="card overflow-hidden animate-slideUp" style={{ animationDelay: `${idx * 50}ms` }}>
              <button
                onClick={() => setExpanded(prev => ({ ...prev, [chapter.id]: !prev[chapter.id] }))}
                className="w-full flex items-center justify-between p-4"
                aria-expanded={isExpanded}
                aria-controls={`chapter-${chapter.id}-content`}
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[var(--accent-muted)] flex items-center justify-center flex-shrink-0">
                    <span className="text-xl font-bold text-[var(--accent)]">{chapter.id}</span>
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold">{chapter.title[i18n.language] || chapter.title.ar || chapter.title.en}</h2>
                    <div className="flex items-center gap-3 mt-1 text-sm text-[var(--text-secondary)]">
                      <span>{t('chapters.sections')}: {chapter.sections?.length || 4}</span>
                      <span>{t('chapters.lessons')}: {totalLessons}</span>
                      <span>{t('chapters.quizzes')}: {chapter.lessons?.length || 0}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`badge ${DIFFICULTY_COLORS[difficulty]}`}>
                    {DIFFICULTY_LABELS[difficulty][i18n.language] || DIFFICULTY_LABELS[difficulty].en}
                  </span>
                  <div className="w-32">
                    <div className="h-2 bg-[var(--bg-tertiary)] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[var(--accent)] transition-all duration-500"
                        style={{ width: `${progress}%` }}
                      ></div>
                    </div>
                    <span className="text-xs text-[var(--text-muted)]">{progress}% {completedCount}/{totalLessons}</span>
                  </div>
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className={`text-[var(--text-muted)] transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  >
                    <polyline points="6 9 12 15 18 9"/>
                  </svg>
                </div>
              </button>

              <div
                id={`chapter-${chapter.id}-content`}
                className={`overflow-hidden transition-all duration-300 ${isExpanded ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}
                aria-hidden={!isExpanded}
              >
                <div className="border-t border-[var(--border)] p-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {chapter.lessons?.map((lesson, lIdx) => (
                      <Link
                        key={lesson.id}
                        to={`/chapters/${chapter.id}/lessons/${lesson.id}`}
                        className={`card p-4 text-center group ${lesson.locked ? 'opacity-50 pointer-events-none' : ''}`}
                      >
                        <div className="w-10 h-10 mx-auto mb-2 rounded-full flex items-center justify-center bg-[var(--bg-tertiary)] group-hover:bg-[var(--accent-muted)] transition-colors">
                          {lesson.completed ? (
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-[var(--success)] mx-auto" aria-hidden="true">
                              <polyline points="20 6 9 17 4 12"/>
                            </svg>
                          ) : (
                            <span className="text-sm font-bold text-[var(--text-secondary)]">{lesson.order}</span>
                          )}
                        </div>
                        <h4 className="font-medium text-sm mb-1">{lesson.title[i18n.language] || lesson.title.ar || lesson.title.en}</h4>
                        <div className="flex items-center justify-center gap-2 text-xs text-[var(--text-muted)]">
                          <span>{lesson.sections?.length || 5} {t('chapters.sections')}</span>
                          {lesson.locked && (
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                              <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                            </svg>
                          )}
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {chapters.length === 0 && (
        <div className="card text-center py-12">
          <p className="text-[var(--text-secondary)]">No chapters available yet.</p>
        </div>
      )}
    </div>
  );
}