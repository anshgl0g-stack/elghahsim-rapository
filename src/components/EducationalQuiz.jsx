// src/components/EducationalQuiz.jsx
// Copyright (c) 2026 elghashim. All rights reserved. See LICENSE.
// Duolingo-style quiz: instant feedback per question, sounds, retry-wrong, animations.
// No external dependencies. Works with existing session cookies (same-origin).
import React, { useCallback, useEffect, useRef, useState } from "react";
import Confetti from "./Confetti.jsx";
import { playCorrect, playIncorrect, playStreak, playComplete, isMuted, setMuted } from "../utils/sounds.js";

const STR = {
  ar: {
    loading: "جارٍ تحميل الأسئلة…",
    loadFail: "تعذّر تحميل الأسئلة.",
    retry: "إعادة المحاولة",
    submit: "تحقق",
    submitting: "جارٍ التحقق…",
    needAnswer: "اختر إجابة أولاً.",
    login: "سجّل الدخول لبدء الاختبار.",
    challenge: "ابدأ الاختبار من صفحة الدرس أولاً.",
    rate: "محاولات كثيرة. انتظر قليلاً ثم أعد المحاولة.",
    bad: "طلب غير صالح.",
    score: "النتيجة",
    passed: "ناجح 🎉",
    failed: "لم تجتز بعد — راجع الشروح بالأسفل.",
    hearts: "القلوب المتبقية",
    unlimited: "غير محدودة",
    locked: "القلوب مقفلة، تتجدد في",
    achievements: "إنجازات جديدة",
    why: "ليه دي الإجابة الصح؟",
    yourPick: "اختيارك",
    correctPick: "الإجابة الصحيحة",
    again: "إعادة المحاولة (ترتيب مختلف)",
    exit: "رجوع",
    reviewTitle: "المراجعة التعليمية",
    question: "السؤال",
    of: "من",
    correct: "إجابة صحيحة!",
    incorrect: "إجابة غير صحيحة",
    streak: "🔥 سلسلة",
    continue: "متابعة →",
    retryWrong: "🔄 راجع الأسئلة اللي غلطت فيها",
    resultExcellent: "🎉 أحسنت!",
    resultGood: "👍 كويس!",
    resultPoor: "📚 راجع الدرس",
    maxStreak: "أطول سلسلة",
    mute: "كتم الأصوات",
    unmute: "تشغيل الأصوات",
    ariaMute: "كتم الأصوات",
    ariaUnmute: "تشغيل الأصوات",
  },
  en: {
    loading: "Loading questions…",
    loadFail: "Could not load questions.",
    retry: "Retry",
    submit: "Check",
    submitting: "Checking…",
    needAnswer: "Select an answer first.",
    login: "Sign in to start the quiz.",
    challenge: "Start the quiz from the lesson page first.",
    rate: "Too many attempts. Wait a moment and retry.",
    bad: "Invalid request.",
    score: "Score",
    passed: "Passed 🎉",
    failed: "Not passed yet — read the explanations below.",
    hearts: "Hearts left",
    unlimited: "Unlimited",
    locked: "Hearts locked, refill at",
    achievements: "New achievements",
    why: "Why this is the correct answer",
    yourPick: "Your pick",
    correctPick: "Correct answer",
    again: "Try again (reshuffled)",
    exit: "Back",
    reviewTitle: "Learning review",
    question: "Question",
    of: "of",
    correct: "Correct!",
    incorrect: "Incorrect",
    streak: "🔥 Streak",
    continue: "Continue →",
    retryWrong: "🔄 Review wrong answers",
    resultExcellent: "🎉 Excellent!",
    resultGood: "👍 Good!",
    resultPoor: "📚 Review lesson",
    maxStreak: "Best streak",
    mute: "Mute sounds",
    unmute: "Unmute sounds",
    ariaMute: "Mute sounds",
    ariaUnmute: "Unmute sounds",
  },
};

