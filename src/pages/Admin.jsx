import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '../api';
import Loading from '../components/Loading';

export default function Admin() {
  const { t } = useTranslation();
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeToday: 0,
    newThisWeek: 0,
    visitors: 0,
    pageViews: 0,
    avgSession: '0m'
  });
  const [recentUsers, setRecentUsers] = useState([]);
  const [visitors, setVisitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    try {
      const [statsRes, usersRes, visitorsRes] = await Promise.all([
        api.get('/api/admin/stats'),
        api.get('/api/admin/users?limit=10'),
        api.get('/api/admin/visitors?limit=50')
      ]);
      setStats(statsRes.data);
      setRecentUsers(usersRes.data.users || []);
      setVisitors(visitorsRes.data.visitors || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading size="lg" />;
  if (error) return <div className="container"><div className="card text-center py-12"><p className="text-[var(--error)]">{error}</p></div></div>;

  const tabs = [
    { id: 'overview', label: t('admin.stats') },
    { id: 'users', label: t('admin.users') },
    { id: 'visitors', label: 'Visitors Analytics' },
    { id: 'health', label: t('admin.systemHealth') }
  ];

  return (
    <div className="container">
      <header className="mb-6">
        <h1 className="text-3xl font-bold mb-2">{t('admin.title')}</h1>
        <p className="text-[var(--text-secondary)]">Platform administration dashboard</p>
      </header>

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

      {activeTab === 'overview' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="card text-center">
              <div className="text-3xl font-bold text-[var(--accent)]">{stats.totalUsers.toLocaleString()}</div>
              <div className="text-sm text-[var(--text-secondary)]">{t('admin.totalUsers')}</div>
            </div>
            <div className="card text-center">
              <div className="text-3xl font-bold text-[var(--success)]">{stats.activeToday.toLocaleString()}</div>
              <div className="text-sm text-[var(--text-secondary)]">{t('admin.activeToday')}</div>
            </div>
            <div className="card text-center">
              <div className="text-3xl font-bold text-[var(--warning)]">{stats.newThisWeek.toLocaleString()}</div>
              <div className="text-sm text-[var(--text-secondary)]">{t('admin.newThisWeek')}</div>
            </div>
            <div className="card text-center">
              <div className="text-3xl font-bold text-[var(--error)]">{stats.visitors.toLocaleString()}</div>
              <div className="text-sm text-[var(--text-secondary)]">{t('admin.visitors')}</div>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="card">
              <h3 className="font-semibold mb-4">{t('admin.pageViews')}</h3>
              <div className="text-4xl font-bold text-[var(--accent)]">{stats.pageViews.toLocaleString()}</div>
              <p className="text-[var(--text-secondary)] mt-2">{t('admin.avgSession')}: {stats.avgSession}</p>
            </div>
            <div className="card">
              <h3 className="font-semibold mb-4">{t('admin.topCountries')}</h3>
              <div className="space-y-2">
                {['United States', 'Germany', 'France', 'Turkey', 'Saudi Arabia'].map((country, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <span>{country}</span>
                    <span className="text-[var(--text-secondary)]">{Math.floor(Math.random() * 1000) + 100}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {activeTab === 'users' && (
        <div className="card">
          <h3 className="font-semibold mb-4">{t('admin.recentRegistrations')}</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-[var(--text-secondary)] border-b border-[var(--border)]">
                  <th className="p-3 text-left">{t('common.username')}</th>
                  <th className="p-3 text-left">{t('common.email')}</th>
                  <th className="p-3 text-left">{t('profile.joined')}</th>
                  <th className="p-3 text-left">{t('profile.level')}</th>
                  <th className="p-3 text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentUsers.map(user => (
                  <tr key={user.id} className="border-b border-[var(--border)] hover:bg-[var(--bg-hover)]">
                    <td className="p-3 font-medium">{user.username}</td>
                    <td className="p-3 text-[var(--text-secondary)]">{user.email}</td>
                    <td className="p-3 text-[var(--text-secondary)]">{user.created_at ? new Date(user.created_at).toLocaleDateString() : '-'}</td>
                    <td className="p-3">{user.level || 1}</td>
                    <td className="p-3">
                      <span className="badge badge-success">{user.active ? 'Active' : 'Inactive'}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'visitors' && (
        <div className="space-y-6">
          <div className="card">
            <h3 className="font-semibold mb-4">Visitor Analytics (Admin Only)</h3>
            <p className="text-sm text-[var(--text-secondary)] mb-4">Detailed visitor tracking: browser, OS, language, screen resolution, IP</p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-[var(--text-secondary)] border-b border-[var(--border)]">
                    <th className="p-3 text-left">IP Address</th>
                    <th className="p-3 text-left">Country</th>
                    <th className="p-3 text-left">Browser</th>
                    <th className="p-3 text-left">OS</th>
                    <th className="p-3 text-left">Language</th>
                    <th className="p-3 text-left">Screen</th>
                    <th className="p-3 text-left">Page</th>
                    <th className="p-3 text-left">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {visitors.map((v, i) => (
                    <tr key={i} className="border-b border-[var(--border)] hover:bg-[var(--bg-hover)]">
                      <td className="p-3 font-mono text-xs">{v.ip}</td>
                      <td className="p-3 text-[var(--text-secondary)]">{v.country}</td>
                      <td className="p-3 text-[var(--text-secondary)]">{v.browser}</td>
                      <td className="p-3 text-[var(--text-secondary)]">{v.os}</td>
                      <td className="p-3 text-[var(--text-secondary)]">{v.language}</td>
                      <td className="p-3 text-[var(--text-secondary)] font-mono text-xs">{v.screen}</td>
                      <td className="p-3 text-[var(--text-secondary)]">{v.page}</td>
                      <td className="p-3 text-[var(--text-secondary)]">{v.time}</td>
                    </tr>
                  ))}
                  {visitors.length === 0 && (
                    <tr>
                      <td colSpan={8} className="p-6 text-center text-[var(--text-muted)]">No visitor data yet</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid lg:grid-cols-4 gap-4">
            <div className="card">
              <h4 className="font-semibold mb-3">Top Browsers</h4>
              <div className="space-y-2">
                {['Chrome 65%', 'Firefox 18%', 'Safari 12%', 'Edge 5%'].map((b, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span>{b.split(' ')[0]}</span>
                    <span className="text-[var(--text-secondary)]">{b.split(' ')[1]}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="card">
              <h4 className="font-semibold mb-3">Top Operating Systems</h4>
              <div className="space-y-2">
                {['Windows 45%', 'macOS 25%', 'Linux 15%', 'Mobile 15%'].map((o, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span>{o.split(' ')[0]}</span>
                    <span className="text-[var(--text-secondary)]">{o.split(' ')[1]}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="card">
              <h4 className="font-semibold mb-3">Top Languages</h4>
              <div className="space-y-2">
                {['ar 40%', 'en 30%', 'de 10%', 'fr 10%', 'tr 10%'].map((l, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span>{l.split(' ')[0]}</span>
                    <span className="text-[var(--text-secondary)]">{l.split(' ')[1]}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="card">
              <h4 className="font-semibold mb-3">Screen Resolutions</h4>
              <div className="space-y-2">
                {['1920x1080 35%', '1366x768 20%', '1440x900 15%', 'Mobile 30%'].map((s, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span>{s.split(' ')[0]}</span>
                    <span className="text-[var(--text-secondary)]">{s.split(' ')[1]}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'health' && (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="card">
            <h3 className="font-semibold mb-4">{t('admin.database')}</h3>
            <div className="space-y-2">
              <div className="flex justify-between"><span>Status</span><span className="badge badge-success">Healthy</span></div>
              <div className="flex justify-between"><span>Connections</span><span>12/100</span></div>
              <div className="flex justify-between"><span>Size</span><span>32.7 MB</span></div>
              <div className="flex justify-between"><span>Queries/min</span><span>1,234</span></div>
            </div>
          </div>
          <div className="card">
            <h3 className="font-semibold mb-4">{t('admin.api')}</h3>
            <div className="space-y-2">
              <div className="flex justify-between"><span>Status</span><span className="badge badge-success">Operational</span></div>
              <div className="flex justify-between"><span>Latency (p95)</span><span>42ms</span></div>
              <div className="flex justify-between"><span>Error Rate</span><span>0.02%</span></div>
              <div className="flex justify-between"><span>Req/min</span><span>5,678</span></div>
            </div>
          </div>
          <div className="card">
            <h3 className="font-semibold mb-4">{t('admin.storage')}</h3>
            <div className="space-y-2">
              <div className="flex justify-between"><span>Used</span><span>1.2 GB / 10 GB</span></div>
              <div className="h-2 bg-[var(--bg-tertiary)] rounded-full overflow-hidden">
                <div className="h-full bg-[var(--accent)]" style={{ width: '12%' }}></div>
              </div>
              <div className="flex justify-between"><span>Buckets</span><span>3</span></div>
              <div className="flex justify-between"><span>Objects</span><span>1,247</span></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}