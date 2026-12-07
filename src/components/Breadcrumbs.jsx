import React from "react";
import { t } from "../i18n.js";

const routeLabels = {
  ar: {
    "/": "الرئيسية",
    "/chapters": "الشباتر",
    "/lesson": "الدرس",
    "/quiz": "الكويز",
    "/exam": "الامتحان",
    "/progress": "التقدم",
    "/account": "حسابي",
    "/games": "الألعاب",
    "/terminal": "التريمنال",
    "/premium": "Premium",
    "/offline": "مكتبة Offline",
    "/about": "عن المنصة",
    "/contact": "تواصل معنا",
    "/admin": "لوحة التحكم",
  },
  en: {
    "/": "Home",
    "/chapters": "Chapters",
    "/lesson": "Lesson",
    "/quiz": "Quiz",
    "/exam": "Exam",
    "/progress": "Progress",
    "/account": "Account",
    "/games": "Games",
    "/terminal": "Terminal",
    "/premium": "Premium",
    "/offline": "Offline Library",
    "/about": "About",
    "/contact": "Contact",
    "/admin": "Admin Panel",
  }
};

export default function Breadcrumbs({ lang }) {
  const labels = routeLabels[lang] || routeLabels.ar;
  const hash = window.location.hash || "#/";
  const path = hash.replace("#", "") || "/";
  const segments = path.split("/").filter(Boolean);
  
  if (segments.length === 0) return null;

  const breadcrumbs = [{ path: "/", label: labels["/"] }];
  
  let currentPath = "";
  segments.forEach((segment, i) => {
    currentPath += `/${segment}`;
    const isLessonOrQuiz = segment.startsWith("lesson") || segment.startsWith("quiz");
    const basePath = isLessonOrQuiz ? `/${segments.slice(0, i).join("/")}` : currentPath;
    const label = labels[`/${segment}`] || segment;
    breadcrumbs.push({ path: basePath, label, isLast: i === segments.length - 1 });
  });

  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb" style={{ marginBottom: "16px", fontSize: ".85rem" }}>
      <ol style={{ display: "flex", flexWrap: "wrap", gap: "8px", listStyle: "none", padding: 0, margin: 0, alignItems: "center" }}>
        {breadcrumbs.map((crumb, i) => (
          <li key={crumb.path} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            {i > 0 && (
              <span style={{ color: "var(--text-muted)", fontSize: "1.2rem" }}>
                {crumb.path.includes("/lesson") || crumb.path.includes("/quiz") ? "▸" : "▸"}
              </span>
            )}
            {crumb.isLast ? (
              <span style={{ color: "var(--text-secondary)", fontWeight: 500 }}>{crumb.label}</span>
            ) : (
              <a href={`#${crumb.path}`} style={{ color: "var(--accent-hover)", textDecoration: "none", transition: "color 0.2s" }} onMouseOver={e => e.target.style.color = "var(--accent)"} onMouseOut={e => e.target.style.color = "var(--accent-hover)"}>
                {crumb.label}
              </a>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}