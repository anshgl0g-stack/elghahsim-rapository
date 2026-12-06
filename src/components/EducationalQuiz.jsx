// src/components/EducationalQuiz.jsx
// Copyright (c) 2026 elghashim. All rights reserved. See LICENSE.
// Drop-in educational quiz: server-graded, explanation-first review.
// No external dependencies. Works with existing session cookies (same-origin).
import React, { useCallback, useEffect, useRef, useState } from "react";

const STR = {
  ar: {
    loading: "جارٍ تحميل الأسئلة…",
    loadFail: "تعذّر تحميل الأسئلة.",
    retry: "إعادة المحاولة",
    answered: "تمت الإجابة",
    of: "من",
    submit: "تسليم الإجابات",
    submitting: "جارٍ التصحيح…",
    needAll: "أجب على كل الأسئلة أولاً.",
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
    again: "اختبار جديد (ترتيب مختلف)",
    exit: "رجوع",
    reviewTitle: "المراجعة التعليمية",
  },
  en: {
    loading: "Loading questions…",
    loadFail: "Could not load questions.",
    retry: "Retry",
    answered: "Answered",
    of: "of",
    submit: "Submit answers",
    submitting: "Grading…",
    needAll: "Answer every question first.",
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
    again: "New attempt (reshuffled)",
    exit: "Back",
    reviewTitle: "Learning review",
  },
};

const CSS = `
.eqz{max-width:860px;margin:0 auto;padding:16px;color:inherit;font:inherit}
.eqz-card{border:1px solid rgba(128,128,128,.35);border-radius:12px;padding:14px;margin:12px 0;background:rgba(128,128,128,.06)}
.eqz-q{font-weight:700;margin:0 0 10px}
.eqz-opt{display:flex;gap:10px;align-items:flex-start;padding:9px 10px;border:1px solid rgba(128,128,128,.3);border-radius:9px;margin:6px 0;cursor:pointer}
.eqz-opt input{margin-top:3px}
.eqz-opt.is-correct{border-color:#16a34a;background:rgba(22,163,74,.12)}
.eqz-opt.is-wrong{border-color:#dc2626;background:rgba(220,38,38,.12)}
.eqz-tag{font-size:.75rem;border-radius:6px;padding:2px 7px;margin-inline-start:auto;white-space:nowrap}
.eqz-tag.ok{background:rgba(22,163,74,.2);color:#16a34a}
.eqz-tag.no{background:rgba(220,38,38,.2);color:#dc2626}
.eqz-why{margin-top:10px;border-inline-start:3px solid #f59e0b;padding:8px 12px;background:rgba(245,158,11,.1);border-radius:6px}
.eqz-why summary{cursor:pointer;font-weight:600}
.eqz-bar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:10px 0}
.eqz-btn{border:1px solid rgba(128,128,128,.4);background:rgba(128,128,128,.12);color:inherit;border-radius:9px;padding:9px 16px;cursor:pointer;font:inherit}
.eqz-btn:disabled{opacity:.5;cursor:not-allowed}
.eqz-btn.primary{background:#2563eb;border-color:#2563eb;color:#fff}
.eqz-score{font-size:1.3rem;font-weight:800}
.eqz-muted{opacity:.75;font-size:.9rem}
.eqz-err{border:1px solid #dc2626;background:rgba(220,38,38,.1);border-radius:9px;padding:10px 12px;margin:10px 0}
`;

async function readJson(res) {
  let body = null;
  try { body = await res.json(); } catch { body = null; }
  return body;
}

