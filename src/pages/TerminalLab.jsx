import React from "react";
import { t } from "../i18n.js";
export default function TerminalLab({ lang }) {
  return <div className="page"><h1>{lang === "ar" ? "التريمنال" : "Terminal Lab"}</h1><p className="page-sub">{lang === "ar" ? "جرّب أوامر تعلّم الآلة" : "Try ML commands"}</p><div className="terminal-shell"><div className="terminal-bar"><span>elghashim@ml:~</span><span>●</span></div><div className="terminal-body">{lang === "ar" ? "مرحباً! اكتب help للبدء." : "Welcome! Type help to start."}</div></div></div>;
}
