// src/components/LevelSystem.jsx
// Copyright (c) 2026 elghashim. All rights reserved. See LICENSE.
// Level system with XP, badges, and progress.

import React, { useState, useEffect } from "react";
import { t } from "../i18n.js";

const LEVELS = [
  { level: 1, name: { ar: "مبتدئ", en: "Beginner" }, minXP: 0, maxXP: 50, color: "#6366f1", icon: "🌱" },
  { level: 2, name: { ar: "متعلم", en: "Learner" }, minXP: 51, maxXP: 200, color: "#0ea5e9", icon: "📚" },
  { level: 3, name: { ar: "متوسط", en: "Intermediate" }, minXP: 201, maxXP: 500, color: "#10b981", icon: "🧠" },
  { level: 4, name: { ar: "متقدم", en: "Advanced" }, minXP: 501, maxXP: 1000, color: "#f59e0b", icon: "🚀" },
  { level: 5, name: { ar: "خبير", en: "Expert" }, minXP: 1001, maxXP: Infinity, color: "#f59e0b", icon: "👑" },
];

const CSS = `
.level-system { background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius-xl); padding: 24px; }
.level-system-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; flex-wrap: wrap; gap: 16px; }
.level-system-title { font-size: 1.25rem; font-weight: 800; color: var(--text-primary); }
.level-system-current { display: flex; align-items: center; gap: 16px; }
.level-badge { width: 56px; height: 56px; border-radius: 16px; display: grid; place-items: center; font-size: 1.5rem; font-weight: 900; color: #fff; box-shadow: 0 4px 16px rgba(0,0,0,0.3); }
.level-info { display: flex; flex-direction: column; gap: 4px; }
.level-name { font-size: 1.1rem; font-weight: 700; color: var(--text-primary); }
.level-xp { font-size: .85rem; color: var(--text-secondary); }
.level-progress-container { flex: 1; min-width: 200px; }
.level-progress-bar { height: 8px; background: var(--bg-hover); border-radius: 999px; overflow: hidden; margin-bottom: 8px; }
.level-progress-fill { height: 100%; border-radius: 999px; transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1); }
.level-progress-text { display: flex; justify-content: space-between; font-size: .75rem; color: var(--text-muted); font-weight: 600; }
.level-system-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; }
.level-card { background: var(--bg-secondary); border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 20px; transition: all 0.3s; position: relative; overflow: hidden; }
.level-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-md); }
.level-card.current { border-color: var(--accent); box-shadow: 0 0 0 2px var(--accent-glow); }
.level-card.completed { opacity: 0.8; }
.level-card-icon { font-size: 2rem; margin-bottom: 12px; }
.level-card-level { font-size: .75rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: .05em; margin-bottom: 4px; }
.level-card-name { font-size: 1.1rem; font-weight: 800; color: var(--text-primary); margin-bottom: 4px; }
.level-card-xp { font-size: .8rem; color: var(--text-muted); margin-bottom: 16px; }
.level-card-progress { height: 6px; background: var(--bg-hover); border-radius: 999px; overflow: hidden; }
.level-card-progress-fill { height: 100%; border-radius: 999px; transition: width 0.4s ease; }
.level-card-status { position: absolute; top: 12px; right: 12px; width: 24px; height: 24px; border-radius: 50%; display: grid; place-items: center; font-size: .8rem; }
.level-card-status.current { background: var(--accent); color: #fff; }
.level-card-status.completed { background: var(--success); color: #fff; }
.level-card-status.locked { background: var(--bg-hover); color: var(--text-muted); }
.xp-sources { margin-top: 24px; padding-top: 16px; border-top: 1px solid var(--border); }
.xp-sources-title { font-size: .9rem; font-weight: 700; color: var(--text-secondary); margin-bottom: 12px; }
.xp-sources-list { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 8px; }
.xp-source { display: flex; align-items: center; gap: 10px; padding: 10px 12px; background: var(--bg-secondary); border: 1px solid var(--border); border-radius: var(--radius); font-size: .85rem; color: var(--text-secondary); }
.xp-source-icon { font-size: 1.1rem; }
.xp-source-amount { margin-left: auto; font-weight: 700; color: var(--success); }
`;

const XP_SOURCES = [
  { id: "lesson", label: { ar: "إكمال درس", en: "Complete lesson" }, xp: 10, icon: "📖" },
  { id: "quiz", label: { ar: "كويز صحيح", en: "Correct quiz" }, xp: 5, icon: "✅" },
  { id: "streak", label: { ar: "سلسلة يومية", en: "Daily streak" }, xp: 3, icon: "🔥" },
  { id: "exam", label: { ar: "امتحان", en: "Exam" }, xp: 20, icon: "🏆" },
  { id: "daily", label: { ar: "تحدي يومي", en: "Daily challenge" }, xp: 10, icon: "🎯" },
];

