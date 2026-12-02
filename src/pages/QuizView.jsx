import React, { useEffect, useState } from "react";
import { t } from "../i18n.js";
import Confetti from "../components/Confetti.jsx";

export default function QuizView({ lessonId, api, lang, notify, onStats, count: initialCount }) {
  const [questions, setQuestions] = useState(null);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [startedAt, setStartedAt] = useState(null);
  const [pickCount, setPickCount] = useState(initialCount || null);
  const [hearts, setHearts] = useState(10);
  const [refillAt, setRefillAt] = useState(null);
  const [now, setNow] = useState(Date.now());

  const count = pickCount;

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    api.hearts().then((h) => { setHearts(h.hearts ?? 10); setRefillAt(h.refillAt || null); }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!count) return;
    api.hearts().then((h) => {
      setHearts(h.hearts ?? 10); setRefillAt(h.refillAt || null);
      if ((h.hearts ?? 10) <= 0) { setQuestions([]); return; }
      setLoading(true);
      api.quiz(lessonId, count)
        .then((d) => { setQuestions(d.quiz || []); setCurrent(0); setAnswers({}); setResult(null); setStartedAt(Date.now()); })
        .catch((e) => notify(e.message))
        .finally(() => setLoading(false));
    }).catch(() => {});
  }, [lessonId, count, lang]);

  const locked = hearts <= 0;
  const remainMs = refillAt ? new Date(refillAt).getTime() - now : 0;
  const remainH = Math.max(0, Math.floor(remainMs / 3600000));
  const remainM = Math.max(0, Math.floor((remainMs % 3600000) / 60000));
  const remainS = Math.max(0, Math.floor((remainMs % 60000) / 1000));

  if (!count) {
    const options = [2, 3, 5, 10, 15];
    return (
      <div className="quiz-start">
        <div className="quiz-start-card">
          <div className="quiz-start-emoji">🧠</div>
          <h1>{t(lang, "quizTitle")}</h1>
          <p className="muted">{t(lang, "quizChoose")}</p>
          <div className="length-grid">
            {options.map((n) => (
              <button key={n} className="length-card" onClick={() => setPickCount(n)}>
                <b>{n}</b><small>{t(lang, "qCount")}</small>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (loading || !questions) return <div className="loading-screen"><div className="spinner" /><p>...</p></div>;
  if (locked) {
    return (
      <div className="quiz-wrap">
        <div className="lock-box">
          <div style={{fontSize:"2.5rem"}}>❤️</div>
          <p>{lang === "ar" ? "نفدت القلوب! انتظر إعادة التعبئة" : "Out of hearts! Wait for refill"}</p>
          <b>{remainH}:{String(remainM).padStart(2,"0")}:{String(remainS).padStart(2,"0")}</b>
        </div>
      </div>
    );
  }
  if (!questions.length) return <div className="empty">No quiz</div>;

  if (result) {
    const pct = Math.round((result.score / result.total) * 100);
    const pass = result.passed;
    const wrong = result.review.filter((r) => !r.correct).length;
    return (
      <div className="quiz-wrap quiz-result">
        {pass && <Confetti />}
        <div className={`result-banner ${pass ? "pass" : "fail"}`}>
          <div className="result-emoji">{pass ? "🏆" : "💪"}</div>
          <h1>{result.score} / {result.total} <span className="muted">({pct}%)</span></h1>
          <p>{pass ? t(lang, "passed") : t(lang, "betterNext")}</p>
          {!pass && wrong > 0 && <div className="encourage-msg">{t(lang, "betterNext")}</div>}
        </div>

        {result.newAchievements?.length > 0 && (
          <div className="achievement-card" style={{marginBottom:"1.5rem"}}>
            <div className="ach-icon">🏅</div>
            <h3>{t(lang, "badgeUnlocked")} — {t(lang, "mathaber")}</h3>
            <p>{t(lang, "mathaberDesc")}</p>
          </div>
        )}

        <h2>{t(lang, "review")}</h2>
        <div className="review-list">
          {result.review.map((r, i) => (
            <div key={r.id} className={`review-item ${r.correct ? "correct" : "wrong"}`}>
              <div className="review-head">
                <span className="review-num">{i + 1}</span>
                <b>{r.prompt}</b>
                <span className="review-mark">{r.correct ? "✓ " + t(lang, "correct") : "✗ " + t(lang, "wrong")}</span>
              </div>
              <div className="review-options">
                {r.options.map((opt, idx) => {
                  let cls = "review-opt";
                  if (idx === r.answerIndex) cls += " opt-correct";
                  if (idx === r.selected && idx !== r.answerIndex) cls += " opt-wrong";
                  return <div key={idx} className={cls}>{opt}</div>;
                })}
              </div>
              <p className="review-explain">{r.explanation}</p>
            </div>
          ))}
        </div>

        <div className="quiz-actions">
          <a className="btn btn-ghost" href={`#/lesson/${lessonId}`}>{t(lang, "backToLesson")}</a>
          <button className="btn btn-primary" onClick={() => { setPickCount(null); setResult(null); }}>{t(lang, "retry")}</button>
        </div>
      </div>
    );
  }

  const q = questions[current];
  const selected = answers[q.id];
  const answeredCount = Object.keys(answers).length;
  const progressPct = (answeredCount / questions.length) * 100;

  const submit = async () => {
    setLoading(true);
    try {
      const durationSec = startedAt ? Math.max(1, Math.round((Date.now() - startedAt) / 1000)) : 0;
      const res = await api.submitQuiz(lessonId, answers, { durationSec, mode: count === 2 ? "quick" : "quiz" });
      setResult(res);
      if (res.hearts) { setHearts(res.hearts.hearts ?? 0); setRefillAt(res.hearts.refillAt || null); }
      onStats && onStats();
      if (res.passed) notify(t(lang, "passed"));
    } catch (e) { notify(e.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="quiz-wrap">
      <div className="quiz-progress-bar"><div className="quiz-progress-fill" style={{ width: `${progressPct}%` }} /></div>
      <div className="quiz-card">
        <div className="quiz-top">
          <span className="q-pill">{t(lang, "questionOf")} {current + 1} {t(lang, "of")} {questions.length}</span>
          <span>{answeredCount}/{questions.length}</span>
        </div>
        <h2>{q.prompt}</h2>
        <div className="options">
          {q.options.map((opt, idx) => (
            <button key={idx} className={`option ${selected === idx ? "selected" : ""}`} onClick={() => setAnswers((a) => ({ ...a, [q.id]: idx }))}>
              <span className="opt-letter">{String.fromCharCode(65 + idx)}</span>
              <span>{opt}</span>
            </button>
          ))}
        </div>
        <div className="quiz-nav">
          <button className="btn btn-ghost" disabled={current === 0} onClick={() => setCurrent((c) => c - 1)}>{t(lang, "prev")}</button>
          {current < questions.length - 1 ? (
            <button className="btn btn-primary" onClick={() => setCurrent((c) => c + 1)}>{t(lang, "next")}</button>
          ) : (
            <button className="btn btn-primary" disabled={answeredCount < questions.length || loading} onClick={submit}>{t(lang, "submit")}</button>
          )}
        </div>
      </div>
    </div>
  );
}
