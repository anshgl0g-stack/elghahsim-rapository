import React, { useEffect, useState } from "react";
import { t } from "../i18n.js";

const LENGTHS = [3, 5, 10, 15];

export default function QuizView({ id, api, notify, onUpdate, lang }) {
  const [stage, setStage] = useState("start"); // start | quiz | result
  const [available, setAvailable] = useState(0);
  const [length, setLength] = useState(null);
  const [quiz, setQuiz] = useState([]);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    api.quiz(id, 1).then((d) => setAvailable(d.available)).catch(() => {});
    setStage("start");
    setLength(null);
    setQuiz([]);
    setAnswers({});
    setResult(null);
    setCurrent(0);
  }, [id, lang]);

  const begin = async (count) => {
    setLength(count);
    setLoading(true);
    setError(null);
    try {
      const d = await api.quiz(id, count);
      setQuiz(d.quiz);
      setAnswers({});
      setCurrent(0);
      setStage("quiz");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const select = (qid, idx) => setAnswers((a) => ({ ...a, [qid]: idx }));

  const submit = async () => {
    try {
      const r = await api.submitQuiz(id, answers);
      setResult(r);
      setStage("result");
      notify(t(lang, r.passed ? "wellDone" : "tryAgain"));
      onUpdate();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      notify(e.message);
    }
  };

  // ---------- start screen ----------
  if (stage === "start") {
    return (
      <div className="quiz-start">
        <a href={`#/lesson/${id}`} className="back-link">{t(lang, "backLesson")}</a>
        <div className="quiz-start-card">
          <div className="quiz-start-emoji">📝</div>
          <h1>{t(lang, "pickLength")}</h1>
          <p className="muted">
            {lang === "ar"
              ? `متاح ${available} سؤالاً في هذا الدرس.`
              : `${available} questions available for this lesson.`}
          </p>
          <div className="length-grid">
            {LENGTHS.map((n) => (
              <button
                key={n}
                className="length-card"
                onClick={() => begin(n)}
                disabled={n > available || loading}
              >
                <b>{n}</b>
                <small>{t(lang, "questions")}</small>
              </button>
            ))}
            <button
              className="length-card"
              onClick={() => begin(null)}
              disabled={loading}
            >
              <b>{available}</b>
              <small>{t(lang, "allCount")}</small>
            </button>
          </div>
          {loading && <div className="spinner" style={{ margin: "1rem auto" }} />}
          {error && <div className="error-box">{error}</div>}
        </div>
      </div>
    );
  }

  // ---------- result ----------
  if (stage === "result" && result) {
    const pct = Math.round((result.score / result.total) * 100);
    return (
      <div className="quiz-result">
        <div className={`result-banner ${result.passed ? "pass" : "fail"}`}>
          <div className="result-emoji">{result.passed ? "🎉" : "💪"}</div>
          <h1>{t(lang, result.passed ? "quizPassed" : "quizFailed")}</h1>
          <p>{t(lang, "yourScore")} <b>{result.score}</b> / {result.total} ({pct}%)</p>
        </div>

        <div className="review-list">
          {result.review.map((q, i) => (
            <div key={q.id} className={`review-item ${q.correct ? "correct" : "wrong"}`}>
              <div className="review-head">
                <span className="review-num">{i + 1}</span>
                <b>{q.prompt}</b>
                <span className="review-mark">{q.correct ? "✓" : "✗"}</span>
              </div>
              <div className="review-options">
                {q.options.map((opt, oi) => {
                  let cls = "";
                  if (oi === q.answerIndex) cls = "opt-correct";
                  else if (oi === q.selected) cls = "opt-wrong";
                  return (
                    <div key={oi} className={`review-opt ${cls}`}>
                      {opt}
                      {oi === q.answerIndex && " ✓"}
                      {oi === q.selected && oi !== q.answerIndex && " ✗"}
                    </div>
                  );
                })}
              </div>
              <p className="review-explain">{q.explanation}</p>
            </div>
          ))}
        </div>

        <div className="quiz-actions">
          <button className="btn btn-ghost" onClick={() => setStage("start")}>
            {t(lang, "retry")}
          </button>
          <a className="btn btn-primary" href={`#/lesson/${id}`}>{t(lang, "backToLesson")}</a>
          <a className="btn btn-ghost" href="#/lessons">{t(lang, "allLessons")}</a>
        </div>
      </div>
    );
  }

  // ---------- quiz ----------
  const q = quiz[current];
  const answeredCount = Object.keys(answers).length;
  const isLast = current === quiz.length - 1;

  return (
    <div className="quiz-view">
      <div className="quiz-top">
        <a href={`#/lesson/${id}`} className="back-link">{t(lang, "backLesson")}</a>
        <div className="quiz-progress">
          <span>{t(lang, "question")} {current + 1} {t(lang, "of")} {quiz.length}</span>
          <div className="bar">
            <div className="bar-fill" style={{ width: `${((current + 1) / quiz.length) * 100}%` }} />
          </div>
        </div>
      </div>

      <div className="quiz-card">
        <h2>{q.prompt}</h2>
        <div className="options">
          {q.options.map((opt, oi) => (
            <button
              key={oi}
              className={`option ${answers[q.id] === oi ? "selected" : ""}`}
              onClick={() => select(q.id, oi)}
            >
              <span className="opt-letter">{String.fromCharCode(1575 + oi)}</span>
              {opt}
            </button>
          ))}
        </div>
      </div>

      <div className="quiz-nav">
        <button className="btn btn-ghost" disabled={current === 0} onClick={() => setCurrent((c) => c - 1)}>
          → {t(lang, "prev")}
        </button>
        <div className="dots">
          {quiz.map((qq, i) => (
            <button
              key={qq.id}
              className={`dot ${i === current ? "active" : ""} ${answers[qq.id] !== undefined ? "answered" : ""}`}
              onClick={() => setCurrent(i)}
            />
          ))}
        </div>
        {isLast ? (
          <button className="btn btn-primary" disabled={answeredCount < quiz.length} onClick={submit}>
            {t(lang, "submit")} ({answeredCount}/{quiz.length})
          </button>
        ) : (
          <button className="btn btn-primary" onClick={() => setCurrent((c) => c + 1)}>
            {t(lang, "next")} ←
          </button>
        )}
      </div>
    </div>
  );
}