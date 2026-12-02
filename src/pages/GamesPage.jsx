import React, { useEffect, useState } from "react";
import { t } from "../i18n.js";

export default function GamesPage({ lang, progress, api, notify }) {
  const [game, setGame] = useState("tictactoe");
  return (
    <div className="page">
      <h1>🎮 {lang === "ar" ? "الألعاب التعليمية" : "Educational Games"}</h1>
      <p className="page-sub">{lang === "ar" ? "ألعاب حقيقية — الشطرنج يتطلب إجابة صحيحة من دروسك المكتملة" : "Real games — Chess requires a correct answer from your completed lessons"}</p>
      <div className="filters">
        <button className={`filter-btn ${game === "tictactoe" ? "active" : ""}`} onClick={() => setGame("tictactoe")}>{lang === "ar" ? "إكس أو" : "Tic-Tac-Toe"}</button>
        <button className={`filter-btn ${game === "chess" ? "active" : ""}`} onClick={() => setGame("chess")}>{lang === "ar" ? "الشطرنج" : "Chess"}</button>
        <button className={`filter-btn ${game === "classify" ? "active" : ""}`} onClick={() => setGame("classify")}>{lang === "ar" ? "تصنيف البيانات" : "Data Classification"}</button>
        <button className={`filter-btn ${game === "neural" ? "active" : ""}`} onClick={() => setGame("neural")}>{lang === "ar" ? "تحدي الشبكة العصبية" : "Neural Challenge"}</button>
        <button className={`filter-btn ${game === "fake" ? "active" : ""}`} onClick={() => setGame("fake")}>{lang === "ar" ? "كشف البيانات المزيفة" : "Fake Detection"}</button>
      </div>
      {game === "tictactoe" && <TicTacToe lang={lang} />}
      {game === "chess" && <ChessGame lang={lang} progress={progress} api={api} notify={notify} />}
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

/* ---------------- Tic-Tac-Toe ---------------- */
function TicTacToe({ lang }) {
  const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  const [b, setB] = useState(Array(9).fill(""));
  const [turn, setTurn] = useState("X");
  const [msg, setMsg] = useState("");
  const winner = (bd) => {
    for (const [a,c,d] of wins) if (bd[a] && bd[a]===bd[c] && bd[a]===bd[d]) return bd[a];
    return bd.every(Boolean) ? "draw" : null;
  };
  const reset = () => { setB(Array(9).fill("")); setTurn("X"); setMsg(""); };
  const play = (i) => {
    if (b[i] || winner(b) || turn !== "X") return;
    const nb = [...b]; nb[i] = "X"; setB(nb);
    const w = winner(nb);
    if (w) { setMsg(w === "draw" ? (lang==="ar"?"تعادل":"Draw") : (lang==="ar"?"فزت! 🎉":"You win! 🎉")); return; }
    setTurn("O");
    setTimeout(() => {
      const ob = [...nb];
      const empty = ob.map((v,idx)=>v===""?idx:-1).filter(x=>x>=0);
      if (!empty.length) return;
      ob[empty[Math.floor(Math.random()*empty.length)]] = "O";
      setB(ob);
      const w2 = winner(ob);
      if (w2) setMsg(w2 === "draw" ? (lang==="ar"?"تعادل":"Draw") : (lang==="ar"?"الكمبيوتر فاز":"Computer wins"));
      else setTurn("X");
    }, 350);
  };
  return (
    <div className="game-card">
      <h3>{lang === "ar" ? "إكس أو (أنت X ضد الكمبيوتر O)" : "Tic-Tac-Toe (You X vs Computer O)"}</h3>
      {msg && <div className="game-feedback">{msg}</div>}
      <div className="ttt-grid">
        {b.map((v,i)=>(
          <button key={i} className={`ttt-cell ${v==="X"?"x":v==="O"?"o":""}`} onClick={()=>play(i)}>{v}</button>
        ))}
      </div>
      <div className="game-row"><button className="mini-btn" onClick={reset}>{lang==="ar"?"لعبة جديدة":"New game"}</button></div>
    </div>
  );
}

/* ---------------- Chess (quiz-gated) ---------------- */
const START = [
  ["bR","bN","bB","bQ","bK","bB","bN","bR"],
  ["bp","bp","bp","bp","bp","bp","bp","bp"],
  [null,null,null,null,null,null,null,null],
  [null,null,null,null,null,null,null,null],
  [null,null,null,null,null,null,null,null],
  [null,null,null,null,null,null,null,null],
  ["wp","wp","wp","wp","wp","wp","wp","wp"],
  ["wR","wN","wB","wQ","wK","wB","wN","wR"],
];
const GLYPH = { k:"♚", q:"♛", r:"♜", b:"♝", n:"♞", p:"♟" };
const inside = (r,c) => r>=0 && r<8 && c>=0 && c<8;

const LOCAL_QUESTIONS = [
  { prompt:{ar:"ما هي خوارزمية التجميع؟",en:"Which is a clustering algorithm?"}, options:{ar:["K-Means","SVM","الانحدار الخطي"],en:["K-Means","SVM","Linear Regression"]}, answerIndex:0 },
  { prompt:{ar:"ما وظيفة دالة التنشيط ReLU؟",en:"Role of ReLU activation?"}, options:{ar:["إدخال اللاخطية","جمع الأوزان","تقسيم البيانات"],en:["Add non-linearity","Sum weights","Split data"]}, answerIndex:0 },
  { prompt:{ar:"أي مقياس مناسب للانحدار؟",en:"Which metric is for regression?"}, options:{ar:["MSE","F1","AUC"],en:["MSE","F1","AUC"]}, answerIndex:0 },
  { prompt:{ar:"ما هو الـ Overfitting؟",en:"What is overfitting?"}, options:{ar:["ممتاز على التدريب وضعيف على الجديد","أداء ضعيف على التدريب","سرعة عالية"],en:["Great on train, poor on new","Poor on train","High speed"]}, answerIndex:0 },
  { prompt:{ar:"من صاغ مصطلح Machine Learning عام 1959؟",en:"Who coined the term ML in 1959?"}, options:{ar:["Arthur Samuel","Breiman","Vapnik"],en:["Arthur Samuel","Breiman","Vapnik"]}, answerIndex:0 },
  { prompt:{ar:"ما الهدف من PCA؟",en:"Goal of PCA?"}, options:{ar:["تقليل الأبعاد مع الحفاظ على التباين","تصنيف الصور","توليد النصوص"],en:["Reduce dims keeping variance","Classify images","Generate text"]}, answerIndex:0 },
  { prompt:{ar:"أي مما يلي يقلل الـ Overfitting؟",en:"What reduces overfitting?"}, options:{ar:["التنظيم وDropout","زيادة التعقيد","حذف البيانات"],en:["Regularization & Dropout","More complexity","Delete data"]}, answerIndex:0 },
  { prompt:{ar:"ما هو الـ Learning Rate؟",en:"What is learning rate?"}, options:{ar:["معدل التدرج","حجم البيانات","عدد الأشجار"],en:["Gradient step size","Data size","Tree count"]}, answerIndex:0 },
];

function movesFor(bd, r, c) {
  const p = bd[r][c];
  if (!p) return [];
  const color = p[0];
  const type = p[1].toLowerCase();
  const out = [];
  const add = (rr,cc) => { if (inside(rr,cc) && (bd[rr][cc] === null || bd[rr][cc][0] !== color)) out.push([rr,cc]); };
  if (type === "p") {
    const dir = color === "w" ? -1 : 1;
    const one = r + dir;
    if (inside(one,c) && bd[one][c] === null) {
      out.push([one,c]);
      const two = r + 2*dir;
      const startRow = color === "w" ? 6 : 1;
      if (r === startRow && inside(two,c) && bd[two][c] === null) out.push([two,c]);
    }
    for (const dc of [-1,1]) {
      const rr = one, cc = c + dc;
      if (inside(rr,cc) && bd[rr][cc] !== null && bd[rr][cc][0] !== color) out.push([rr,cc]);
    }
  } else if (type === "n") {
    [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]].forEach(([dr,dc]) => add(r+dr,c+dc));
  } else if (type === "k") {
    for (let dr=-1; dr<=1; dr++) for (let dc=-1; dc<=1; dc++) if (dr||dc) add(r+dr,c+dc);
  } else {
    const dirs = [];
    if (type === "r" || type === "q") dirs.push([1,0],[-1,0],[0,1],[0,-1]);
    if (type === "b" || type === "q") dirs.push([1,1],[1,-1],[-1,1],[-1,-1]);
    for (const [dr,dc] of dirs) {
      let rr = r+dr, cc = c+dc;
      while (inside(rr,cc)) {
        if (bd[rr][cc] === null) out.push([rr,cc]);
        else { if (bd[rr][cc][0] !== color) out.push([rr,cc]); break; }
        rr += dr; cc += dc;
      }
    }
  }
  return out;
}

function applyMove(bd, from, to) {
  const nb = bd.map((row) => [...row]);
  const piece = nb[from[0]][from[1]];
  nb[to[0]][to[1]] = piece;
  nb[from[0]][from[1]] = null;
  if (piece[1].toLowerCase() === "p" && (to[0] === 0 || to[0] === 7)) nb[to[0]][to[1]] = piece[0] + "Q";
  return nb;
}

function ChessGame({ lang, progress, api }) {
  const [bd, setBd] = useState(() => START.map((r) => [...r]));
  const [sel, setSel] = useState(null);
  const [turn, setTurn] = useState("w");
  const [pending, setPending] = useState(null);
  const [q, setQ] = useState(null);
  const [status, setStatus] = useState("");
  const [loadingQ, setLoadingQ] = useState(false);
  const [armed, setArmed] = useState(false);

  const completedIds = (progress || []).filter((p) => p.status === "completed").map((p) => p.lesson_id);
  const legal = sel ? movesFor(bd, sel[0], sel[1]) : [];
  const isLegal = (r,c) => legal.some(([rr,cc]) => rr === r && cc === c);

  const askQuestion = async () => {
    setLoadingQ(true);
    const local = LOCAL_QUESTIONS[Math.floor(Math.random() * LOCAL_QUESTIONS.length)];
    const fallback = { id:"fb", prompt: local.prompt[lang] || local.prompt.en, options: local.options[lang] || local.options.en, answerIndex: local.answerIndex };
    try {
      const lessonId = completedIds.length ? completedIds[Math.floor(Math.random() * completedIds.length)] : "";
      const timeout = new Promise((res) => setTimeout(() => res(null), 1500));
      const d = await Promise.race([api.practiceQuestion(lessonId).catch(() => null), timeout]);
      const qq = d && d.question;
      const opts = qq && (Array.isArray(qq.options) ? qq.options : (qq.options != null ? [qq.options] : []));
      if (qq && opts.length > 0 && typeof qq.answerIndex === "number") {
        setQ({ id: qq.id || "api", prompt: qq.prompt, options: opts, answerIndex: qq.answerIndex });
      } else {
        setQ(fallback);
      }
    } catch (e) {
      setQ(fallback);
    } finally { setLoadingQ(false); }
  };

  const aiMove = (cur) => {
    const all = [];
    for (let r=0;r<8;r++) for (let c=0;c<8;c++) {
      const p = cur[r][c];
      if (p && p[0] === "b") movesFor(cur,r,c).forEach(([rr,cc]) => all.push([[r,c],[rr,cc]]));
    }
    if (!all.length) { setStatus(lang==="ar"?"لا نقلات للكمبيوتر":"No moves for computer"); setTurn("w"); return; }
    const mv = all[Math.floor(Math.random() * all.length)];
    setBd(applyMove(cur, mv[0], mv[1]));
    setTurn("w");
    setStatus("");
  };

  const doMove = (from, to) => {
    const nb = applyMove(bd, from, to);
    setBd(nb); setSel(null); setPending(null); setQ(null);
    setTurn("b");
    setTimeout(() => aiMove(nb), 450);
  };

  const clickCell = (r,c) => {
    if (turn !== "w" || q) return;
    const p = bd[r][c];
    if (sel) {
      if (armed && isLegal(r,c)) { const from = sel; setArmed(false); doMove(from, [r,c]); return; }
      if (p && p[0] === "w") { setSel([r,c]); setArmed(false); setStatus(""); askQuestion(); return; }
      if (!armed) { setStatus(lang==="ar"?"أجب على السؤال أولاً":"Answer the question first"); return; }
      setSel(null);
    } else if (p && p[0] === "w") {
      setSel([r,c]); setArmed(false); setStatus(""); askQuestion();
    }
  };

  const answer = (idx) => {
    if (!q) return;
    if (idx === q.answerIndex) {
      setQ(null); setArmed(true);
      setStatus(lang==="ar"?"صحيح — اختر الآن مربعاً مضاءً للتحريك":"Correct — now pick a highlighted square to move");
    } else {
      setQ(null); setArmed(false); setSel(null);
      setStatus(lang==="ar"?"إجابة خاطئة — حاول مرة أخرى (الأسود ينتظر)":"Wrong answer — try again (black waits)");
    }
  };

  const reset = () => { setBd(START.map((r)=>[...r])); setSel(null); setTurn("w"); setPending(null); setQ(null); setStatus(""); setArmed(false); };

  const qOptions = q ? (Array.isArray(q.options) ? q.options : (q.options != null ? [q.options] : [])) : [];

  return (
    <div className="game-card">
      <h3>{lang==="ar"?"الشطرنج — أجب صحيحاً من دروسك لتُنقل":"Chess — answer correctly from your lessons to move"}</h3>
      <p className="muted">
        {lang==="ar"?`دروسك المكتملة: ${completedIds.length}`:`Completed lessons: ${completedIds.length}`}
        {" · "}{turn==="w"?(lang==="ar"?"دورك (أبيض)":"Your turn (white)"):(lang==="ar"?"دور الكمبيوتر":"Computer turn")}
        {sel ? (lang==="ar"?" · اختر معالم الحركة":" · pick a highlighted square") : ""}
      </p>
      {status && <div className="game-feedback">{status}</div>}

      {loadingQ && <div className="game-feedback">{lang==="ar"?"جارٍ تحميل السؤال...":"Loading question..."}</div>}
      {q && (
        <div className="game-area quiz-gate">
          <p className="game-question">{q.prompt}</p>
          {qOptions.length > 0 ? (
            <div className="options">
              {qOptions.map((opt, i) => (
                <button key={i} className="option" onClick={() => answer(i)}>
                  <span className="opt-letter">{String.fromCharCode(65 + i)}</span>
                  <span>{String(opt)}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="game-feedback">{lang==="ar"?"تعذّر تحميل الخيارات — أعد المحاولة":"Failed to load options — retry"}</div>
          )}
        </div>
      )}

      <div className="chess-board">
        {bd.map((row,r) => row.map((cell,c) => {
          const isSel = sel && sel[0] === r && sel[1] === c;
          const dot = isLegal(r,c);
          return (
            <button key={`${r}-${c}`} className={`chess-cell ${(r+c)%2 ? "dark" : "light"} ${isSel ? "sel" : ""}`} onClick={() => clickCell(r,c)}>
              {cell ? <span className={`piece ${cell[0] === "w" ? "wp" : "bp"}`}>{GLYPH[cell[1].toLowerCase()]}</span> : (dot ? <span className="move-dot" /> : "")}
            </button>
          );
        }))}
      </div>
      <div className="game-row"><button className="mini-btn" onClick={reset}>{lang==="ar"?"لعبة جديدة":"New game"}</button></div>
    </div>
  );
}

/* ---------------- Data Classification ---------------- */
function ClassifyGame({ lang }) {
  const gen = () => { const x=Math.random()*10, y=Math.random()*10; return { x, y, label: x+y>10?"A":"B" }; };
  const [pt,setPt]=useState(gen); const [score,setScore]=useState(0); const [round,setRound]=useState(0); const [done,setDone]=useState(false);
  const [sec,setSec]=useTimer(!done);
  const answer=(c)=>{ if(c===pt.label)setScore(s=>s+1); if(round+1>=10)setDone(true); else {setRound(r=>r+1);setPt(gen());} };
  const reset=()=>{setScore(0);setRound(0);setDone(false);setPt(gen());setSec(0);};
  return (
    <div className="game-card">
      <h3>{lang==="ar"?"صنّف النقطة: A إذا x+y>10 وإلا B":"Classify: A if x+y>10 else B"}</h3>
      <p className="muted">{lang==="ar"?`النقاط: ${score} · الجولة ${round+1}/10 · الوقت ${sec}ث`:`Score: ${score} · Round ${round+1}/10 · Time ${sec}s`}</p>
      {done ? <div><div className="game-feedback">{lang==="ar"?`انتهت! ${score}/10 في ${sec} ثانية`:`Finished! ${score}/10 in ${sec}s`}</div><div className="game-row"><button className="mini-btn" onClick={reset}>{lang==="ar"?"إعادة":"Restart"}</button></div></div>
        : <div><div className="kv"><div>x = {pt.x.toFixed(2)}</div><div>y = {pt.y.toFixed(2)}</div></div><div className="game-row"><button className="mini-btn" onClick={()=>answer("A")}>A</button><button className="mini-btn" onClick={()=>answer("B")}>B</button></div></div>}
    </div>
  );
}

/* ---------------- Neural Challenge ---------------- */
function NeuralGame({ lang }) {
  const gen=()=>{const x1=Math.round(Math.random()),x2=Math.round(Math.random());const out=x1+x2-1>=0?1:0;return{x1,x2,out};};
  const [q,setQ]=useState(gen); const [score,setScore]=useState(0); const [round,setRound]=useState(0); const [done,setDone]=useState(false);
  const [sec,setSec]=useTimer(!done);
  const answer=(c)=>{ if(c===q.out)setScore(s=>s+1); if(round+1>=10)setDone(true); else {setRound(r=>r+1);setQ(gen());} };
  const reset=()=>{setScore(0);setRound(0);setDone(false);setQ(gen());setSec(0);};
  return (
    <div className="game-card">
      <h3>{lang==="ar"?"الشبكة العصبية: (x1+x2-1 ≥ 0)؟":"Neural net: (x1+x2-1 ≥ 0)?"}</h3>
      <p className="muted">{lang==="ar"?`النقاط: ${score} · الجولة ${round+1}/10 · الوقت ${sec}ث`:`Score: ${score} · Round ${round+1}/10 · Time ${sec}s`}</p>
      {done ? <div><div className="game-feedback">{lang==="ar"?`انتهت! ${score}/10 في ${sec} ثانية`:`Finished! ${score}/10 in ${sec}s`}</div><div className="game-row"><button className="mini-btn" onClick={reset}>{lang==="ar"?"إعادة":"Restart"}</button></div></div>
        : <div><div className="kv"><div>x1 = {q.x1}</div><div>x2 = {q.x2}</div></div><div className="game-row"><button className="mini-btn" onClick={()=>answer(1)}>1</button><button className="mini-btn" onClick={()=>answer(0)}>0</button></div></div>}
    </div>
  );
}

/* ---------------- Fake Detection ---------------- */
function FakeGame({ lang }) {
  const gen=()=>{const real=Math.random()>0.5;const base=Array.from({length:8},()=>40+Math.random()*20);if(!real)base[Math.floor(Math.random()*8)]=400+Math.random()*200;return{real,base};};
  const [q,setQ]=useState(gen); const [score,setScore]=useState(0); const [round,setRound]=useState(0); const [done,setDone]=useState(false);
  const [sec,setSec]=useTimer(!done);
  const answer=(isFake)=>{ if(isFake===!q.real)setScore(s=>s+1); if(round+1>=10)setDone(true); else {setRound(r=>r+1);setQ(gen());} };
  const reset=()=>{setScore(0);setRound(0);setDone(false);setQ(gen());setSec(0);};
  return (
    <div className="game-card">
      <h3>{lang==="ar"?"هل البيانات مزيفة (يوجد شاذ)؟":"Is the data fake (has an outlier)?"}</h3>
      <p className="muted">{lang==="ar"?`النقاط: ${score} · الجولة ${round+1}/10 · الوقت ${sec}ث`:`Score: ${score} · Round ${round+1}/10 · Time ${sec}s`}</p>
      {done ? <div><div className="game-feedback">{lang==="ar"?`انتهت! ${score}/10 في ${sec} ثانية`:`Finished! ${score}/10 in ${sec}s`}</div><div className="game-row"><button className="mini-btn" onClick={reset}>{lang==="ar"?"إعادة":"Restart"}</button></div></div>
        : <div><div className="kv">{q.base.map((v,i)=><div key={i}>{v.toFixed(0)}</div>)}</div><div className="game-row"><button className="mini-btn" onClick={()=>answer(true)}>{lang==="ar"?"مزيفة":"Fake"}</button><button className="mini-btn" onClick={()=>answer(false)}>{lang==="ar"?"حقيقية":"Real"}</button></div></div>}
    </div>
  );
}