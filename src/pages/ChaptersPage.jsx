import React from "react";
import { t } from "../i18n.js";

export default function ChaptersPage({ lessons, progress, lang, unlockedSet }) {
  const list = Array.isArray(lessons) ? lessons : [];
  const groups = {};
  list.forEach((l) => {
    if (!l || !l.id) return;
    const cid = l.chapterId || "ch-1";
    (groups[cid] ||= []).push(l);
  });
  const chapNums = Object.keys(groups)
    .map((k) => parseInt(String(k).replace(/\D/g, ""), 10))
    .filter((n) => !isNaN(n))
    .sort((a, b) => a - b);

  const titleOf = (l) => {
    if (!l) return "";
    if (typeof l.title === "string") return l.title;
    if (l.title && typeof l.title === "object") return l.title[lang] || l.title.ar || l.title.en || l.id;
    return l.id || "";
  };

  return (
    <div className="page">
      <h1>🗂️ {lang === "ar" ? "الشباتر" : "Chapters"}</h1>
      <p className="page-sub">
        {chapNums.length} {lang === "ar" ? "شبتر" : "chapters"} · {list.length} {t(lang, "lessons")}
        {" · "}{lang === "ar" ? "أكمل الدرس لفتح التالي" : "Complete a lesson to unlock the next"}
      </p>
      <div className="chapters-grid">
        {chapNums.map((n) => {
          const cid = `ch-${n}`;
          const ls = groups[cid] || [];
          return (
            <div key={cid} className="chapter-card">
              <div className="chapter-head">
                <span className="chapter-num">{n}</span>
                <div>
                  <h3>{lang === "ar" ? `الشبتر ${n}` : `Chapter ${n}`}</h3>
                  <p>{ls.length} {t(lang, "lessons")}</p>
                </div>
              </div>
              <div className="chapter-lessons">
                {ls.map((l) => {
                  const unlocked = unlockedSet ? unlockedSet.has(l.id) : true;
                  const done = (progress || []).some((p) => p.lesson_id === l.id && p.status === "completed");
                  return (
                    <a
                      key={l.id}
                      href={unlocked ? `#/lesson/${l.id}` : undefined}
                      className={`lesson-tile ${unlocked ? "" : "locked"} ${done ? "done" : ""}`}
                      onClick={(e) => { if (!unlocked) e.preventDefault(); }}
                    >
                      <span className="lt-title">
                        {!unlocked && <span className="lt-lock">🔒 </span>}
                        {done && <span className="lt-check">✅ </span>}
                        {titleOf(l)}
                      </span>
                      <span className="lt-meta">⏱ {l.duration || 20} {t(lang, "min")} · 📝 {l.questionCount || 10}</span>
                      <span className="lt-go">{unlocked ? (lang === "ar" ? "ابدأ ←" : "Start →") : (lang === "ar" ? "مقفل" : "Locked")}</span>
                    </a>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      {chapNums.length === 0 && <div className="empty">{t(lang, "noProgress")}</div>}
    </div>
  );
}