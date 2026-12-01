import React, { useEffect, useState } from "react";
import { api } from "../api.js";
import { t } from "../i18n.js";
import Confetti from "../components/Confetti.jsx";

export default function Dashboard({ stats, progress, bookmarks, user, lang }) {
  const [categories, setCategories] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [totals, setTotals] = useState({ totalLessons: 0, totalQuestions: 0 });
  const [party, setParty] = useState(() => {
    if (typeof sessionStorage === "undefined") return false;
    if (sessionStorage.getItem("celebrated") === "1") return false;
    sessionStorage.setItem("celebrated", "1");
    return true;
  });

  useEffect(() => {
    Promise.all([api.categories(), api.lessons()]).then(([c, l]) => {
      setCategories(c.categories);
      setTotals({ totalLessons: c.totalLessons, totalQuestions: c.totalQuestions });
      setLessons(l.lessons);
    });
    if (party) {
      const tmr = setTimeout(() => setParty(false), 3500);
      return () => clearTimeout(tmr);
    }
  }, [lang]);

  const completedIds = Object.values(progress)
    .filter((p) => p.status === "completed")
    .map((p) => p.lesson_id);
  const inProgressIds = Object.values(progress)
    .filter((p) => p.status === "in_progress")
    .map((p) => p.lesson_id);

  const nextLesson =
    lessons.find((l) => !completedIds.includes(l.id)) || lessons[0];
  const displayName = user ? user.name || user.username || (lang === "ar" ? "متعلّم" : "Learner") : (lang === "ar" ? "متعلّم" : "Learner");

  return (
    <div className="dashboard">
      {party && <Confetti />}
      <section className="hero">
        <div className="hero-text">
          <div className="creator-tag">elghashim</div>
          <h1>{lang === "ar" ? `يرحّب بك، ${displayName}` : `welcomes you, ${displayName}`} 🙂</h1>
          <p>{t(lang, "heroText", { n: totals.totalLessons, q: totals.totalQuestions })}</p>
          {nextLesson && (
            <a className="btn btn-primary" href={`#/lesson/${nextLesson.id}`}>
              {completedIds.length ? t(lang, "continue") : t(lang, "start")} ←
            </a>
          )}
        </div>
        <div className="hero-rings">
          <ProgressRing value={stats ? stats.accuracy : 0} label={t(lang, "accuracy")} />
        </div>
      </section>

      <section className="stat-grid">
        <StatCard icon="✅" label={t(lang, "statCompleted")} value={stats ? stats.completed : 0} color="#34d399" />
        <StatCard icon="⏳" label={t(lang, "statProgress")} value={stats ? stats.inProgress : 0} color="#f59e0b" />
        <StatCard icon="🎯" label={t(lang, "accuracy")} value={`${stats ? stats.accuracy : 0}%`} color="#6c8cff" />
        <StatCard icon="🔖" label={t(lang, "statBookmarks")} value={bookmarks.length} color="#a78bfa" />
        <StatCard icon="📝" label={t(lang, "statAttempts")} value={stats ? stats.attempts : 0} color="#f472b6" />
      </section>

      <section className="categories">
        <h2>{t(lang, "categories")}</h2>
        <div className="cat-grid">
          {categories.map((cat) => {
            const catLessons = lessons.filter((l) => l.category === cat.id);
            const done = catLessons.filter((l) => completedIds.includes(l.id)).length;
            return (
              <a key={cat.id} href="#/lessons" className="cat-card" style={{ borderTopColor: cat.color }}>
                <div className="cat-icon">{cat.icon}</div>
                <div className="cat-body">
                  <b>{cat.name}</b>
                  <small>{done}/{catLessons.length} {t(lang, "lessonsWord")}</small>
                  <div className="bar">
                    <div className="bar-fill" style={{ width: `${catLessons.length ? (done / catLessons.length) * 100 : 0}%`, background: cat.color }} />
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      </section>

      {inProgressIds.length > 0 && (
        <section className="continue">
          <h2>{t(lang, "continueTitle")}</h2>
          <div className="continue-list">
            {inProgressIds.slice(0, 3).map((id) => {
              const l = lessons.find((x) => x.id === id);
              if (!l) return null;
              return (
                <a key={id} href={`#/lesson/${id}`} className="continue-card">
                  <b>{l.title}</b>
                  <small>{l.summary}</small>
                </a>
              );
            })}
          </div>
        </section>
      )}

      <section className="exam-cta">
        <div className="exam-cta-inner">
          <div className="exam-cta-emoji">🏆</div>
          <div className="exam-cta-text">
            <h2>{lang === "ar" ? "جاهز للتحدّي؟" : "Ready for the challenge?"}</h2>
            <p>
              {lang === "ar"
                ? "الامتحان العملي: أسئلة من كل الدروس. اجتز 70% واكسب لقب المتعلّم المحترف!"
                : "Practical Exam: questions from all lessons. Score 70%+ to earn the Pro Learner title!"}
            </p>
          </div>
          <a className="btn btn-primary" href="#/exam">
            {lang === "ar" ? "ابدأ الامتحان" : "Start exam"} →
          </a>
        </div>
      </section>
    </div>
  );
}

function StatCard({ icon, label, value, color }) {
  return (
    <div className="stat-card" style={{ borderTopColor: color }}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-value" style={{ color }}>{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

function ProgressRing({ value, label }) {
  const r = 42;
  const c = 2 * Math.PI * r;
  const offset = c - (value / 100) * c;
  return (
    <div className="ring">
      <svg width="120" height="120">
        <circle cx="60" cy="60" r={r} className="ring-bg" />
        <circle cx="60" cy="60" r={r} className="ring-fill" strokeDasharray={c} strokeDashoffset={offset} />
      </svg>
      <div className="ring-label">
        <b>{value}%</b>
        <small>{label}</small>
      </div>
    </div>
  );
}