const CSS = `
.eqz{max-width:860px;margin:0 auto;padding:16px;color:inherit;font:inherit}
.eqz-progress{display:flex;align-items:center;gap:12px;margin-bottom:16px}
.eqz-progress-bar{flex:1;height:8px;background:var(--border);border-radius:4px;overflow:hidden;transition:width .4s ease}
.eqz-progress-fill{height:100%;background:var(--accent);border-radius:4px;width:0%;transition:width .4s ease}
.eqz-progress-text{font-size:.85rem;color:var(--text-secondary);font-weight:600;white-space:nowrap}
.eqz-question-card{background:var(--bg-card);border:1px solid var(--border);border-radius:16px;padding:24px;margin-bottom:16px;box-shadow:0 4px 12px rgba(0,0,0,0.3);animation:slideUp 0.4s ease}
.eqz-question-title{font-size:1.15rem;font-weight:600;line-height:1.6;color:var(--text-primary);margin-bottom:20px}
.eqz-options{display:flex;flex-direction:column;gap:10px}
.eqz-opt-btn{display:flex;align-items:center;gap:12px;padding:14px 18px;border:2px solid var(--border);border-radius:12px;background:var(--bg-secondary);color:var(--text-primary);font-size:1rem;line-height:1.5;cursor:pointer;transition:all .2s ease;text-align:inherit;width:100%}
.eqz-opt-btn:hover:not(:disabled){border-color:var(--accent);background:var(--bg-hover)}
.eqz-opt-btn:disabled{cursor:not-allowed;opacity:.6}
.eqz-opt-btn.selected{border-color:var(--accent);background:var(--accent-light)}
.eqz-opt-btn.correct{border-color:var(--success);background:rgba(0,200,83,0.15);animation:pulse 0.5s ease}
.eqz-opt-btn.wrong{border-color:var(--error);background:rgba(255,68,68,0.15);animation:shake 0.4s ease}
.eqz-opt-letter{width:32px;height:32px;flex-shrink:0;border-radius:8px;display:grid;place-items:center;font-weight:800;font-size:.85rem;background:var(--bg-card);color:var(--text-muted);transition:all .2s}
.eqz-opt-btn.selected .eqz-opt-letter{background:var(--accent);color:#fff}
.eqz-opt-btn.correct .eqz-opt-letter{background:var(--success);color:#fff}
.eqz-opt-btn.wrong .eqz-opt-letter{background:var(--error);color:#fff}
.eqz-check-btn{width:100%;padding:14px 24px;border-radius:12px;font-size:1.05rem;font-weight:700;cursor:pointer;transition:all .2s;background:var(--accent);color:#fff;border:none}
.eqz-check-btn:hover:not(:disabled){background:var(--accent-hover)}
.eqz-check-btn:disabled{opacity:.5;cursor:not-allowed}
.eqz-feedback-banner{position:fixed;bottom:0;left:0;right:0;padding:16px 24px;z-index:1000;animation:slideUp 0.3s ease;display:flex;align-items:center;gap:12px;font-size:1rem;font-weight:600}
.eqz-feedback-banner.correct{background:rgba(0,200,83,0.15);border-top:3px solid var(--success);color:var(--success)}
.eqz-feedback-banner.incorrect{background:rgba(255,68,68,0.15);border-top:3px solid var(--error);color:var(--error)}
.eqz-feedback-banner .streak{color:var(--warning);font-weight:800}
.eqz-continue-btn{margin-right:auto;padding:8px 16px;border-radius:8px;background:var(--accent);color:#fff;border:none;font-weight:700;cursor:pointer}
.eqz-continue-btn:hover{background:var(--accent-hover)}
.eqz-retry-screen{text-align:center;padding:32px}
.eqz-retry-title{font-size:1.5rem;font-weight:800;color:var(--text-primary);margin-bottom:8px}
.eqz-retry-subtitle{color:var(--text-secondary);margin-bottom:24px}
.eqz-retry-btn{padding:14px 32px;border-radius:12px;background:var(--accent);color:#fff;font-size:1.05rem;font-weight:700;border:none;cursor:pointer}
.eqz-retry-btn:hover{background:var(--accent-hover)}
.eqz-result-screen{animation:fadeIn 0.6s ease;text-align:center;padding:32px}
.eqz-result-title{font-size:2rem;font-weight:800;margin-bottom:16px}
.eqz-result-score{font-size:3rem;font-weight:800;color:var(--accent);margin:16px 0}
.eqz-result-streak{font-size:1.1rem;color:var(--warning);font-weight:700;margin-bottom:24px}
.eqz-result-buttons{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}
.eqz-result-btn.primary{background:var(--accent);color:#fff}
.eqz-result-btn.secondary{background:var(--bg-secondary);color:var(--text-primary);border:1px solid var(--border)}
.eqz-result-btn:hover:not(:disabled){opacity:.9}
.eqz-mute-btn{width:36px;height:36px;border-radius:50%;background:var(--bg-secondary);border:1px solid var(--border);display:grid;place-items:center;cursor:pointer;font-size:1.1rem;transition:all .2s}
.eqz-mute-btn:hover{background:var(--bg-hover);border-color:var(--accent)}
.eqz-mute-btn.muted{opacity:.5}

/* Animations */
@keyframes pulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.02)} }
@keyframes shake { 0%,100%{transform:translateX(0)} 25%{transform:translateX(-8px)} 75%{transform:translateX(8px)} }
@keyframes slideUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
@keyframes fadeIn { from{opacity:0} to{opacity:1} }
@keyframes spin { to { transform: rotate(360deg); } }
.eqz-question-enter { animation: slideUp 0.4s ease; }
.eqz-feedback-correct { animation: pulse 0.5s ease; }
.eqz-feedback-wrong { animation: shake 0.4s ease; }
.eqz-result-screen { animation: fadeIn 0.6s ease; }
.eqz-banner { animation: slideUp 0.3s ease; }
.spinner { width:40px; height:40px; border-radius:50%; border:2px solid var(--border); border-top-color:var(--accent); animation:spin 1s linear infinite; margin:40px auto; }
`;