export default function EducationalQuiz({ lessonId, lang = "ar", onExit, count }) {
  const t = STR[lang] || STR.ar;
  const dir = lang === "ar" ? "rtl" : "ltr";
  const [phase, setPhase] = useState("loading"); // loading | playing | review | error
  const [quiz, setQuiz] = useState([]);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [errMsg, setErrMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const abortRef = useRef(null);
  const topRef = useRef(null);

  const load = useCallback(async () => {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setPhase("loading"); setErrMsg(""); setResult(null); setAnswers({});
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
      setQuiz(clean); setPhase("playing");
    } catch (e) {
      if (e?.name === "AbortError") return;
      setErrMsg(t.loadFail); setPhase("error");
    }
  }, [lessonId, lang, t, count]);

  useEffect(() => { load(); return () => abortRef.current?.abort(); }, [load]);
  useEffect(() => { topRef.current?.scrollIntoView({ block: "start" }); }, [phase]);

  const answeredCount = quiz.filter(q => Number.isInteger(answers[q.id])).length;
  const allAnswered = quiz.length > 0 && answeredCount === quiz.length;

  const pick = (qid, idx) => setAnswers(prev => ({ ...prev, [qid]: idx }));

  const submit = async () => {
    if (!allAnswered || busy) return;
    setBusy(true); setErrMsg("");
    try {
      const res = await fetch(`/api/quiz/${encodeURIComponent(lessonId)}/submit?lang=${lang}`, {
        method: "POST", credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const body = await readJson(res);
      if (res.status === 401) { setErrMsg(t.login); setPhase("error"); return; }
      if (res.status === 409) { setErrMsg(t.challenge); setPhase("error"); return; }
      if (res.status === 429) { setErrMsg(t.rate); setPhase("error"); return; }
      if (res.status === 400) { setErrMsg(t.bad); setPhase("error"); return; }
      if (!res.ok || !body || !Array.isArray(body.review)) { setErrMsg(t.loadFail); setPhase("error"); return; }
      setResult(body); setPhase("review");
    } catch {
      setErrMsg(t.loadFail); setPhase("error");
    } finally { setBusy(false); }
  };

  const hearts = result?.hearts;
  const refill = hearts?.refillAt ? new Date(hearts.refillAt).toLocaleString(lang === "ar" ? "ar-EG" : "en-US") : "";

  return (
    <div className="eqz" dir={dir} ref={topRef}>
      <style>{CSS}</style>
      <div aria-live="polite" className="eqz-muted">
        {phase === "playing" ? `${t.answered} ${answeredCount} ${t.of} ${quiz.length}` : ""}
      </div>

      {phase === "loading" && <p className="eqz-muted">{t.loading}</p>}

      {phase === "error" && (
        <div className="eqz-err" role="alert">
          <p>{errMsg}</p>
          <div className="eqz-bar">
            <button type="button" className="eqz-btn" onClick={load}>{t.retry}</button>
            {onExit && <button type="button" className="eqz-btn" onClick={onExit}>{t.exit}</button>}
          </div>
        </div>
      )}

      {phase === "playing" && (
        <>
          {quiz.map((q, qi) => (
            <fieldset className="eqz-card" key={q.id}>
              <legend className="eqz-q">{qi + 1}. {q.prompt}</legend>
              {q.options.map((opt, oi) => (
                <label className="eqz-opt" key={oi}>
                  <input type="radio" name={`eqz-${q.id}`} checked={answers[q.id] === oi} onChange={() => pick(q.id, oi)} />
                  <span>{opt}</span>
                </label>
              ))}
            </fieldset>
          ))}
          <div className="eqz-bar">
            <button type="button" className="eqz-btn primary" disabled={!allAnswered || busy} onClick={submit}>
              {busy ? t.submitting : t.submit}
            </button>
            {!allAnswered && <span className="eqz-muted">{t.needAll}</span>}
            {onExit && <button type="button" className="eqz-btn" onClick={onExit}>{t.exit}</button>}
          </div>
        </>
      )}

      {phase === "review" && result && (
        <>
          <div className="eqz-card">
            <div className="eqz-score">{t.score}: {result.score} / {result.total}</div>
            <p className="eqz-muted">{result.passed ? t.passed : t.failed}</p>
            {hearts && (
              <p className="eqz-muted">
                {t.hearts}: {hearts.unlimited ? t.unlimited : hearts.hearts}
                {hearts.locked && refill ? ` — ${t.locked} ${refill}` : ""}
              </p>
            )}
            {Array.isArray(result.newAchievements) && result.newAchievements.length > 0 && (
              <p className="eqz-muted">{t.achievements}: {result.newAchievements.map(a => a?.title).filter(Boolean).join("، ")}</p>
            )}
          </div>
          <h3>{t.reviewTitle}</h3>
          {result.review.map((r, ri) => (
            <div className="eqz-card" key={r.id}>
              <p className="eqz-q">{ri + 1}. {r.prompt}</p>
              {r.options.map((opt, oi) => {
                const isCorrect = oi === r.answerIndex;
                const isWrongPick = oi === r.selected && !r.correct;
                return (
                  <div className={`eqz-opt${isCorrect ? " is-correct" : ""}${isWrongPick ? " is-wrong" : ""}`} key={oi}>
                    <span>{opt}</span>
                    {isCorrect && <span className="eqz-tag ok">{t.correctPick}</span>}
                    {isWrongPick && <span className="eqz-tag no">{t.yourPick}</span>}
                  </div>
                );
              })}
              {r.explanation && (
                <details className="eqz-why" open={!r.correct}>
                  <summary>{t.why}</summary>
                  <p>{r.explanation}</p>
                </details>
              )}
            </div>
          ))}
          <div className="eqz-bar">
            <button type="button" className="eqz-btn primary" onClick={load}>{t.again}</button>
            {onExit && <button type="button" className="eqz-btn" onClick={onExit}>{t.exit}</button>}
          </div>
        </>
      )}
    </div>
  );
}