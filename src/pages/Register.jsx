import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { t } = useTranslation();
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    fullName: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const newErrors = {};
    if (form.username.length !== 7) newErrors.username = t('auth.usernameLength');
    if (form.fullName.length > 16) newErrors.fullName = t('auth.nameLength');
    if (form.password.length < 8 || form.password.length > 10) newErrors.password = t('auth.passwordLength');
    if (form.password !== form.confirmPassword) newErrors.confirmPassword = t('auth.passwordMismatch');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) newErrors.email = t('auth.invalidEmail');
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setErrors({ submit: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="card">
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-2 text-2xl font-bold text-[var(--accent)] mb-6" aria-label="Elghashim">
              <svg width="40" height="40" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                <circle cx="16" cy="16" r="14" stroke="currentColor" strokeWidth="2"/>
                <path d="M16 8L10 14h12L16 8z" fill="currentColor"/>
                <circle cx="16" cy="16" r="4" fill="currentColor"/>
              </svg>
              <span>Elghashim</span>
            </Link>
            <h1 className="text-3xl font-bold mb-2">{t('auth.createAccount')}</h1>
            <p className="text-[var(--text-secondary)]">{t('auth.register')}</p>
          </div>

          {errors.submit && (
            <div className="mb-6 p-4 rounded-lg bg-[var(--error-muted)] border border-[var(--error)] text-[var(--error)] text-sm" role="alert">
              {errors.submit}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label htmlFor="username" className="block text-sm font-medium mb-2">{t('auth.username')}</label>
              <input
                id="username"
                name="username"
                type="text"
                value={form.username}
                onChange={handleChange}
                required
                minLength={7}
                maxLength={7}
                pattern=".{7}"
                placeholder="username"
                autoComplete="username"
                aria-invalid={!!errors.username}
                aria-describedby={errors.username ? 'username-error' : 'username-hint'}
              />
              {errors.username ? (
                <p id="username-error" className="text-xs text-[var(--error)] mt-1" role="alert">{errors.username}</p>
              ) : (
                <p id="username-hint" className="text-xs text-[var(--text-muted)] mt-1">{t('auth.usernameLength')}</p>
              )}
            </div>

            <div>
              <label htmlFor="fullName" className="block text-sm font-medium mb-2">{t('auth.fullName')}</label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                value={form.fullName}
                onChange={handleChange}
                required
                maxLength={16}
                placeholder="Your Name"
                autoComplete="name"
                aria-invalid={!!errors.fullName}
                aria-describedby={errors.fullName ? 'name-error' : 'name-hint'}
              />
              {errors.fullName ? (
                <p id="name-error" className="text-xs text-[var(--error)] mt-1" role="alert">{errors.fullName}</p>
              ) : (
                <p id="name-hint" className="text-xs text-[var(--text-muted)] mt-1">{t('auth.nameLength')}</p>
              )}
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium mb-2">{t('auth.email')}</label>
              <input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                required
                placeholder="you@example.com"
                autoComplete="email"
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? 'email-error' : undefined}
              />
              {errors.email && (
                <p id="email-error" className="text-xs text-[var(--error)] mt-1" role="alert">{errors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium mb-2">{t('auth.password')}</label>
              <input
                id="password"
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                required
                minLength={8}
                maxLength={10}
                placeholder="••••••••"
                autoComplete="new-password"
                aria-invalid={!!errors.password}
                aria-describedby={errors.password ? 'password-error' : 'password-hint'}
              />
              {errors.password ? (
                <p id="password-error" className="text-xs text-[var(--error)] mt-1" role="alert">{errors.password}</p>
              ) : (
                <p id="password-hint" className="text-xs text-[var(--text-muted)] mt-1">{t('auth.passwordLength')}</p>
              )}
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium mb-2">{t('auth.confirmPassword')}</label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                value={form.confirmPassword}
                onChange={handleChange}
                required
                placeholder="••••••••"
                autoComplete="new-password"
                aria-invalid={!!errors.confirmPassword}
                aria-describedby={errors.confirmPassword ? 'confirm-error' : undefined}
              />
              {errors.confirmPassword && (
                <p id="confirm-error" className="text-xs text-[var(--error)] mt-1" role="alert">{errors.confirmPassword}</p>
              )}
            </div>

            <button type="submit" className="btn btn-primary w-full" disabled={loading}>
              {loading ? t('common.loading') : t('auth.register')}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[var(--text-secondary)]">
            {t('auth.hasAccount')}
            <Link to="/login" className="font-semibold text-[var(--accent)] hover:underline">
              {t('auth.signIn')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}