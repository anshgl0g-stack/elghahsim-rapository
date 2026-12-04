import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function NotFound() {
  const { t } = useTranslation();

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="card text-center max-w-md mx-auto">
        <div className="text-8xl font-bold text-[var(--accent)] mb-4">404</div>
        <h1 className="text-2xl font-bold mb-3">{t('errors.notFound')}</h1>
        <p className="text-[var(--text-secondary)] mb-6">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link to="/" className="btn btn-primary">
          {t('common.back')} {t('nav.home')}
        </Link>
      </div>
    </div>
  );
}