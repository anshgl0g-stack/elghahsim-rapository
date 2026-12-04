import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';
import Loading from '../components/Loading';

const BADGES = [
  { id: 'first_lesson', name: 'First Lesson', icon: '🎓', earned: true },
  { id: 'streak_7', name: '7 Day Streak', icon: '🔥', earned: true },
  { id: 'perfect_quiz', name: 'Perfect Score', icon: '💯', earned: false },
  { id: 'exam_pass', name: 'Exam Passed', icon: '📜', earned: false },
  { id: 'chess_win', name: 'Chess Master', icon: '♟', earned: false },
  { id: 'track_complete', name: 'Track Master', icon: '🏆', earned: false }
];

export default function Profile() {
  const { t } = useTranslation();
  const { user, updateProfile, changePassword } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    email: user?.email || ''
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const handleProfileChange = (e) => {
    setProfileForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handlePasswordChange = (e) => {
    setPasswordForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      await updateProfile(profileForm);
      setSuccess(t('common.save'));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setError(t('auth.passwordMismatch'));
      return;
    }
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      await changePassword(passwordForm.currentPassword, passwordForm.newPassword);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setSuccess(t('auth.changePassword'));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'profile', label: t('profile.title') },
    { id: 'security', label: t('profile.security') },
    { id: 'badges', label: t('profile.badges') },
    { id: 'settings', label: t('profile.settings') }
  ];

  return (
    <div className="container max-w-3xl">
      <header className="mb-6">
        <h1 className="text-3xl font-bold mb-2">{t('profile.title')}</h1>
        <p className="text-[var(--text-secondary)]">Manage your account and preferences</p>
      </header>

      <div className="card mb-6">
        <div className="flex flex-col sm:flex-row items-center gap-6 p-4">
          <div className="w-24 h-24 rounded-full bg-[var(--accent-muted)] flex items-center justify-center flex-shrink-0">
            <span className="text-4xl font-bold text-[var(--accent)]">{user?.username?.[0]?.toUpperCase() || 'U'}</span>
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold">{user?.name || user?.username}</h2>
            <p className="text-[var(--text-secondary)]">@{user?.username}</p>
            <div className="flex flex-wrap gap-4 mt-3 text-sm text-[var(--text-secondary)]">
              <span>{t('profile.level')}: {user?.level || 1}</span>
              <span>{t('profile.xp')}: {user?.xp || 0}</span>
              <span>{t('profile.joined')}: {user?.created_at ? new Date(user.created_at).toLocaleDateString() : '-'}</span>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-[var(--accent)]">{user?.lessons_completed || 0}</div>
              <div className="text-xs text-[var(--text-secondary)]">{t('profile.lessonsCompleted')}</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-[var(--success)]">{user?.quizzes_passed || 0}</div>
              <div className="text-xs text-[var(--text-secondary)]">{t('profile.quizzesPassed')}</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-[var(--warning)]">{user?.exams_passed || 0}</div>
              <div className="text-xs text-[var(--text-secondary)]">{t('profile.examsPassed')}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-6">
        <div className="flex gap-1 bg-[var(--bg-tertiary)] rounded-lg p-1">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition ${
                activeTab === tab.id
                  ? 'bg-[var(--accent)] text-black'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'profile' && (
        <div className="card">
          <h3 className="font-semibold mb-6">{t('profile.title')}</h3>
          {error && <div className="mb-4 p-4 rounded-lg bg-[var(--error-muted)] border border-[var(--error)] text-[var(--error)] text-sm">{error}</div>}
          {success && <div className="mb-4 p-4 rounded-lg bg-[var(--success-muted)] border border-[var(--success)] text-[var(--success)] text-sm">{success}</div>}
          <form onSubmit={handleProfileSubmit} className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium mb-2">{t('auth.fullName')}</label>
              <input id="name" name="name" type="text" value={profileForm.name} onChange={handleProfileChange} maxLength={16} className="w-full" />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium mb-2">{t('auth.email')}</label>
              <input id="email" name="email" type="email" value={profileForm.email} onChange={handleProfileChange} className="w-full" />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? t('common.loading') : t('common.save')}
            </button>
          </form>
        </div>
      )}

      {activeTab === 'security' && (
        <div className="card">
          <h3 className="font-semibold mb-6">{t('profile.changePassword')}</h3>
          {error && <div className="mb-4 p-4 rounded-lg bg-[var(--error-muted)] border border-[var(--error)] text-[var(--error)] text-sm">{error}</div>}
          {success && <div className="mb-4 p-4 rounded-lg bg-[var(--success-muted)] border border-[var(--success)] text-[var(--success)] text-sm">{success}</div>}
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label htmlFor="currentPassword" className="block text-sm font-medium mb-2">{t('auth.currentPassword')}</label>
              <input id="currentPassword" name="currentPassword" type="password" value={passwordForm.currentPassword} onChange={handlePasswordChange} required />
            </div>
            <div>
              <label htmlFor="newPassword" className="block text-sm font-medium mb-2">{t('auth.newPassword')}</label>
              <input id="newPassword" name="newPassword" type="password" value={passwordForm.newPassword} onChange={handlePasswordChange} required minLength={8} maxLength={10} />
            </div>
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium mb-2">{t('auth.confirmPassword')}</label>
              <input id="confirmPassword" name="confirmPassword" type="password" value={passwordForm.confirmPassword} onChange={handlePasswordChange} required />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? t('common.loading') : t('auth.changePassword')}
            </button>
          </form>
        </div>
      )}

      {activeTab === 'badges' && (
        <div className="card">
          <h3 className="font-semibold mb-6">{t('profile.badges')}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {BADGES.map(badge => (
              <div key={badge.id} className={`card p-4 text-center ${badge.earned ? '' : 'opacity-50'}`}>
                <div className="text-4xl mb-2">{badge.icon}</div>
                <h4 className="font-semibold">{badge.name}</h4>
                <p className="text-sm text-[var(--text-secondary)] mt-1">
                  {badge.earned ? '✓ Earned' : 'Locked'}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="card">
          <h3 className="font-semibold mb-6">{t('profile.settings')}</h3>
          <div className="space-y-4">
            <label className="flex items-center justify-between">
              <span>{t('profile.notifications')}</span>
              <input type="checkbox" defaultChecked className="w-5 h-5 accent-[var(--accent)]" />
            </label>
            <label className="flex items-center justify-between">
              <span>{t('profile.privacy')}</span>
              <input type="checkbox" defaultChecked className="w-5 h-5 accent-[var(--accent)]" />
            </label>
            <label className="flex items-center justify-between">
              <span>{t('profile.language')}</span>
              <select className="w-40" defaultValue="ar">
                <option value="ar">العربية</option>
                <option value="en">English</option>
                <option value="de">Deutsch</option>
                <option value="fr">Français</option>
                <option value="tr">Türkçe</option>
              </select>
            </label>
            <label className="flex items-center justify-between">
              <span>{t('profile.theme')}</span>
              <select className="w-40" defaultValue="dark">
                <option value="dark">Dark (Black)</option>
                <option value="light">Light</option>
              </select>
            </label>
          </div>
        </div>
      )}
    </div>
  );
}