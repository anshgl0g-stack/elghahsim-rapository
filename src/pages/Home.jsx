import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { useHearts } from '../context/HeartsContext';
import { api } from '../api';

const DIFFICULTY_LABELS = {
  beginner: { ar: 'مبتدئ', en: 'Beginner', de: 'Anfänger', fr: 'Débutant', tr: 'Başlangıç' },
  intermediate: { ar: 'متوسط', en: 'Intermediate', de: 'Mittel', fr: 'Intermédiaire', tr: 'Orta' },
  advanced: { ar: 'متقدم', en: 'Advanced', de: 'Fortgeschritten', fr: 'Avancé', tr: 'İleri' },
  professional: { ar: 'احترافي', en: 'Professional', de: 'Professionell', fr: 'Professionnel', tr: 'Profesyonel' }
};

const DIFFICULTY_COLORS = {
  beginner: 'bg-green-500',
  intermediate: 'bg-blue-500',
  advanced: 'bg-orange-500',
  professional: 'bg-purple-500'
};

const getDifficulty = (chapterNum) => {
  if (chapterNum <= 12) return 'beginner';
  if (chapterNum <= 24) return 'intermediate';
  if (chapterNum <= 49) return 'advanced';
  return 'professional';
};

export default function Home() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const { hearts, streak, getRefillCountdown } = useHearts();
  const refillTime = getRefillCountdown();
  const [chapters, setChapters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentChapter, setCurrentChapter] = useState(null);
  const pathRef = useRef(null);

  useEffect(() => {
    loadChapters();
  }, []);

  const loadChapters = async () => {
    try {
      const res = await api.get('/api/chapters');
      const data = res.data.chapters || [];
      setChapters(data);
      const current = data.find(c => c.lessons?.some(l => !l.completed && !l.locked)) || data[0];
      setCurrentChapter(current?.id || 1);
    } catch (err) {
      console.error('Failed to load chapters:', err);
    } finally {
      setLoading(false);
    }
  };

  const getProgress = (chapter) => {
    if (!chapter.lessons?.length) return 0;
    const completed = chapter.lessons.filter(l => l.completed).length;
    return Math.round((completed / chapter.lessons.length) * 100);
  };

  const stats = [
    { label: t('home.hearts'), value: hearts, max: 10, icon: 'heart', color: 'text-[var(--error)]' },
    { label: t('home.streak'), value: streak, icon: 'fire', color: 'text-[var(--warning)]' },
    { label: t('home.level'), value: user?.level || 1, icon: 'star', color: 'text-[var(--accent)]' },
    { label: t('home.xp'), value: user?.xp || 0, icon: 'zap', color: 'text-[var(--success)]' }
  ];

  const generatePath = (count) => {
    const points = [];
    const startX = 50;
    const startY = 50;
    const containerWidth = 1200;
    const containerHeight = Math.max(800, count * 120);
    
    for (let i = 0; i < count; i++) {
      const progress = i / Math.max(1, count - 1);
      const x = startX + progress * (containerWidth - 100);
      const baseY = startY + progress * (containerHeight - 100);
      const wave = Math.sin(progress * Math.PI * 2.5) * 80;
      const y = baseY + wave;
      points.push({ x, y, index: i + 1 });
    }
    return points;
  };

  const getPathData = (points) => {
    if (points.length < 2) return '';
    let path = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      const prev = points[i - 1];
      const curr = points[i];
      const cpX = (prev.x + curr.x) / 2;
      const cpY1 = prev.y;
      const cpY2 = curr.y;
      path += ` C ${cpX} ${cpY1}, ${cpX} ${cpY2}, ${curr.x} ${curr.y}`;
    }
    return path;
  };

  const pathPoints = generatePath(Math.max(chapters.length, 10));
  const pathData = getPathData(pathPoints);

  if (loading) {
    return (
      <div className="container">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="w-12 h-12 border-4 border-[var(--border)] border-t-[var(--accent)] rounded-full animate-spin" aria-label="Loading"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container max-w-6xl">
      <header className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold mb-2">{t('home.welcome')}</h1>
            <p className="text-xl text-[var(--text-secondary)]">{t('home.subtitle')}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/chapters" className="btn btn-primary text-lg px-6 py-3">
              {t('home.startLearning')}
            </Link>
            {currentChapter && (
              <Link to={`/chapters/${currentChapter}`} className="btn btn-secondary text-lg px-6 py-3">
                {t('home.continueProgress')}
              </Link>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {stats.map((stat, i) => (
            <article key={i} className="card card-interactive text-center">
              <div className={`text-3xl font-bold mb-1 ${stat.color}`}>{stat.value}</div>
              <div className="text-sm text-[var(--text-secondary)]">{stat.label}</div>
            </article>
          ))}
        </div>

        {refillTime && (
          <section className="mb-8 p-6 card bg-[var(--warning-muted)] border-[var(--warning)]" aria-live="polite">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-[var(--warning)]" aria-hidden="true">
                  <circle cx="12" cy="12" r="10"/>
                  <polyline points="12 6 12 12 16 14"/>
                </svg>
                <div>
                  <p className="font-semibold text-[var(--warning)]">{t('lesson.noHearts')}</p>
                  <p className="text-sm text-[var(--text-secondary)]">{t('lesson.refillIn')}</p>
                </div>
              </div>
              <span className="text-2xl font-mono text-[var(--warning)]">{refillTime}</span>
            </div>
          </section>
        )}
      </header>

      <section className="mb-12" aria-labelledby="path-heading">
        <h2 id="path-heading" className="sr-only">{t('chapters.title')}</h2>
        
        <div className="relative" ref={pathRef}>
          <svg className="w-full h-auto max-h-[80vh]" viewBox="0 0 1300 {Math.max(900, chapters.length * 130)}" preserveAspectRatio="none">
            <defs>
              <linearGradient id="pathGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.3"/>
                <stop offset="50%" stopColor="var(--accent)" stopOpacity="0.1"/>
                <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.05"/>
              </linearGradient>
              <filter id="glow">
                <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
                <feMerge>
                  <feMergeNode in="coloredBlur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
            </defs>

            <path
              d={pathData}
              stroke="url(#pathGradient)"
              strokeWidth="4"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="path-line"
            />

            {chapters.map((chapter, idx) => {
              const point = pathPoints[idx];
              if (!point) return null;
              
              const progress = getProgress(chapter);
              const difficulty = getDifficulty(chapter.id);
              const completedCount = chapter.lessons?.filter(l => l.completed).length || 0;
              const totalLessons = chapter.lessons?.length || 0;
              const isCurrent = chapter.id === currentChapter;
              const isCompleted = progress === 100 && totalLessons > 0;
              const isLocked = progress === 0 && completedCount === 0 && chapter.id !== currentChapter && idx > 0;
              
              const nodeColor = isCompleted ? 'var(--success)' : isCurrent ? 'var(--accent)' : isLocked ? 'var(--text-muted)' : DIFFICULTY_COLORS[difficulty];
              const nodeBorder = isCurrent ? 'var(--accent)' : isCompleted ? 'var(--success)' : isLocked ? 'var(--border)' : DIFFICULTY_COLORS[difficulty];
              const pulseClass = isCurrent ? 'animate-pulse' : '';

              return (
                <g key={chapter.id} transform={`translate(${point.x}, ${point.y})`}>
                  <circle
                    r="28"
                    fill="var(--bg-card)"
                    stroke={nodeBorder}
                    strokeWidth={isCurrent ? 4 : isCompleted ? 3 : 2}
                    className={`transition-all ${pulseClass}`}
                    filter={isCurrent ? "url(#glow)" : "none"}
                  />
                  <circle
                    r="20"
                    fill={nodeColor}
                    opacity={isLocked ? 0.3 : isCompleted || isCurrent ? 1 : 0.6}
                  />
                  <text
                    x="0"
                    y="6"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill={isLocked ? 'var(--text-muted)' : '#000'}
                    fontWeight="bold"
                    fontSize="14"
                    fontFamily="Inter, system-ui"
                  >
                    {chapter.id}
                  </text>
                  
                  {isCurrent && (
                    <animateMotion path={pathData} dur="3s" repeatCount="indefinite" rotate="auto">
                      <mpath href="#path" />
                    </animateMotion>
                  )}
                  
                  {isCompleted && (
                    <svg x="-10" y="-10" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="3">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                  )}
                </g>
              );
            })}

            {pathPoints.slice(chapters.length).map((point, idx) => (
              <g key={`future-${idx}`} transform={`translate(${point.x}, ${point.y})`} opacity="0.3">
                <circle r="20" fill="var(--bg-tertiary)" stroke="var(--border)" strokeWidth="1" strokeDasharray="4 4"/>
                <text x="0" y="5" textAnchor="middle" dominantBaseline="middle" fill="var(--text-muted)" fontSize="12" fontFamily="Inter">{chapters.length + idx + 1}</text>
                <svg x="-8" y="12" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5" opacity="0.5">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
              </g>
            ))}
          </svg>

          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-4 text-sm text-[var(--text-muted)]">
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-green-500"></span>{t('chapters.difficulty.beginner')}</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-blue-500"></span>{t('chapters.difficulty.intermediate')}</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-orange-500"></span>{t('chapters.difficulty.advanced')}</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-purple-500"></span>{t('chapters.difficulty.professional')}</span>
          </div>
        </div>

        {chapters.length === 0 && (
          <div className="card text-center py-12">
            <p className="text-[var(--text-secondary)]">Loading curriculum...</p>
          </div>
        )}
      </section>

      <section aria-labelledby="quick-links-heading" className="mb-8">
        <h2 id="quick-links-heading" className="sr-only">Quick Links</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link to="/games" className="card card-interactive group">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-[var(--warning-muted)] text-[var(--warning)] group-hover:scale-110 transition-transform">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <polygon points="6 3 20.77 7.63 14 20.71 6 3"/>
                  <line x1="6" y1="3" x2="14" y2="20.71"/>
                </svg>
              </div>
              <div>
                <h3 className="font-semibold">{t('nav.games')}</h3>
                <p className="text-sm text-[var(--text-secondary)]">{t('games.chessDesc')}</p>
              </div>
            </div>
          </Link>

          <Link to="/terminal" className="card card-interactive group">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-[var(--success-muted)] text-[var(--success)] group-hover:scale-110 transition-transform">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <polyline points="4 17 10 11 4 5"/>
                  <line x1="12" y1="19" x2="20" y2="19"/>
                </svg>
              </div>
              <div>
                <h3 className="font-semibold">{t('nav.terminal')}</h3>
                <p className="text-sm text-[var(--text-secondary)]">{t('terminal.subtitle')}</p>
              </div>
            </div>
          </Link>

          <Link to="/simulator" className="card card-interactive group">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-[var(--accent-muted)] text-[var(--accent)] group-hover:scale-110 transition-transform">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <rect x="3" y="3" width="7" height="9" rx="1"/>
                  <rect x="14" y="3" width="7" height="5" rx="1"/>
                  <rect x="14" y="12" width="7" height="9" rx="1"/>
                  <rect x="3" y="16" width="7" height="5" rx="1"/>
                </svg>
              </div>
              <div>
                <h3 className="font-semibold">{t('nav.simulator')}</h3>
                <p className="text-sm text-[var(--text-secondary)]">{t('simulator.subtitle')}</p>
              </div>
            </div>
          </Link>

          <Link to="/review" className="card card-interactive group">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-[var(--error-muted)] text-[var(--error)] group-hover:scale-110 transition-transform">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M23 4v6h-6"/>
                  <path d="M1 20v-6h6"/>
                  <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
                </svg>
              </div>
              <div>
                <h3 className="font-semibold">{t('nav.review')}</h3>
                <p className="text-sm text-[var(--text-secondary)]">{t('review.subtitle')}</p>
              </div>
            </div>
          </Link>
        </div>
      </section>

      <section aria-labelledby="tracks-heading" className="mb-8">
        <h2 id="tracks-heading" className="text-2xl font-bold mb-6">{t('tracks.title')}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { id: 'healthcare', icon: '🏥' },
            { id: 'finance', icon: '💰' },
            { id: 'retail', icon: '🛍' },
            { id: 'manufacturing', icon: '🏭' }
          ].map(track => (
            <Link to="/tracks" key={track.id} className="card card-interactive group text-center p-6">
              <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">{track.icon}</div>
              <h3 className="font-semibold">{t(`tracks.tracks.${track.id}`)}</h3>
              <p className="text-sm text-[var(--text-secondary)] mt-1">{t(`tracks.tracks.${track.id}Desc`)}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}