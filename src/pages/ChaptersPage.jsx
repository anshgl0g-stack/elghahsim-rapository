import React from "react";
import { t } from "../i18n.js";
export default function ChaptersPage({ lessons, progress, lang }) {
  return <div className="page"><h1>{lang === "ar" ? "الشباتر" : "Chapters"}</h1><p className="page-sub">{lessons.length} {t(lang,"lessons")}</p><div className="chapters-grid"><div className="chapter-card"><h3>{lang==="ar"?"منهج تعلّم الآلة":"ML Curriculum"}</h3><p>{lang==="ar"?"قريباً: 50 شبتر و200+ درس":"Coming soon: 50 chapters & 200+ lessons"}</p></div></div></div>;
}
