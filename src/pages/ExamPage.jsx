import React, { useEffect, useState } from "react";
import { t } from "../i18n.js";
import Confetti from "../components/Confetti.jsx";

export default function ExamPage({ api, lang, notify, onStats }) {
  const [questions, setQuestions] = useState(null);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [startedAt, setStartedAt] = useState(null);
  const [pickCount, setPickCount] = useState(null);

  useEffect(() => {
    if (!pickCount) return;
    setLoading(true);
    api.exam(pickCount)
      .then((d) => { setQuestions(d.exam || []); setCurrent(0); setAnswers({}); setResult(null); setStartedAt(Date.now()); })
      .catch((e) => notify(e.message))
      .finally(() => setLoading(false));
  }, [pickCount, lang]);

  if (!pickCount) {
    const options = [5, 10, 15, 20];
    return (
      <div className="exam-intro">
        <div className="exam-hero">
          <div className="exam-trophy">🏆</div>
          <h1>{t(lang, "examTitle")}</h1>
          <p className="exam-sub">{t(lang, "examSub")}</p>
          <div className="exam-badges">
            <span className="exam-badge">⚡ {t(lang, "examBadge2")}</span>
            <span className="exam-badge">📚 {t(lang, "examBadge1")}</span>
            <span className="exam-badge">🎯 {t(lang, "examBadge3")}</span>
          </div>
        </div>
        <div className="exam-lengths">
          <h3>{t(lang, "examChoose")}</h3>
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
  if (!questions.length) return <div className="empty">No exam questions</div>;

  if (result) {
    const pct = Math.round((result.score / result.total) * 100);
    const pass = result.passed;
    const m = result.metrics || {};
    return (
      <div className="quiz-wrap quiz-result">
        {pass && <Confetti />}
        <div className={`result-banner ${pass ? "pass" : "fail"}`}>
          <div className="result-emoji">{pass ? "🏆" : "🔥"}</div>
          <h1>{result.score} / {result.total} <span className="muted">({pct}%)</span></h1>
          <p>{pass ? t(lang, "passed") : t(lang, "betterNext")}</p>
          {!pass && <div className="encourage-msg">{t(lang, "betterNext")}</div>}
        </div>

        <div className="exam-metrics">
          <div className="metric-card cyan"><div className="m-icon">⏱️</div><b>{m.durationSec || 0}{t(lang, "sec")}</b><span>{t(lang, "metricTime")}</span></div>
          <div className="metric-card green"><div className="m-icon">⚡</div><b>{m.speedPerMin || 0}</b><span>{t(lang, "metricSpeed")} ({t(lang, "perMin")})</span></div>
          <div className="metric-card amber"><div className="m-icon">🎯</div><b>{m.accuracy || 0}%</b><span>{t(lang, "metricAccuracy")}</span></div>
          <div className="metric-card pink"><div className="m-icon">🏁</div><b>{m.competitiveness || 0}%</b><span>{t(lang, "metricCompete")}</span></div>
          <div className="metric-card"><div className="m-icon">💪</div><b>{t(lang, m.determination || "rising")}</b><span>{t(lang, "metricDetermination")}</span></div>
        </div>

        <h2>{t(lang, "review")}</h2>
        <div className="review-list">
          {result.review.map((r, i) => {
            const isWrong = !r.correct;
            const [showExplain, setShowExplain] = React.useState(isWrong);
            const explainTitle = lang === "ar" ? "ليه دي الإجابة الصح؟" : "Why is this the correct answer?";
            return (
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
                <details className="review-explain-wrapper" open={isWrong}>
                  <summary className="review-explain-summary" onClick={e => { e.preventDefault(); setShowExplain(!showExplain); }}>
                    <span>{explainTitle}</span>
                    <span className="expand-icon">{showExplain ? "▼" : "▶"}</span>
                  </summary>
                  <p className="review-explain">{r.explanation}</p>
                </details>
              </div>
            );
          })}
        </div>
        <div className="quiz-actions">
          <a className="btn btn-ghost" href="#/">{t(lang, "navDash")}</a>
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
      const res = await api.submitExam(answers, { durationSec });
      setResult(res);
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
          <span className="q-pill">🏆 {t(lang, "questionOf")} {current + 1} {t(lang, "of")} {questions.length}</span>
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
