import React from "react";
import { t } from "../i18n.js";
export default function ChaptersPage({ lessons, progress, lang }) {
  const byChapter = {};
  lessons.forEach(l=>{ (byChapter[l.chapterId] ||= []).push(l); });
  return <div className="page"><h1>{lang==="ar"?"الشباتر":"Chapters"}</h1><p className="page-sub">{Object.keys(byChapter).length} {lang==="ar"?"شبتر":"chapters"} · {lessons.length} {t(lang,"lessons")}</p><div className="chapters-grid">{Object.entries(byChapter).map(([cid,ls])=><div key={cid} className="chapter-card"><h3>{cid}</h3><p>{ls.length} {t(lang,"lessons")}</p><div className="chapter-lessons">{ls.map(l=><a key={l.id} href={`#/lesson/${l.id}`} className="chapter-lesson-link"><span>{l.title[lang]||l.title.ar}</span><span>→</span></a>)}</div></div>)}</div></div>;
}
