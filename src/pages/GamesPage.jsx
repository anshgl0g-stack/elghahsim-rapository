import React, { useEffect, useState } from "react";
import { t } from "../i18n.js";

export default function GamesPage({ lang }) {
  const [game, setGame] = useState("classify");
  return (
    <div className="page">
      <h1>🎮 {lang === "ar" ? "الألعاب التعليمية" : "Educational Games"}</h1>
      <p className="page-sub">{lang === "ar" ? "3 ألعاب حقيقية بنظام نقاط وعداد وقت" : "3 real games with score and timer"}</p>
      <div className="filters">
        <button className={`filter-btn ${game === "classify" ? "active" : ""}`} onClick={() => setGame("classify")}>{lang === "ar" ? "تصنيف البيانات" : "Data Classification"}</button>
        <button className={`filter-btn ${game === "neural" ? "active" : ""}`} onClick={() => setGame("neural")}>{lang === "ar" ? "تحدي الشبكة العصبية" : "Neural Network Challenge"}</button>
        <button className={`filter-btn ${game === "fake" ? "active" : ""}`} onClick={() => setGame("fake")}>{lang === "ar" ? "كشف البيانات المزيفة" : "Fake Data Detection"}</button>
      </div>
      {game === "classify" && <ClassifyGame lang={lang} />}
      {game === "neural" && <NeuralGame lang={lang} />}
      {game === "fake" && <FakeGame lang={lang} />}
    </div>
  );
}

function useTimer(active) {
  const [sec, setSec] = useState(0);
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [active]);
  return [sec, setSec];
}

function ClassifyGame({ lang }) {
  const gen = () => {
    const x = Math.random() * 10, y = Math.random() * 10;
    return { x, y, label: x + y > 10 ? "A" : "B" };
  };
  const [pt, setPt] = useState(gen);
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(0);
  const [done, setDone] = useState(false);
  const [sec, setSec] = useTimer(!done);
  const answer = (c) => {
    if (c === pt.label) setScore((s) => s + 1);
    if (round + 1 >= 10) setDone(true);
    else { setRound((r) => r + 1); setPt(gen()); }
  };
  const reset = () => { setScore(0); setRound(0); setDone(false); setPt(gen()); setSec(0); };
  return (
    <div className="game-card">
      <h3>{lang === "ar" ? "صنّف النقطة: A إذا x+y>10 وإلا B" : "Classify the point: A if x+y>10 else B"}</h3>
      <p className="muted">{lang === "ar" ? `النقاط: ${score} · الجولة ${round + 1}/10 · الوقت ${sec}ث` : `Score: ${score} · Round ${round + 1}/10 · Time ${sec}s`}</p>
      {done ? (
        <div>
          <div className="game-feedback">{lang === "ar" ? `انتهت! نتيجتك ${score}/10 في ${sec} ثانية` : `Finished! Score ${score}/10 in ${sec}s`}</div>
          <div className="game-row"><button className="mini-btn" onClick={reset}>{lang === "ar" ? "إعادة" : "Restart"}</button></div>
        </div>
      ) : (
        <div>
          <div className="kv"><div>x = {pt.x.toFixed(2)}</div><div>y = {pt.y.toFixed(2)}</div></div>
          <div className="game-row">
            <button className="mini-btn" onClick={() => answer("A")}>A</button>
            <button className="mini-btn" onClick={() => answer("B")}>B</button>
          </div>
        </div>
      )}
    </div>
  );
}

function NeuralGame({ lang }) {
  const gen = () => {
    const x1 = Math.round(Math.random()), x2 = Math.round(Math.random());
    const w1 = 1, w2 = 1, b = -1;
    const out = x1 * w1 + x2 * w2 + b >= 0 ? 1 : 0;
    return { x1, x2, out };
  };
  const [q, setQ] = useState(gen);
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(0);
  const [done, setDone] = useState(false);
  const [sec, setSec] = useTimer(!done);
  const answer = (c) => {
    if (c === q.out) setScore((s) => s + 1);
    if (round + 1 >= 10) setDone(true);
    else { setRound((r) => r + 1); setQ(gen()); }
  };
  const reset = () => { setScore(0); setRound(0); setDone(false); setQ(gen()); setSec(0); };
  return (
    <div className="game-card">
      <h3>{lang === "ar" ? "الشبكة العصبية: neuro = (x1+x2-1 ≥ 0)؟" : "Neural net: output = (x1+x2-1 ≥ 0)?"}</h3>
      <p className="muted">{lang === "ar" ? `النقاط: ${score} · الجولة ${round + 1}/10 · الوقت ${sec}ث` : `Score: ${score} · Round ${round + 1}/10 · Time ${sec}s`}</p>
      {done ? (
        <div>
          <div className="game-feedback">{lang === "ar" ? `انتهت! نتيجتك ${score}/10 في ${sec} ثانية` : `Finished! Score ${score}/10 in ${sec}s`}</div>
          <div className="game-row"><button className="mini-btn" onClick={reset}>{lang === "ar" ? "إعادة" : "Restart"}</button></div>
        </div>
      ) : (
        <div>
          <div className="kv"><div>x1 = {q.x1}</div><div>x2 = {q.x2}</div></div>
          <div className="game-row">
            <button className="mini-btn" onClick={() => answer(1)}>{lang === "ar" ? "1 (موجب)" : "1 (positive)"}</button>
            <button className="mini-btn" onClick={() => answer(0)}>{lang === "ar" ? "0 (سالب)" : "0 (negative)"}</button>
          </div>
        </div>
      )}
    </div>
  );
}

function FakeGame({ lang }) {
  const gen = () => {
    const real = Math.random() > 0.5;
    const base = Array.from({ length: 8 }, () => 40 + Math.random() * 20);
    if (!real) base[Math.floor(Math.random() * 8)] = 400 + Math.random() * 200;
    return { real, base };
  };
  const [q, setQ] = useState(gen);
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(0);
  const [done, setDone] = useState(false);
  const [sec, setSec] = useTimer(!done);
  const answer = (isFake) => {
    if (isFake === !q.real) setScore((s) => s + 1);
    if (round + 1 >= 10) setDone(true);
    else { setRound((r) => r + 1); setQ(gen()); }
  };
  const reset = () => { setScore(0); setRound(0); setDone(false); setQ(gen()); setSec(0); };
  return (
    <div className="game-card">
      <h3>{lang === "ar" ? "هل البيانات مزيفة (يوجد شاذ)؟" : "Is the data fake (has an outlier)?"}</h3>
      <p className="muted">{lang === "ar" ? `النقاط: ${score} · الجولة ${round + 1}/10 · الوقت ${sec}ث` : `Score: ${score} · Round ${round + 1}/10 · Time ${sec}s`}</p>
      {done ? (
        <div>
          <div className="game-feedback">{lang === "ar" ? `انتهت! نتيجتك ${score}/10 في ${sec} ثانية` : `Finished! Score ${score}/10 in ${sec}s`}</div>
          <div className="game-row"><button className="mini-btn" onClick={reset}>{lang === "ar" ? "إعادة" : "Restart"}</button></div>
        </div>
      ) : (
        <div>
          <div className="kv">{q.base.map((v, i) => <div key={i}>{v.toFixed(0)}</div>)}</div>
          <div className="game-row">
            <button className="mini-btn" onClick={() => answer(true)}>{lang === "ar" ? "مزيفة" : "Fake"}</button>
            <button className="mini-btn" onClick={() => answer(false)}>{lang === "ar" ? "حقيقية" : "Real"}</button>
          </div>
        </div>
      )}
    </div>
  );
}
