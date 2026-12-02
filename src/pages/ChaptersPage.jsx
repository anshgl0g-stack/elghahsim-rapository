import React from "react";
import { t } from "../i18n.js";

export default function ChaptersPage({ lessons, progress, lang }) {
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
      </p>
      <div className="chapters-grid">
        {chapNums.map((n) => {
          const cid = `ch-${n}`;
          const ls = groups[cid] || [];
          return (
            <div key={cid} className="chapter-card">
              <h3>{lang === "ar" ? `الشبتر ${n}` : `Chapter ${n}`}</h3>
              <p>{ls.length} {t(lang, "lessons")}</p>
              <div className="chapter-lessons">
                {ls.map((l) => (
                  <a key={l.id} href={`#/lesson/${l.id}`} className="chapter-lesson-link">
                    <span>{titleOf(l)}</span>
                    <span>→</span>
                  </a>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      {chapNums.length === 0 && <div className="empty">{t(lang, "noProgress")}</div>}
    </div>
  );
}
