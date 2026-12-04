import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '../api';
import Loading from '../components/Loading';

export default function Review() {
  const { t } = useTranslation();
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentCard, setCurrentCard] = useState(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [stats, setStats] = useState({ due: 0, learning: 0, review: 0 });

  useEffect(() => {
    loadCards();
  }, []);

  const loadCards = async () => {
    try {
      const res = await api.get('/api/review');
      setCards(res.data.cards || []);
      setStats(res.data.stats || { due: 0, learning: 0, review: 0 });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getNextCard = () => {
    const due = cards.filter(c => c.due && new Date(c.due) <= new Date());
    if (due.length) return due[0];
    const learning = cards.filter(c => c.state === 'learning');
    if (learning.length) return learning[0];
    return cards[0] || null;
  };

  const startSession = () => {
    const card = getNextCard();
    if (card) {
      setCurrentCard(card);
      setShowAnswer(false);
    }
  };

  const rateCard = async (rating) => {
    if (!currentCard) return;
    try {
      await api.post(`/api/review/${currentCard.id}/rate`, { rating });
      setShowAnswer(false);
      setCurrentCard(null);
      loadCards();
    } catch (err) {
      console.error('Failed to rate card:', err);
    }
  };

  if (loading) return <Loading size="lg" />;
  if (error) return <div className="container"><div className="card text-center py-12"><p className="text-[var(--error)]">{error}</p></div></div>;

  return (
    <div className="container max-w-3xl">
      <header className="mb-6">
        <h1 className="text-3xl font-bold mb-2">{t('review.title')}</h1>
        <p className="text-[var(--text-secondary)]">{t('review.subtitle')}</p>
      </header>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="card text-center">
          <div className="text-3xl font-bold text-[var(--error)]">{stats.due}</div>
          <div className="text-sm text-[var(--text-secondary)]">{t('review.dueCards')}</div>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-bold text-[var(--warning)]">{stats.learning}</div>
          <div className="text-sm text-[var(--text-secondary)]">{t('review.learning')}</div>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-bold text-[var(--accent)]">{stats.review}</div>
          <div className="text-sm text-[var(--text-secondary)]">{t('review.review')}</div>
        </div>
      </div>

      {currentCard ? (
        <div className="card animate-fadeIn">
          {!showAnswer ? (
            <div className="text-center py-8">
              <span className="badge badge-primary mb-4">{currentCard.type}</span>
              <h2 className="text-2xl font-semibold mb-4">{currentCard.question}</h2>
              <button onClick={() => setShowAnswer(true)} className="btn btn-primary text-lg px-8 py-3">
                {t('review.showAnswer')}
              </button>
            </div>
          ) : (
            <div className="py-8">
              <div className="mb-4 p-4 rounded-lg bg-[var(--bg-tertiary)]">
                <p className="font-semibold mb-2">{t('review.question')}</p>
                <p>{currentCard.question}</p>
              </div>
              <div className="mb-6 p-4 rounded-lg bg-[var(--accent-muted)] border border-[var(--accent)]">
                <p className="font-semibold mb-2">{t('review.answer')}</p>
                <p>{currentCard.answer}</p>
              </div>
              <div className="flex gap-3">
                <button onClick={() => rateCard('again')} className="btn btn-danger flex-1">{t('review.again')}</button>
                <button onClick={() => rateCard('hard')} className="btn btn-warning flex-1">{t('review.hard')}</button>
                <button onClick={() => rateCard('good')} className="btn btn-primary flex-1">{t('review.good')}</button>
                <button onClick={() => rateCard('easy')} className="btn btn-success flex-1">{t('review.easy')}</button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="card text-center py-12">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="mx-auto mb-4 text-[var(--text-muted)]" aria-hidden="true">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
            <path d="M12 8v4l3 3"/>
          </svg>
          <h2 className="text-xl font-semibold mb-2">{cards.length === 0 ? 'No cards available' : 'Ready to review?'}</h2>
          <p className="text-[var(--text-secondary)] mb-6">{cards.length === 0 ? 'Complete lessons to unlock review cards' : `${stats.due} ${t('review.dueCards')} · ${stats.learning} ${t('review.learning')}`}</p>
          <button onClick={startSession} className="btn btn-primary" disabled={cards.length === 0}>
            {t('review.startReview')}
          </button>
        </div>
      )}
    </div>
  );
}