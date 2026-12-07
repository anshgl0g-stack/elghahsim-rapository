// src/components/StreakCalendar.jsx
// Copyright (c) 2026 elghashim. All rights reserved. See LICENSE.
// GitHub-style contribution graph for study streak.

import React, { useState, useEffect } from "react";
import { t } from "../i18n.js";

const CSS = `
.streak-calendar { background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius-xl); padding: 20px; }
.streak-calendar-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
.streak-calendar-title { font-size: 1.1rem; font-weight: 700; color: var(--text-primary); }
.streak-calendar-stats { display: flex; gap: 16px; font-size: .85rem; color: var(--text-secondary); }
.streak-calendar-stat { display: flex; align-items: center; gap: 6px; font-weight: 600; }
.streak-calendar-grid { display: grid; grid-template-columns: repeat(52, 1fr); gap: 3px; direction: ltr; }
.streak-calendar-week-labels { display: grid; grid-template-columns: 30px repeat(52, 1fr); gap: 3px; margin-bottom: 8px; font-size: .65rem; color: var(--text-muted); text-align: center; }
.streak-calendar-week-label { width: 30px; text-align: right; padding-right: 8px; }
.streak-calendar-cell { aspect-ratio: 1; border-radius: 4px; transition: transform 0.2s, box-shadow 0.2s; cursor: default; }
.streak-calendar-cell:hover { transform: scale(1.3); box-shadow: 0 2px 8px rgba(0,0,0,0.3); z-index: 10; position: relative; }
.streak-calendar-cell.level-0 { background: var(--border); }
.streak-calendar-cell.level-1 { background: rgba(16, 185, 129, 0.2); }
.streak-calendar-cell.level-2 { background: rgba(16, 185, 129, 0.4); }
.streak-calendar-cell.level-3 { background: rgba(16, 185, 129, 0.6); }
.streak-calendar-cell.level-4 { background: var(--success); }
.streak-calendar-legend { display: flex; align-items: center; gap: 8px; margin-top: 16px; font-size: .75rem; color: var(--text-muted); }
.streak-calendar-legend-item { display: flex; align-items: center; gap: 6px; }
.streak-calendar-legend-box { width: 14px; height: 14px; border-radius: 3px; }
.streak-calendar-tooltip { position: fixed; background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius); padding: 8px 12px; font-size: .75rem; color: var(--text-primary); box-shadow: var(--shadow-lg); pointer-events: none; z-index: 1000; }
`;

const weekDays = {
  ar: ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"],
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
};

const monthNames = {
  ar: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
};

