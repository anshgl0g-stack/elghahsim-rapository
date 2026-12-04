import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { api } from '../api';
import Loading from '../components/Loading';

const EXAM_DURATION = 30 * 60; // 30 minutes

export default function Exam() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(EXAM_DURATION);
  const [score, setScore] = useState(0);
  const [rank, setRank] = useState(null);
  const [badge, setBadge] = useState(false);

  useEffect(() => {
    if (started && !finished) {
      const timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            handleSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [started, finished]);

  const loadExam = async () => {
    try {
      const res = await api.get('/api/exam');
      setQuestions(res.data.questions || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExam();
  }, []);

  const handleAnswer = (questionId, optionId) => {
    setAnswers(prev => ({ ...prev, [questionId]: optionId }));
  };

  const handleSubmit = async () => {
    if (finished) return;
    setFinished(true);
    let correct = 0;
    questions.forEach(q => {
      if (answers[q.id] === q.correct_answer) correct++;
    });
    setScore(correct);
    try {
      const res = await api.post('/api/exam/submit', { answers, score: correct, timeUsed: EXAM_DURATION - timeLeft });
      setRank(res.data.rank);
      setBadge(res.data.badge);
    } catch (err) {
      console.error('Failed to submit exam:', err);
    }
  };

  const formatTime = (seconds) => {
    const m = String(Math.floor(seconds / 60)).padStart(2, '0');
    const s = String(seconds % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  if (loading) return <Loading size="lg" />;
  if (error) return <div className="container"><div className="card text-center py-12"><p className="text-[var(--error)]">{error}</p></div></div>;

  if (!started) {
    return (
      <div className="container max-w-2xl">
        <div className="card text-center py-12">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-[var(--accent-muted)] flex items-center justify-center">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-[var(--accent)]" aria-hidden="true">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12 6 12 12 16 14"/>
            </svg>
          </div>
          <h1 className="text-3xl font-bold mb-4">{t('exam.title')}</h1>
          <p className="text-[var(--text-secondary)] mb-8 max-w-md mx-auto">{t('exam.subtitle')}</p>
          <div className="grid sm:grid-cols-3 gap-4 mb-8 text-center">
            <div className="p-4 rounded-lg bg-[var(--bg-tertiary)]">
              <div className="text-2xl font-bold text-[var(--accent)]">{questions.length || '?'}</div>
              <div className="text-sm text-[var(--text-secondary)]">{t('exam.questions')}</div>
            </div>
            <div className="p-4 rounded-lg bg-[var(--bg-tertiary)]">
              <div className="text-2xl font-bold text-[var(--warning)]">{formatTime(EXAM_DURATION)}</div>
              <div className="text-sm text-[var(--text-secondary)]">{t('exam.duration')}</div>
            </div>
            <div className="p-4 rounded-lg bg-[var(--bg-tertiary)]">
              <div className="text-2xl font-bold text-[var(--success)]">{t('exam.badge')}</div>
              <div className="text-sm text-[var(--text-secondary)]">{t('exam.badgeDesc')}</div>
            </div>
          </div>
          <button onClick={() => setStarted(true)} className="btn btn-primary text-lg px-8 py-3 w-full">
            {t('exam.start')}
          </button>
        </div>
      </div>
    );
  }

  if (finished) {
    const percentage = Math.round((score / questions.length) * 100);
    const passed = percentage >= 70;
    return (
      <div className="container max-w-2xl">
        <div className="card text-center py-8">
          <div className={`text-6xl font-bold mb-4 ${passed ? 'text-[var(--success)]' : 'text-[var(--error)]'}`}>
            {score} / {questions.length}
          </div>
          <h2 className="text-2xl font-bold mb-2">{passed ? t('exam.passed') : t('exam.failed')}</h2>
          <p className="text-[var(--text-secondary)] mb-2">{t('exam.percentile')}: {percentage}%</p>
          {rank && <p className="text-[var(--text-secondary)] mb-6">{t('exam.rank')}: #{rank}</p>}
          {badge && (
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--warning-muted)] text-[var(--warning)] font-semibold mb-6 animate-fadeIn">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
              </svg>
              {t('exam.badge')} - {t('exam.badgeDesc')}
            </div>
          )}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button onClick={() => { setStarted(false); setFinished(false); setAnswers({}); setTimeLeft(EXAM_DURATION); setScore(0); }} className="btn btn-secondary">{t('exam.retry')}</button>
            <Link to="/chapters" className="btn btn-primary">{t('common.continue')}</Link>
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = questions.find((_, i) => i === Object.keys(answers).length) || questions[Object.keys(answers).length] || questions[0];
  const qIndex = questions.findIndex(q => q.id === currentQuestion?.id);
  const progress = ((qIndex + 1) / questions.length) * 100;

  return (
    <div className="container max-w-3xl">
      <header className="mb-6 sticky top-16 z-10 bg-[var(--bg-primary)] py-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-[var(--text-secondary)]">{t('exam.timeUp')}</span>
          <div className={`text-xl font-mono font-bold ${timeLeft < 60 ? 'text-[var(--error)] animate-pulse' : 'text-[var(--accent)]'}`}>
            {formatTime(timeLeft)}
          </div>
        </div>
        <div className="h-2 bg-[var(--bg-tertiary)] rounded-full overflow-hidden">
          <div className="h-full bg-[var(--accent)] transition-all duration-1000" style={{ width: `${progress}%` }}></div>
        </div>
        <p className="text-sm text-[var(--text-secondary)] mt-1">Question {qIndex + 1} of {questions.length}</p>
      </header>

      <div className="card animate-slideUp">
        <h2 className="text-xl font-semibold mb-6">{currentQuestion?.text[i18n.language] || currentQuestion?.text.ar || currentQuestion?.text.en}</h2>
        <div className="space-y-3" role="radiogroup" aria-label={t('exam.question')}>
          {currentQuestion?.options?.map((opt, idx) => (
            <label key={opt.id} className={`flex items-center gap-4 p-4 rounded-lg border-2 transition ${answers[currentQuestion.id] === opt.id ? 'border-[var(--accent)] bg-[var(--accent-muted)]' : 'border-[var(--border)] hover:border-[var(--accent)] hover:bg-[var(--accent-muted)]'}`}>
              <input type="radio" name={`q-${currentQuestion.id}`} value={opt.id} checked={answers[currentQuestion.id] === opt.id} onChange={() => handleAnswer(currentQuestion.id, opt.id)} className="w-5 h-5 accent-[var(--accent)]" aria-label={`Option ${idx + 1}`} />
              <span>{opt.text[i18n.language] || opt.text.ar || opt.text.en}</span>
            </label>
          ))}
        </div>
        <div className="mt-6 flex justify-between">
          <button onClick={() => { /* prev logic */ }} disabled={qIndex === 0} className="btn btn-secondary">{t('common.previous')}</button>
          <button onClick={qIndex === questions.length - 1 ? handleSubmit : () => {}} className="btn btn-primary">
            {qIndex === questions.length - 1 ? t('exam.submit') : t('common.next')}
          </button>
        </div>
      </div>
    </div>
  );
}