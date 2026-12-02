import React from "react";
import { t } from "../i18n.js";
export default function GamesPage({ lang }) {
  return <div className="page"><h1>{lang === "ar" ? "الألعاب التفاعلية" : "Interactive Games"}</h1><p className="page-sub">{lang === "ar" ? "تعلّم باللعب" : "Learn by playing"}</p><div className="games-grid"><div className="game-card"><h3>{lang === "ar" ? "تحدّي المفاهيم" : "Concept Challenge"}</h3><p>{lang === "ar" ? "قريباً" : "Coming soon"}</p></div></div></div>;
}
