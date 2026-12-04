import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../api';

const HeartsContext = createContext(null);

const MAX_HEARTS = 10;
const REFILL_HOURS = 4;

export function HeartsProvider({ children }) {
  const [hearts, setHearts] = useState(MAX_HEARTS);
  const [streak, setStreak] = useState(0);
  const [lastStudyDate, setLastStudyDate] = useState(null);
  const [refillAt, setRefillAt] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHearts();
  }, []);

  const loadHearts = async () => {
    try {
      const res = await api.get('/api/user/hearts');
      setHearts(res.data.hearts ?? MAX_HEARTS);
      setStreak(res.data.streak_count ?? 0);
      setLastStudyDate(res.data.last_study_date ?? null);
      if (res.data.hearts_refill_at) {
        setRefillAt(new Date(res.data.hearts_refill_at));
      }
    } catch {
      setHearts(MAX_HEARTS);
    } finally {
      setLoading(false);
    }
  };

  const consumeHeart = useCallback(async () => {
    if (hearts <= 0) return false;
    const newHearts = hearts - 1;
    setHearts(newHearts);
    if (newHearts === 0) {
      const refillTime = new Date(Date.now() + REFILL_HOURS * 60 * 60 * 1000);
      setRefillAt(refillTime);
    }
    try {
      await api.post('/api/user/hearts/consume');
    } catch {
      setHearts(hearts);
      return false;
    }
    return true;
  }, [hearts]);

  const refillHearts = useCallback(async () => {
    if (hearts >= MAX_HEARTS) return;
    setHearts(MAX_HEARTS);
    setRefillAt(null);
    try {
      await api.post('/api/user/hearts/refill');
    } catch {
      loadHearts();
    }
  }, [hearts]);

  const recordLessonComplete = useCallback(async () => {
    try {
      const res = await api.post('/api/user/lesson-complete');
      setStreak(res.data.streak_count);
      setLastStudyDate(res.data.last_study_date);
    } catch {
      // silent
    }
  }, []);

  const getRefillCountdown = useCallback(() => {
    if (!refillAt || hearts >= MAX_HEARTS) return null;
    const diff = refillAt.getTime() - Date.now();
    if (diff <= 0) return '00:00:00';
    const h = String(Math.floor(diff / 36e5)).padStart(2, '0');
    const m = String(Math.floor((diff % 36e5) / 6e4)).padStart(2, '0');
    const s = String(Math.floor((diff % 6e4) / 1e3)).padStart(2, '0');
    return `${h}:${m}:${s}`;
  }, [refillAt, hearts]);

  const value = {
    hearts,
    streak,
    lastStudyDate,
    loading,
    consumeHeart,
    refillHearts,
    recordLessonComplete,
    getRefillCountdown,
    maxHearts: MAX_HEARTS,
    hasHearts: hearts > 0
  };

  return (
    <HeartsContext.Provider value={value}>
      {children}
    </HeartsContext.Provider>
  );
}

export function useHearts() {
  const context = useContext(HeartsContext);
  if (!context) throw new Error('useHearts must be used within HeartsProvider');
  return context;
}