import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { useHearts } from '../context/HeartsContext';
import { api } from '../api';

export default function Home() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { hearts, streak, getRefillCountdown } = useHearts();
  const refillTime = getRefillCountdown();

  const stats = [
    { label: t('home.hearts'), value: hearts, max: 10, icon: 'heart', color: 'text-[var(--error)]' },
    { label: t('home.streak'), value: streak, icon: 'fire', color: 'text-[var(--warning)]' },
    { label: t('home.level'), value: user?.level || 1, icon: 'star', color: 'text-[var(--accent)]' },
    { label: t('home.xp'), value: user?.xp || 0, icon: 'zap', color: 'text-[var(--success)]' }
  ];

  return (
    <div className="container">
      <section className="mb-12 animate-slideUp" aria-labelledby="welcome-heading">
        <div className="text-center max-w-3xl mx-auto">
          <h1 id="welcome-heading" className="text-4xl md:text-5xl font-bold mb-4">
            {t('home.welcome')}
          </h1>
          <p className="text-xl text-[var(--text-secondary)] mb-8">
            {t('home.subtitle')}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/chapters" className="btn btn-primary text-lg px-8 py-3">
              {t('home.startLearning')}
            </Link>
            <Link to="/chapters" className="btn btn-secondary text-lg px-8 py-3">
              {t('home.continueProgress')}
            </Link>
          </div>
        </div>
      </section>

      <section className="mb-12" aria-labelledby="stats-heading">
        <h2 id="stats-heading" className="sr-only">{t('home.quickStats')}</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((stat, i) => (
            <article key={i} className="card card-interactive text-center">
              <div className={`text-3xl font-bold mb-1 ${stat.color}`}>{stat.value}</div>
              <div className="text-sm text-[var(--text-secondary)]">{stat.label}</div>
            </article>
          ))}
        </div>
      </section>

      {refillTime && (
        <section className="mb-12 p-6 card bg-[var(--warning-muted)] border-[var(--warning)]" aria-live="polite">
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

      <section aria-labelledby="quick-links-heading">
        <h2 id="quick-links-heading" className="text-2xl font-bold mb-6">{t('nav.chapters')}</h2>
        <Link to="/chapters" className="card card-interactive group block mb-4">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-[var(--accent-muted)] text-[var(--accent)] group-hover:scale-110 transition-transform">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
                <path d="M6.5 17H20"/>
                <path d="M6.5 17A2.5 2.5 0 0 1 9 14.5"/>
                <path d="M9 14.5A2.5 2.5 0 0 1 6.5 12H20"/>
              </svg>
            </div>
            <div>
              <h3 className="font-semibold text-xl">{t('nav.chapters')}</h3>
              <p className="text-sm text-[var(--text-secondary)]">{t('chapters.sections')} • {t('chapters.lessons')}</p>
            </div>
          </div>
        </Link>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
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

          <Link to="/tracks" className="card card-interactive group">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-[var(--warning-muted)] text-[var(--warning)] group-hover:scale-110 transition-transform">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                </svg>
              </div>
              <div>
                <h3 className="font-semibold">{t('nav.tracks')}</h3>
                <p className="text-sm text-[var(--text-secondary)]">{t('tracks.subtitle')}</p>
              </div>
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}