import React, { useEffect, useState } from "react";
import { t } from "../i18n.js";
import Confetti from "../components/Confetti.jsx";
import EducationalQuiz from "../components/EducationalQuiz.jsx";

export default function QuizView({ lessonId, api, lang, notify, onStats, count: initialCount }) {
  const [pickCount, setPickCount] = useState(initialCount || null);
  const [hearts, setHearts] = useState(10);
  const [refillAt, setRefillAt] = useState(null);
  const [now, setNow] = useState(Date.now());
  const [quizResult, setQuizResult] = useState(null);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    api.hearts().then((h) => { setHearts(h.hearts ?? 10); setRefillAt(h.refillAt || null); }).catch(() => {});
  }, []);

  const locked = hearts <= 0;
  const remainMs = refillAt ? new Date(refillAt).getTime() - now : 0;
  const remainH = Math.max(0, Math.floor(remainMs / 3600000));
  const remainM = Math.max(0, Math.floor((remainMs % 3600000) / 60000));
  const remainS = Math.max(0, Math.floor((remainMs % 60000) / 1000));

  const handleQuizExit = () => {
    setPickCount(null);
    setQuizResult(null);
  };

  const handleQuizResult = (result) => {
    setQuizResult(result);
    if (result.hearts) { setHearts(result.hearts.hearts ?? 0); setRefillAt(result.hearts.refillAt || null); }
    onStats && onStats();
    if (result.passed) notify(t(lang, "passed"));
  };

  if (!pickCount) {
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

  if (quizResult) {
    const pct = Math.round((quizResult.score / quizResult.total) * 100);
    const pass = quizResult.passed;
    return (
      <div className="quiz-wrap quiz-result">
        {pass && <Confetti />}
        <div className={`result-banner ${pass ? "pass" : "fail"}`}>
          <div className="result-emoji">{pass ? "🏆" : "💪"}</div>
          <h1>{quizResult.score} / {quizResult.total} <span className="muted">({pct}%)</span></h1>
          <p>{pass ? t(lang, "passed") : t(lang, "betterNext")}</p>
        </div>

        <EducationalQuiz
          lessonId={lessonId}
          lang={lang}
          onExit={handleQuizExit}
          count={pickCount}
        />
      </div>
    );
  }

  return (
    <EducationalQuiz
      lessonId={lessonId}
      lang={lang}
      onExit={handleQuizExit}
      count={pickCount}
    />
  );
}