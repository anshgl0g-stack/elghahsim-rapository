import React, { useState } from "react";
import { t } from "../i18n.js";

export default function GamesPage({ lang, progress, api }) {
  return (
    <div className="page">
      <h1>♟️ {lang === "ar" ? "الشطرنج" : "Chess"}</h1>
      <p className="page-sub">{lang === "ar" ? "شطرنج ثلاثي الأبعاد — أجب صحيحاً من دروسك المكتملة لتُنقل" : "3D Chess — answer correctly from your completed lessons to move"}</p>
      <ChessGame lang={lang} progress={progress} api={api} />
    </div>
  );
}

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
  { prompt:{ar:"ما هي خوارزمية التجميع؟",en:"Which is a clustering algorithm?"}, options:{ar:["K-Means","SVM","الانحدار الخطي"],en:["K-Means","SVM","Linear Regression"]}, answerIndex:0, explanation:{ar:"K-Means خوارزمية تجميع غير موجّهة.","en":"K-Means is an unsupervised clustering algorithm."} },
  { prompt:{ar:"ما وظيفة دالة التنشيط ReLU؟",en:"Role of ReLU activation?"}, options:{ar:["إدخال اللاخطية","جمع الأوزان","تقسيم البيانات"],en:["Add non-linearity","Sum weights","Split data"]}, answerIndex:0, explanation:{ar:"ReLU تضيف اللاخطية للشبكة.","en":"ReLU adds non-linearity to the network."} },
  { prompt:{ar:"أي مقياس مناسب للانحدار؟",en:"Which metric is for regression?"}, options:{ar:["MSE","F1","AUC"],en:["MSE","F1","AUC"]}, answerIndex:0, explanation:{ar:"MSE يقيس متوسط مربعات الأخطاء.","en":"MSE measures mean squared error."} },
  { prompt:{ar:"ما هو الـ Overfitting؟",en:"What is overfitting?"}, options:{ar:["ممتاز على التدريب وضعيف على الجديد","أداء ضعيف على التدريب","سرعة عالية"],en:["Great on train, poor on new","Poor on train","High speed"]}, answerIndex:0, explanation:{ar:"النموذج يحفظ بيانات التدريب ولا يعمم.","en":"Model memorizes training data and fails to generalize."} },
  { prompt:{ar:"من صاغ مصطلح Machine Learning عام 1959؟",en:"Who coined the term ML in 1959?"}, options:{ar:["Arthur Samuel","Breiman","Vapnik"],en:["Arthur Samuel","Breiman","Vapnik"]}, answerIndex:0, explanation:{ar:"آرثر صامويل صاغ المصطلح.","en":"Arthur Samuel coined the term."} },
  { prompt:{ar:"ما الهدف من PCA؟",en:"Goal of PCA?"}, options:{ar:["تقليل الأبعاد مع الحفاظ على التباين","تصنيف الصور","توليد النصوص"],en:["Reduce dims keeping variance","Classify images","Generate text"]}, answerIndex:0, explanation:{ar:"PCA يجد المحاور ذات أكبر تباين.","en":"PCA finds axes of maximum variance."} },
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
    for (const dc of [-1,1]) { const rr=one, cc=c+dc; if (inside(rr,cc) && bd[rr][cc] !== null && bd[rr][cc][0] !== color) out.push([rr,cc]); }
  } else if (type === "n") {
    [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]].forEach(([dr,dc]) => add(r+dr,c+dc));
  } else if (type === "k") {
    for (let dr=-1; dr<=1; dr++) for (let dc=-1; dc<=1; dc++) if (dr||dc) add(r+dr,c+dc);
  } else {
    const dirs = [];
    if (type === "r" || type === "q") dirs.push([1,0],[-1,0],[0,1],[0,-1]);
    if (type === "b" || type === "q") dirs.push([1,1],[1,-1],[-1,1],[-1,-1]);
    for (const [dr,dc] of dirs) {
      let rr=r+dr, cc=c+dc;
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
  const [q, setQ] = useState(null);
  const [status, setStatus] = useState("");
  const [loadingQ, setLoadingQ] = useState(false);
  const [armed, setArmed] = useState(false);
  const [lastExplanation, setLastExplanation] = useState(null);
  const [lastCorrect, setLastCorrect] = useState(null);

  const completedIds = (progress || []).filter((p) => p.status === "completed").map((p) => p.lesson_id);
  const legal = sel ? movesFor(bd, sel[0], sel[1]) : [];
  const isLegal = (r,c) => legal.some(([rr,cc]) => rr === r && cc === c);

  const askQuestion = async () => {
    setLoadingQ(true);
    const local = LOCAL_QUESTIONS[Math.floor(Math.random() * LOCAL_QUESTIONS.length)];
    const fallback = { id: "fb", prompt: local.prompt[lang] || local.prompt.en, options: local.options[lang] || local.options.en };
    try {
      const lessonId = completedIds.length ? completedIds[Math.floor(Math.random() * completedIds.length)] : "";
      const timeout = new Promise((res) => setTimeout(() => res(null), 1500));
      const d = await Promise.race([api.practiceQuestion(lessonId).catch(() => null), timeout]);
      const qq = d && d.question;
      const opts = qq && (Array.isArray(qq.options) ? qq.options : (qq.options != null ? [qq.options] : []));
      if (qq && opts.length > 0) {
        setQ({ id: qq.id || "api", lessonId: lessonId || null, prompt: qq.prompt, options: opts });
      } else {
        setQ(fallback);
      }
    } catch (e) { setQ(fallback); }
    finally { setLoadingQ(false); }
  };

  const aiMove = (cur) => {
    const all = [];
    for (let r=0;r<8;r++) for (let c=0;c<8;c++) { const p=cur[r][c]; if (p && p[0]==="b") movesFor(cur,r,c).forEach(([rr,cc]) => all.push([[r,c],[rr,cc]])); }
    if (!all.length) { setStatus(lang==="ar"?"لا نقلات للكمبيوتر":"No moves for computer"); setTurn("w"); return; }
    const mv = all[Math.floor(Math.random() * all.length)];
    setBd(applyMove(cur, mv[0], mv[1])); setTurn("w"); setStatus("");
  };

  const doMove = (from, to) => {
    const nb = applyMove(bd, from, to);
    setBd(nb); setSel(null); setQ(null); setTurn("b");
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
    } else if (p && p[0] === "w") { setSel([r,c]); setArmed(false); setStatus(""); askQuestion(); }
  };

  const answer = async (idx) => {
    if (!q) return;
    if (q.id === "fb" || q.id === "api") {
      const local = LOCAL_QUESTIONS.find((l) => l.prompt[lang] === q.prompt || l.prompt.en === q.prompt);
      const correct = local && idx === local.answerIndex;
      const explanation = local && local.explanation ? local.explanation[lang] || local.explanation.en : "";
      if (correct) { setQ(null); setArmed(true); setStatus(lang==="ar"?"صحيح — اختر الآن مربعاً مضاءً للتحريك":"Correct — now pick a highlighted square"); }
      else { setQ(null); setArmed(false); setSel(null); setStatus(lang==="ar"?"إجابة خاطئة — حاول مرة أخرى (الأسود ينتظر)":"Wrong answer — try again (black waits)"); }
      setLastExplanation(explanation);
      setLastCorrect(correct);
      return;
    }
    try {
      const res = await api.practiceCheck(q.lessonId, q.id, idx);
      setLastExplanation(res.explanation || "");
      setLastCorrect(res.correct);
      if (res.correct) { setQ(null); setArmed(true); setStatus(lang==="ar"?"صحيح — اختر الآن مربعاً مضاءً للتحريك":"Correct — now pick a highlighted square"); }
      else { setQ(null); setArmed(false); setSel(null); setStatus(lang==="ar"?"إجابة خاطئة — حاول مرة أخرى (الأسود ينتظر)":"Wrong answer — try again (black waits)"); }
    } catch (e) {
      console.error(e);
      setQ(null); setArmed(false); setSel(null); setStatus(lang==="ar"?"خطأ في التحقق — حاول مرة أخرى":"Check error — try again");
    }
  };

  const reset = () => { setBd(START.map((r)=>[...r])); setSel(null); setTurn("w"); setQ(null); setStatus(""); setArmed(false); };
  const qOptions = q ? (Array.isArray(q.options) ? q.options : (q.options != null ? [q.options] : [])) : [];

  return (
    <div className="game-card chess-card">
      <p className="muted">
        {lang==="ar"?`دروسك المكتملة: ${completedIds.length}`:`Completed lessons: ${completedIds.length}`}
        {" · "}{turn==="w"?(lang==="ar"?"دورك (أبيض)":"Your turn (white)"):(lang==="ar"?"دور الكمبيوتر":"Computer turn")}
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
          ) : <div className="game-feedback">{lang==="ar"?"تعذّر تحميل الخيارات":"Failed to load options"}</div>}
        </div>
      )}
      {lastExplanation && !q && (
        <div className="game-area quiz-gate" style={{ marginTop: "1rem", borderTop: "1px solid var(--border)", paddingTop: "1rem" }}>
          <p className="game-question" style={{ fontWeight: 700, color: lastCorrect ? "var(--green)" : "var(--red)" }}>
            {lastCorrect ? (lang === "ar" ? "✓ الإجابة الصحيحة:" : "✓ Correct Answer:") : (lang === "ar" ? "✗ الإجابة الصحيحة:" : "✗ Correct Answer:")}
          </p>
          <p className="review-explain" style={{ color: "var(--muted)", fontSize: ".9rem" }}>{lastExplanation}</p>
        </div>
      )}
      <div className="chess-scene">
        <div className="chess-board">
          {bd.map((row,r) => row.map((cell,c) => {
            const isSel = sel && sel[0] === r && sel[1] === c;
            const dot = isLegal(r,c);
            return (
              <button key={`${r}-${c}`} className={`chess-cell ${(r+c)%2 ? "dark" : "light"} ${isSel ? "sel" : ""}`} onClick={() => clickCell(r,c)}>
                {cell ? <span className={`piece3d ${cell[0]==="w"?"wp":"bp"}`}><span className="glyph">{GLYPH[cell[1].toLowerCase()]}</span></span> : (dot ? <span className="move-dot" /> : "")}
              </button>
            );
          }))}
        </div>
      </div>
      <div className="game-row"><button className="mini-btn" onClick={reset}>{lang==="ar"?"لعبة جديدة":"New game"}</button></div>
    </div>
  );
}