async function readJson(res) {
  let body = null;
  try { body = await res.json(); } catch { body = null; }
  return body;
}

function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function EducationalQuiz({ lessonId, lang = "ar", onExit, count }) {
  const t = STR[lang] || STR.ar;
  const dir = lang === "ar" ? "rtl" : "ltr";
  
  const [phase, setPhase] = useState("loading");
  const [quiz, setQuiz] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [wrongQuestions, setWrongQuestions] = useState([]);
  const [isAnswering, setIsAnswering] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [errMsg, setErrMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [score, setScore] = useState(0);
  const abortRef = useRef(null);
  const topRef = useRef(null);
  const feedbackTimeoutRef = useRef(null);

  const currentQuestion = quiz[currentIndex];
  const progress = quiz.length > 0 ? ((currentIndex) / quiz.length) * 100 : 0;

  const load = useCallback(async () => {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setPhase("loading"); setErrMsg(""); setCurrentIndex(0); setWrongQuestions([]); setStreak(0); setMaxStreak(0); setScore(0);
    try {
      const countParam = count ? `&count=${count}` : "";
      const res = await fetch(`/api/lessons/${encodeURIComponent(lessonId)}/quiz?lang=${lang}${countParam}`, {
        credentials: "same-origin", signal: ctrl.signal,
      });
      const body = await readJson(res);
      if (res.status === 401) { setErrMsg(t.login); setPhase("error"); return; }
      if (!res.ok || !body || !Array.isArray(body.quiz)) { setErrMsg(t.loadFail); setPhase("error"); return; }
      const clean = body.quiz.filter(q => q && typeof q.id === "string" && typeof q.prompt === "string" && Array.isArray(q.options));
      if (!clean.length) { setErrMsg(t.loadFail); setPhase("error"); return; }
      setQuiz(shuffleArray(clean));
      setPhase("playing");
    } catch (e) {
      if (e?.name === "AbortError") return;
      setErrMsg(t.loadFail); setPhase("error");
    }
  }, [lessonId, lang, t, count]);

  useEffect(() => { load(); return () => abortRef.current?.abort(); }, [load]);
  useEffect(() => { topRef.current?.scrollIntoView({ block: "start" }); }, [phase, currentIndex]);

  const submitAnswer = useCallback(async (selectedIdx) => {
    if (isAnswering || !currentQuestion) return;
    setIsAnswering(true); setErrMsg("");
    
    try {
      const res = await fetch(`/api/quiz/${encodeURIComponent(lessonId)}/submit?lang=${lang}`, {
        method: "POST", credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: { [currentQuestion.id]: selectedIdx } }),
      });
      const body = await readJson(res);
      
      if (res.status === 401) { setErrMsg(t.login); setPhase("error"); setIsAnswering(false); return; }
      if (res.status === 409) { setErrMsg(t.challenge); setPhase("error"); setIsAnswering(false); return; }
      if (res.status === 429) { setErrMsg(t.rate); setPhase("error"); setIsAnswering(false); return; }
      if (res.status === 400) { setErrMsg(t.bad); setPhase("error"); setIsAnswering(false); return; }
      if (!res.ok || !body || !Array.isArray(body.review)) { setErrMsg(t.loadFail); setPhase("error"); setIsAnswering(false); return; }

      const review = body.review[0];
      const isCorrect = review.correct;
      
      if (isCorrect) {
        playCorrect();
        const newStreak = streak + 1;
        setStreak(newStreak);
        setMaxStreak(Math.max(maxStreak, newStreak));
        setScore(s => s + 1);
        setFeedback({ type: 'correct', streak: newStreak });
        feedbackTimeoutRef.current = setTimeout(() => {
          nextQuestion();
        }, 1200);
      } else {
        playIncorrect();
        setStreak(0);
        setWrongQuestions(prev => [...prev, { ...currentQuestion, explanation: review.explanation, answerIndex: review.answerIndex, selected: review.selected }]);
        setFeedback({ type: 'incorrect', explanation: review.explanation, correctIndex: review.answerIndex, selected: review.selected });
      }
    } catch {
      setErrMsg(t.loadFail); setPhase("error");
    } finally {
      setIsAnswering(false);
    }
  }, [lessonId, lang, currentQuestion, streak, maxStreak]);

  const nextQuestion = () => {
    if (feedbackTimeoutRef.current) clearTimeout(feedbackTimeoutRef.current);
    setFeedback(null);
    if (currentIndex + 1 < quiz.length) {
      setCurrentIndex(i => i + 1);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = () => {
    if (wrongQuestions.length > 0) {
      setQuiz(shuffleArray(wrongQuestions));
      setWrongQuestions([]);
      setCurrentIndex(0);
      setPhase("retry");
    } else {
      setPhase("result");
      playComplete();
    }
  };

  const continueAfterWrong = () => {
    if (feedbackTimeoutRef.current) clearTimeout(feedbackTimeoutRef.current);
    setFeedback(null);
    nextQuestion();
  };

  const handleRetry = () => {
    setQuiz(shuffleArray(quiz));
    setCurrentIndex(0);
    setWrongQuestions([]);
    setStreak(0);
    setMaxStreak(0);
    setScore(0);
    setPhase("playing");
  };

  const handleLoadNewQuiz = () => {
    load();
  };

  if (phase === "loading") return <div className="eqz" dir={dir}><style>{CSS}</style><p className="eqz-muted">{t.loading}</p></div>;
  if (phase === "error") return (
    <div className="eqz" dir={dir}><style>{CSS}</style>
    <div className="eqz-err" role="alert"><p>{errMsg}</p>
    <div className="eqz-bar"><button type="button" className="eqz-btn" onClick={load}>{t.retry}</button>
    {onExit && <button type="button" className="eqz-btn" onClick={onExit}>{t.exit}</button>}</div></div></div>
  );

  const renderQuestion = () => {
    if (!currentQuestion) return null;
    const q = currentQuestion;
    return (
      <div className="eqz">
        <style>{CSS}</style>
        <div className="eqz-progress" role="progressbar" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100} aria-label={t.question}>
          <div className="eqz-progress-bar"><div className="eqz-progress-fill" style={{ width: `${progress}%` }} /></div>
          <span className="eqz-progress-text">{t.question} {currentIndex + 1} {t.of} {quiz.length}</span>
        </div>
        <div className="eqz-question-card eqz-question-enter">
          <h3 className="eqz-question-title">{q.prompt}</h3>
          <div className="eqz-options">
            {q.options.map((opt, oi) => (
              <button
                key={oi}
                className={`eqz-opt-btn${feedback ? (oi === q.answerIndex ? ' correct' : (oi === feedback?.selected ? ' wrong' : '')) : ''}`}
                onClick={() => !isAnswering && !feedback && submitAnswer(oi)}
                disabled={isAnswering || !!feedback}
                aria-pressed={feedback?.selected === oi}
              >
                <span className="eqz-opt-letter">{String.fromCharCode(65 + oi)}</span>
                <span>{opt}</span>
              </button>
            ))}
          </div>
        </div>
        {feedback && (
          <div className={`eqz-feedback-banner ${feedback.type}`} role="alert" aria-live="polite">
            {feedback.type === 'correct' ? (
              <>
                <span>✅</span>
                <strong>{t.correct}</strong>
                {feedback.streak >= 3 && <span className="streak">{t.streak} {feedback.streak}!</span>}
              </>
            ) : (
              <>
                <span>❌</span>
                <strong>{t.incorrect}</strong>
                <div style={{marginTop: '8px', textAlign: 'inherit', color: 'var(--text-secondary)'}}>
                  {t.correctPick}: {q.options[feedback.correctIndex]}
                  {feedback.selected !== undefined && <span style={{marginRight: '16px', color: 'var(--error)'}}>{t.yourPick}: {q.options[feedback.selected]}</span>}
                  <div style={{marginTop: '8px', fontSize: '.9rem', color: 'var(--text-muted)'}}>{feedback.explanation}</div>
                </div>
                <button className="eqz-continue-btn" onClick={continueAfterWrong}>{t.continue}</button>
              </>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderRetry = () => (
    <div className="eqz" dir={dir}><style>{CSS}</style>
      <div className="eqz-retry-screen">
        <h2 className="eqz-retry-title">{t.retryWrong} ({wrongQuestions.length})</h2>
        <p className="eqz-retry-subtitle">{t.reviewTitle}</p>
        <button className="eqz-retry-btn" onClick={() => { setQuiz(shuffleArray(wrongQuestions)); setWrongQuestions([]); setCurrentIndex(0); setPhase("playing"); }}>
          {t.again}
        </button>
        {onExit && <button className="eqz-btn" style={{marginTop: '12px'}} onClick={onExit}>{t.exit}</button>}
      </div>
    </div>
  );

  const renderResult = () => {
    const pct = quiz.length > 0 ? Math.round((score / quiz.length) * 100) : 0;
    let title, emoji;
    if (pct >= 80) { title = t.resultExcellent; emoji = "🎉"; }
    else if (pct >= 40) { title = t.resultGood; emoji = "👍"; }
    else { title = t.resultPoor; emoji = "📚"; }
    return (
      <div className="eqz" dir={dir}><style>{CSS}</style>
        <div className="eqz-result-screen">
          <Confetti />
          <h1 className="eqz-result-title">{emoji} {title}</h1>
          <div className="eqz-result-score">{score} / {quiz.length}</div>
          <div className="eqz-result-streak">{t.maxStreak}: {maxStreak} 🔥</div>
          <div className="eqz-result-buttons">
            <button className="eqz-result-btn primary" onClick={handleLoadNewQuiz}>{t.again}</button>
            <button className="eqz-result-btn secondary" onClick={onExit}>{t.exit}</button>
          </div>
        </div>
      </div>
    );
  };

  if (phase === "playing") return renderQuestion();
  if (phase === "retry") return renderRetry();
  if (phase === "result") return renderResult();
  return null;
}