import React from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { useHearts } from '../context/HeartsContext';
import { useTheme } from '../context/ThemeContext';
import LanguageSwitcher from './LanguageSwitcher';
import HeartDisplay from './HeartDisplay';

function Header() {
  const { t } = useTranslation();
  const { user, logout, isAdmin } = useAuth();
  const { hearts, getRefillCountdown } = useHearts();
  const { theme, setTheme } = useTheme();
  const location = useLocation();

  const navItems = [
    { path: '/', label: t('nav.home'), icon: 'home' },
    { path: '/games', label: t('nav.games'), icon: 'gamepad' },
    { path: '/terminal', label: t('nav.terminal'), icon: 'terminal' },
    { path: '/simulator', label: t('nav.simulator'), icon: 'cpu' },
    { path: '/review', label: t('nav.review'), icon: 'refresh-cw' },
    { path: '/tracks', label: t('nav.tracks'), icon: 'map' },
  ];

  const refillTime = getRefillCountdown();
  const showHearts = location.pathname !== '/login' && location.pathname !== '/register';

  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-[var(--bg-card)] border-b border-[var(--border)] backdrop-blur supports-[backdrop-filter]:bg-[var(--bg-card)]/80">
      <div className="container">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-4">
            <NavLink to="/" className="flex items-center gap-2 text-xl font-bold text-[var(--accent)]" aria-label={t('app.title')}>
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                <circle cx="16" cy="16" r="14" stroke="currentColor" strokeWidth="2"/>
                <path d="M16 8L10 14h12L16 8z" fill="currentColor"/>
                <circle cx="16" cy="16" r="4" fill="currentColor"/>
              </svg>
              <span className="hidden sm:block">Elghashim</span>
            </NavLink>
            <nav className="hidden md:flex items-center gap-1" aria-label={t('nav.home')}>
              {navItems.map(item => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) => `
                    px-3 py-2 rounded-lg text-sm font-medium transition
                    ${isActive
                      ? 'bg-[var(--accent-muted)] text-[var(--accent)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                    }
                  `}
                  aria-current={location.pathname === item.path ? 'page' : undefined}
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {showHearts && (
              <HeartDisplay hearts={hearts} refillCountdown={refillTime} />
            )}

            <LanguageSwitcher />

            <button
              onClick={setTheme}
              className="p-2 rounded-lg hover:bg-[var(--bg-hover)] transition"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="12" cy="12" r="5"/>
                  <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
                </svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
                </svg>
              )}
            </button>

            {user ? (
              <div className="flex items-center gap-3">
                {isAdmin && (
                  <NavLink to="/admin" className="px-3 py-2 rounded-lg text-sm font-medium bg-[var(--accent-muted)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-black transition">
                    {t('nav.admin')}
                  </NavLink>
                )}
                <NavLink to="/profile" className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                    <circle cx="12" cy="7" r="4"/>
                  </svg>
                  <span className="hidden sm:block">{user.name || user.username}</span>
                </NavLink>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <NavLink to="/login" className="btn btn-ghost text-sm">
                  {t('nav.login')}
                </NavLink>
                <NavLink to="/register" className="btn btn-primary text-sm">
                  {t('nav.register')}
                </NavLink>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="bg-[var(--bg-card)] border-t border-[var(--border)] mt-auto">
      <div className="container py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
              <svg width="24" height="24" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                <circle cx="16" cy="16" r="14" stroke="currentColor" strokeWidth="2"/>
                <path d="M16 8L10 14h12L16 8z" fill="currentColor"/>
                <circle cx="16" cy="16" r="4" fill="currentColor"/>
              </svg>
              Elghashim
            </h3>
            <p className="text-[var(--text-secondary)] text-sm">{t('app.subtitle')}</p>
          </div>
          <div>
            <h4 className="font-semibold mb-3">{t('common.help')}</h4>
            <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
              <li><a href="#" className="hover:text-[var(--accent)]">{t('common.about')}</a></li>
              <li><a href="#" className="hover:text-[var(--accent)]">{t('common.contact')}</a></li>
              <li><a href="#" className="hover:text-[var(--accent)]">{t('footer.privacy')}</a></li>
              <li><a href="#" className="hover:text-[var(--accent)]">{t('footer.terms')}</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3">{t('common.contact')}</h4>
            <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
              <li><a href="https://github.com/anshgl0g-stack/elghahsim-rapository" target="_blank" rel="noopener" className="flex items-center gap-2 hover:text-[var(--accent)]">{t('common.github')} GitHub</a></li>
              <li><a href="#" target="_blank" rel="noopener" className="flex items-center gap-2 hover:text-[var(--accent)]">{t('common.linkedin')} LinkedIn</a></li>
              <li><a href="mailto:anshgl0g@gmail.com" className="flex items-center gap-2 hover:text-[var(--accent)]">{t('common.email')} anshgl0g@gmail.com</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3">{t('app.creator')}</h4>
            <p className="text-sm text-[var(--text-secondary)] font-bold text-[var(--accent)]">
              {t('app.creator')}: Elghashim
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              {t('app.creatorEmail')}
            </p>
          </div>
        </div>
        <div className="border-t border-[var(--border)] mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-[var(--text-muted)]">
            © 2024 {t('footer.rights')} | {t('footer.creator')}: Elghashim
          </p>
          <p className="text-xs text-[var(--text-muted)]">{t('footer.version')} 1.0.0</p>
        </div>
      </div>
    </footer>
  );
}

export default function Layout() {
  return (
    <div className="flex flex-col min-h-screen">
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <Header />
      <main id="main-content" className="flex-1 pt-16 pb-8" role="main">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}