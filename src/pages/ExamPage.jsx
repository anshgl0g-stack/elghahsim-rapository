import React, { useEffect, useState } from "react";
import { t } from "../i18n.js";

const EXAM_LENGTHS = [5, 10, 15, 20];

export default function ExamPage({ api, notify, lang, stats }) {
  const [stage, setStage] = useState("intro"); // intro | exam | result
  const [exam, setExam] = useState([]);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [current, setCurrent] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    setStage("intro");
    setExam([]);
    setAnswers({});
    setResult(null);
    setCurrent(0);
  }, [lang]);

  const begin = async (count) => {
    setLoading(true);
    setError(null);
    try {
      const d = await api.exam(count);
      setExam(d.exam);
      setAnswers({});
      setCurrent(0);
      setStage("exam");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const select = (qid, idx) => setAnswers((a) => ({ ...a, [qid]: idx }));

  const submit = async () => {
    try {
      const r = await api.submitExam(answers);
      setResult(r);
      setStage("result");
      notify(t(lang, r.passed ? "wellDone" : "tryAgain"));
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      notify(e.message);
    }
  };

  if (stage === "intro") {
    return (
      <div className="exam-intro">
        <div className="exam-hero">
          <div className="exam-trophy">🏆</div>
          <h1>{lang === "ar" ? "الامتحان العملي" : "Practical Exam"}</h1>
          <p className="exam-sub">
            {lang === "ar"
              ? "تحدٍّ يجمع أسئلة من كل الدروس. أثبت معرفتك واكسب لقب المتعلّم المحترف!"
              : "A challenge with questions from all lessons. Prove your skills and earn the Pro Learner title!"}
          </p>
          <div className="exam-badges">
            <span className="exam-badge">🎯 {lang === "ar" ? "أسئلة متنوعة" : "Mixed questions"}</span>
            <span className="exam-badge">🏅 {lang === "ar" ? "لقب محترف" : "Pro title"}</span>
            <span className="exam-badge">⚡ {lang === "ar" ? "تحدٍّ سريع" : "Quick challenge"}</span>
          </div>
        </div>

        <div className="exam-lengths">
          <h3>{lang === "ar" ? "اختر عدد الأسئلة" : "Choose number of questions"}</h3>
          <div className="length-grid">
            {EXAM_LENGTHS.map((n) => (
              <button key={n} className="length-card" onClick={() => begin(n)} disabled={loading}>
                <b>{n}</b>
                <small>{t(lang, "questions")}</small>
              </button>
            ))}
          </div>
          {loading && <div className="spinner" style={{ margin: "1rem auto" }} />}
          {error && <div className="error-box">{error}</div>}
        </div>
      </div>
    );
  }

  if (stage === "result" && result) {
    const pct = Math.round((result.score / result.total) * 100);
    return (
      <div className="quiz-result">
        <div className={`result-banner ${result.passed ? "pass" : "fail"}`}>
          <div className="result-emoji">{result.passed ? "🏆" : "💪"}</div>
          <h1>{t(lang, result.passed ? "quizPassed" : "quizFailed")}</h1>
          <p>{t(lang, "yourScore")} <b>{result.score}</b> / {result.total} ({pct}%)</p>
          {result.passed && (
            <div className="pro-title">
              {lang === "ar" ? "🎖️ حصلت على لقب المتعلّم المحترف!" : "🎖️ You earned the Pro Learner title!"}
            </div>
          )}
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
          <button className="btn btn-ghost" onClick={() => setStage("intro")}>
            {t(lang, "retry")}
          </button>
          <a className="btn btn-primary" href="#/lessons">{t(lang, "allLessons")}</a>
        </div>
      </div>
    );
  }

  const q = exam[current];
  const answeredCount = Object.keys(answers).length;
  const isLast = current === exam.length - 1;

  return (
    <div className="quiz-view">
      <div className="quiz-top">
        <a href="#/" className="back-link">{lang === "ar" ? "→ الرئيسية" : "→ Home"}</a>
        <div className="quiz-progress">
          <span>{t(lang, "question")} {current + 1} {t(lang, "of")} {exam.length}</span>
          <div className="bar">
            <div className="bar-fill" style={{ width: `${((current + 1) / exam.length) * 100}%` }} />
          </div>
        </div>
      </div>

      <div className="quiz-card">
        <div className="exam-lesson-tag">{q.lessonTitle}</div>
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
          {exam.map((qq, i) => (
            <button
              key={qq.id}
              className={`dot ${i === current ? "active" : ""} ${answers[qq.id] !== undefined ? "answered" : ""}`}
              onClick={() => setCurrent(i)}
            />
          ))}
        </div>
        {isLast ? (
          <button className="btn btn-primary" disabled={answeredCount < exam.length} onClick={submit}>
            {t(lang, "submit")} ({answeredCount}/{exam.length})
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