export default function StreakCalendar({ lang = "ar" }) {
  const [studyData, setStudyData] = useState({});
  const [tooltip, setTooltip] = useState(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("ml-study-calendar");
      if (saved) setStudyData(JSON.parse(saved));
    } catch {}
  }, []);

  useEffect(() => {
    localStorage.setItem("ml-study-calendar", JSON.stringify(studyData));
  }, [studyData]);

  const getLevel = (dateStr) => {
    const count = studyData[dateStr] || 0;
    if (count === 0) return 0;
    if (count === 1) return 1;
    if (count === 2) return 2;
    if (count === 3) return 3;
    return 4;
  };

  const getWeekDay = (date) => {
    const day = date.getDay();
    return day;
  };

  const generateCells = () => {
    const cells = [];
    const today = new Date();
    const startDate = new Date(today);
    startDate.setDate(startDate.getDate() - 364); // 52 weeks ago
    
    // Align to Sunday
    const startDay = startDate.getDay();
    startDate.setDate(startDate.getDate() - startDay);

    for (let week = 0; week < 52; week++) {
      for (let day = 0; day < 7; day++) {
        const cellDate = new Date(startDate);
        cellDate.setDate(cellDate.getDate() + week * 7 + day);
        const dateStr = cellDate.toISOString().split("T")[0];
        const isFuture = cellDate > today;
        cells.push({ date: cellDate, dateStr, level: isFuture ? -1 : getLevel(dateStr) });
      }
    }
    return cells;
  };

  const cells = generateCells();
  const weeks = weekDays[lang] || weekDays.en;
  const months = monthNames[lang] || monthNames.en;

  const totalLessons = Object.values(studyData).reduce((a, b) => a + b, 0);
  const currentStreak = (() => {
    let streak = 0;
    const today = new Date();
    for (let i = 0; i < 365; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(checkDate.getDate() - i);
      const dateStr = checkDate.toISOString().split("T")[0];
      if (studyData[dateStr] && studyData[dateStr] > 0) {
        streak++;
      } else if (i > 0) break;
    }
    return streak;
  })();

  const longestStreak = (() => {
    let max = 0, current = 0;
    const sortedDates = Object.keys(studyData).sort();
    let prevDate = null;
    for (const dateStr of sortedDates) {
      if (studyData[dateStr] > 0) {
        const currDate = new Date(dateStr);
        if (prevDate && (currDate - prevDate) / (1000 * 60 * 60 * 24) === 1) {
          current++;
        } else {
          current = 1;
        }
        max = Math.max(max, current);
      } else {
        current = 0;
      }
      prevDate = new Date(dateStr);
    }
    return max;
  })();

  const handleCellHover = (cell, e) => {
    if (cell.level === -1) return;
    const dateStr = cell.dateStr;
    const count = studyData[dateStr] || 0;
    const dateLabel = cell.date.toLocaleDateString(lang === "ar" ? "ar-EG" : "en-US", { weekday: "long", day: "numeric", month: "long" });
    setTooltip({
      x: e.clientX + 10,
      y: e.clientY - 40,
      content: `${dateLabel}: ${count} ${lang === "ar" ? "درس" : count === 1 ? "lesson" : "lessons"}`
    });
  };

  const handleCellLeave = () => setTooltip(null);

  return (
    <div className="streak-calendar">
      <style>{CSS}</style>
      <div className="streak-calendar-header">
        <h3 className="streak-calendar-title">
          {lang === "ar" ? "📅 تقويم الدراسة" : "📅 Study Calendar"}
        </h3>
        <div className="streak-calendar-stats">
          <div className="streak-calendar-stat">🔥 {lang === "ar" ? "الحالية" : "Current"}: {currentStreak}</div>
          <div className="streak-calendar-stat">🏆 {lang === "ar" ? "الأطول" : "Longest"}: {longestStreak}</div>
          <div className="streak-calendar-stat">📚 {lang === "ar" ? "الإجمالي" : "Total"}: {totalLessons}</div>
        </div>
      </div>
      
      <div className="streak-calendar-week-labels">
        <div className="streak-calendar-week-label"></div>
        {weeks.map((d, i) => (
          <div key={i} style={{ textAlign: "center" }}>{d}</div>
        ))}
      </div>
      
      <div className="streak-calendar-grid">
        {cells.map((cell, i) => (
          <div
            key={i}
            className={`streak-calendar-cell${cell.level === -1 ? " level-0" : ` level-${cell.level}`}`}
            style={{ opacity: cell.level === -1 ? 0.3 : 1 }}
            onMouseEnter={e => handleCellHover(cell, e)}
            onMouseLeave={handleCellLeave}
          />
        ))}
      </div>

      <div className="streak-calendar-legend">
        <span>{lang === "ar" ? "المستوى:" : "Level:"}</span>
        <div className="streak-calendar-legend-item"><div className="streak-calendar-legend-box level-0" style={{ background: "var(--border)" }} /> <span>{lang === "ar" ? "بدون دراسة" : "No study"}</span></div>
        <div className="streak-calendar-legend-item"><div className="streak-calendar-legend-box level-1" style={{ background: "rgba(16, 185, 129, 0.2)" }} /> <span>1</span></div>
        <div className="streak-calendar-legend-item"><div className="streak-calendar-legend-box level-2" style={{ background: "rgba(16, 185, 129, 0.4)" }} /> <span>2</span></div>
        <div className="streak-calendar-legend-item"><div className="streak-calendar-legend-box level-3" style={{ background: "rgba(16, 185, 129, 0.6)" }} /> <span>3</span></div>
        <div className="streak-calendar-legend-item"><div className="streak-calendar-legend-box level-4" style={{ background: "var(--success)" }} /> <span>4+</span></div>
      </div>

      {tooltip && (
        <div className="streak-calendar-tooltip" style={{ left: tooltip.x, top: tooltip.y }}>
          {tooltip.content}
        </div>
      )}
    </div>
  );
}