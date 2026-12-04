import React from 'react';
import { useTranslation } from 'react-i18next';

export default function HeartDisplay({ hearts, refillCountdown, maxHearts = 10 }) {
  const { t } = useTranslation();

  const heartsArray = Array.from({ length: maxHearts }, (_, i) => i < hearts);

  if (!heartsArray.length && !refillCountdown) return null;

  return (
    <div className="flex items-center gap-2 px-3 py-2 bg-[var(--accent-muted)] rounded-lg" role="status" aria-live="polite">
      <div className="flex items-center gap-1" aria-label={`${hearts} ${t('home.hearts')}`}>
        {heartsArray.map((filled, i) => (
          <svg
            key={i}
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill={filled ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth={filled ? 0 : 2}
            className={filled ? 'text-[var(--error)] animate-pulse' : 'text-[var(--text-muted)]'}
            aria-hidden="true"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
          </svg>
        ))}
      </div>
      {refillCountdown && (
        <span className="text-xs font-mono text-[var(--accent)]" aria-label={`${t('lesson.refillIn')} ${refillCountdown}`}>
          {refillCountdown}
        </span>
      )}
      {!heartsArray.length && !refillCountdown && (
        <span className="text-xs text-[var(--text-muted)]">{t('lesson.noHearts')}</span>
      )}
    </div>
  );
}