export default function LevelSystem({ lang = "ar", userXP = 0 }) {
  const currentLevel = LEVELS.find(l => userXP >= l.minXP && userXP <= l.maxXP) || LEVELS[LEVELS.length - 1];
  const prevLevel = LEVELS.find(l => l.maxXP < currentLevel.minXP);
  const nextLevel = LEVELS.find(l => l.minXP > currentLevel.maxXP);
  
  const progress = nextLevel 
    ? ((userXP - currentLevel.minXP) / (nextLevel.minXP - currentLevel.minXP)) * 100
    : 100;
  
  const progressToNext = nextLevel 
    ? userXP - currentLevel.minXP
    : 0;
  const xpNeeded = nextLevel 
    ? nextLevel.minXP - currentLevel.minXP
    : 0;

  return (
    <div className="level-system">
      <style>{CSS}</style>
      <div className="level-system-header">
        <h2 className="level-system-title">
          {lang === "ar" ? "🎖️ نظام المستويات" : "🎖️ Level System"}
        </h2>
        <div className="level-system-current">
          <div className="level-badge" style={{ background: `linear-gradient(135deg, ${currentLevel.color}, ${currentLevel.color}dd)` }}>
            {currentLevel.icon}
          </div>
          <div className="level-info">
            <div className="level-name">{currentLevel.name[lang]}</div>
            <div className="level-xp">
              {lang === "ar" 
                ? `المستوى ${currentLevel.level} • ${userXP} XP`
                : `Level ${currentLevel.level} • ${userXP} XP`}
            </div>
          </div>
          <div className="level-progress-container">
            <div className="level-progress-bar">
              <div className="level-progress-fill" style={{ width: `${progress}%`, background: `linear-gradient(90deg, ${currentLevel.color}, ${currentLevel.color}dd)` }} />
            </div>
            <div className="level-progress-text">
              <span>{lang === "ar" ? "التقدم للمستوى التالي" : "Progress to next level"}</span>
              <span>{nextLevel ? `${progressToNext} / ${xpNeeded} XP` : (lang === "ar" ? "أقصى مستوى! 👑" : "Max level reached! 👑")}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="level-system-grid">
        {LEVELS.map(level => {
          const isCurrent = level.level === currentLevel.level;
          const isCompleted = userXP >= level.maxXP;
          const isLocked = userXP < level.minXP;
          const levelProgress = isCompleted ? 100 : isLocked ? 0 : ((userXP - level.minXP) / (level.maxXP - level.minXP)) * 100;
          
          return (
            <div key={level.level} className={`level-card${isCurrent ? " current" : ""}${isCompleted ? " completed" : ""}${isLocked ? " locked" : ""}`}>
              <div className="level-card-status current" style={{ display: isCurrent ? "grid" : "none" }}>
                {isCompleted ? "✓" : isCurrent ? "📍" : "🔒"}
              </div>
              <div className="level-card-icon">{level.icon}</div>
              <div className="level-card-level">{lang === "ar" ? `المستوى ${level.level}` : `Level ${level.level}`}</div>
              <div className="level-card-name">{level.name[lang]}</div>
              <div className="level-card-xp">
                {isCompleted 
                  ? (lang === "ar" ? "مكتمل ✓" : "Completed ✓")
                  : isLocked
                  ? (lang === "ar" ? `مطلوب ${level.minXP} XP` : `Need ${level.minXP} XP`)
                  : (lang === "ar" ? `${userXP - level.minXP} / ${level.maxXP - level.minXP} XP` : `${userXP - level.minXP} / ${level.maxXP - level.minXP} XP`)
                }
              </div>
              <div className="level-card-progress">
                <div className="level-card-progress-fill" style={{ width: `${levelProgress}%`, background: `linear-gradient(90deg, ${level.color}, ${level.color}dd)` }} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="xp-sources">
        <h3 className="xp-sources-title">{lang === "ar" ? "مصادر XP" : "XP Sources"}</h3>
        <div className="xp-sources-list">
          {XP_SOURCES.map(source => (
            <div key={source.id} className="xp-source">
              <span className="xp-source-icon">{source.icon}</span>
              <span>{source.label[lang]}</span>
              <span className="xp-source-amount">+{source.xp} XP</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}