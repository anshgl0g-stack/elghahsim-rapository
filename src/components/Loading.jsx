import React from 'react';
import { useTranslation } from 'react-i18next';

export default function Loading({ size = 'md', text }) {
  const { t } = useTranslation();
  
  const sizes = {
    sm: 'w-4 h-4 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4'
  };

  return (
    <div className="flex flex-col items-center justify-center gap-3 p-6" role="status" aria-live="polite" aria-label={text || t('common.loading')}>
      <div className={`${sizes[size]} border-[var(--border)] border-t-[var(--accent)] rounded-full animate-spin`} aria-hidden="true"></div>
      {text && <p className="text-[var(--text-secondary)] text-sm">{text}</p>}
    </div>
  );
}