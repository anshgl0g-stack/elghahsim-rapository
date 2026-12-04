import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '../api';
import Loading from '../components/Loading';

const TRACKS_DATA = [
  { id: 'healthcare', title: 'healthcare', desc: 'Medical diagnosis, drug discovery, patient outcomes', icon: '🏥', difficulty: 'intermediate', projects: 12 },
  { id: 'finance', title: 'finance', desc: 'Fraud detection, algorithmic trading, risk assessment', icon: '💰', difficulty: 'advanced', projects: 8 },
  { id: 'retail', title: 'retail', desc: 'Recommendation engines, inventory optimization, pricing', icon: '🛍', difficulty: 'beginner', projects: 15 },
  { id: 'manufacturing', title: 'manufacturing', desc: 'Predictive maintenance, quality control, supply chain', icon: '🏭', difficulty: 'intermediate', projects: 10 },
  { id: 'nlp', title: 'nlp', desc: 'Text classification, translation, sentiment analysis', icon: '📝', difficulty: 'advanced', projects: 18 },
  { id: 'vision', title: 'vision', desc: 'Image classification, object detection, segmentation', icon: '👁', difficulty: 'advanced', projects: 20 },
  { id: 'recommendation', title: 'recommendation', desc: 'Collaborative filtering, content-based, hybrid systems', icon: '⭐', difficulty: 'intermediate', projects: 14 },
  { id: 'timeseries', title: 'timeseries', desc: 'Forecasting, anomaly detection, trend analysis', icon: '📈', difficulty: 'intermediate', projects: 11 }
];

const DIFFICULTY_COLORS = {
  beginner: 'bg-green-500/20 text-green-400 border-green-500/30',
  intermediate: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  advanced: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  professional: 'bg-purple-500/20 text-purple-400 border-purple-500/30'
};

export default function Tracks() {
  const { t, i18n } = useTranslation();
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadTracks();
  }, []);

  const loadTracks = async () => {
    try {
      const res = await api.get('/api/tracks');
      setTracks(res.data.tracks || TRACKS_DATA);
    } catch (err) {
      setTracks(TRACKS_DATA);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading size="lg" />;
  if (error) return <div className="container"><div className="card text-center py-12"><p className="text-[var(--error)]">{error}</p></div></div>;

  return (
    <div className="container">
      <header className="mb-8">
        <h1 className="text-3xl font-bold mb-2">{t('tracks.title')}</h1>
        <p className="text-[var(--text-secondary)]">{t('tracks.subtitle')}</p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {tracks.map((track, idx) => (
          <article key={track.id} className="card card-interactive animate-slideUp" style={{ animationDelay: `${idx * 50}ms` }}>
            <div className="flex items-start gap-4">
              <div className="text-4xl">{track.icon}</div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold mb-2">{t(`tracks.tracks.${track.title}`) || track.title}</h3>
                <p className="text-[var(--text-secondary)] text-sm mb-3">{t(`tracks.tracks.${track.title}Desc`) || track.desc}</p>
                <div className="flex flex-wrap items-center gap-3">
                  <span className={`badge ${DIFFICULTY_COLORS[track.difficulty]}`}>
                    {t(`chapters.difficulty.${track.difficulty}`)}
                  </span>
                  <span className="text-sm text-[var(--text-muted)]">
                    {track.projects} {t('tracks.projects')}
                  </span>
                </div>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-[var(--border)]">
              <button className="btn btn-primary w-full">{t('tracks.startTrack')}</button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}