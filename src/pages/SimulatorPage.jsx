import React from "react";
import { t } from "../i18n.js";
export default function SimulatorPage({ lang }) {
  return <div className="page"><h1>{lang === "ar" ? "المحاكي" : "Simulator"}</h1><p className="page-sub">{lang === "ar" ? "محاكاة خوارزميات تعلّم الآلة" : "Simulate ML algorithms"}</p><div className="sim-grid"><div className="sim-card"><h3>{lang === "ar" ? "الانحدار الخطي" : "Linear Regression"}</h3><p>{lang === "ar" ? "قريباً" : "Coming soon"}</p></div></div></div>;
}
