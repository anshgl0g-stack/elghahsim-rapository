// Copyright (c) 2026 elghashim. All rights reserved. See LICENSE.
import React, { useEffect, useState, useCallback, Suspense } from "react";
import { api, setLang, getLang } from "./api.js";
import { t } from "./i18n.js";
import Login from "./components/Login.jsx";
import Layout from "./components/Layout.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import LessonView from "./pages/LessonView.jsx";
import QuizView from "./pages/QuizView.jsx";
import ExamPage from "./pages/ExamPage.jsx";
import ProgressPage from "./pages/ProgressPage.jsx";
import AdminPage from "./pages/AdminPage.jsx";
import ChaptersPage from "./pages/ChaptersPage.jsx";
import GamesPage from "./pages/GamesPage.jsx";
import TerminalLab from "./pages/TerminalLab.jsx";
import AccountPage from "./pages/AccountPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import PremiumPage from "./pages/PremiumPage.jsx";
import OfflinePage from "./pages/OfflinePage.jsx";
import NotFound from "./pages/NotFound.jsx";
import AboutPage from "./pages/AboutPage.jsx";
import ContactPage from "./pages/ContactPage.jsx";

function useHashRoute() {
  const [hash, setHash] = useState(window.location.hash || "#/");
  useEffect(() => { const onHash = () => setHash(window.location.hash || "#/"); window.addEventListener("hashchange", onHash); return () => window.removeEventListener("hashchange", onHash); }, []);
  return hash;
}

export default function App() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [progress, setProgress] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [toast, setToast] = useState(null);
  const [lang, setLangState] = useState(getLang());
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "dark");
  const hash = useHashRoute();

  const notify = useCallback((msg) => { setToast(msg); setTimeout(() => setToast(null), 3000); }, []);
  const refresh = useCallback(async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const me = await api.me();
      setUser(me.user);
      setStats(me.stats || null);
      if (me.user) {
        const [p, l] = await Promise.all([api.progress(), api.lessons()]);
        setProgress(p.progress || []); setLessons(l.lessons || []);
      } else { setProgress([]); setLessons([]); }
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { refresh(); }, []);
  useEffect(() => { document.documentElement.lang = lang; document.documentElement.dir = lang === "ar" ? "rtl" : "ltr"; if (user) refresh(true); }, [lang]);
  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem("theme", theme); }, [theme]);

  const toggleLang = () => { const next = lang === "ar" ? "en" : "ar"; setLang(next); setLangState(next); };
  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));
  const handleLogout = async () => { await api.logout(); setUser(null); setStats(null); setProgress([]); window.location.hash = "#/"; };

  if (loading) return <div className="loading-screen"><div className="spinner" /><p>...</p></div>;
  if (!user) {
    if (hash.startsWith("#/register")) {
      return <RegisterPage onDone={() => { window.location.hash = "#/"; refresh(); }} api={api} lang={lang} toggleLang={toggleLang} />;
    }
    return <Login onLogin={() => refresh()} api={api} lang={lang} toggleLang={toggleLang} />;
  }

  const isAdmin = user?.username === "elghashim" || user?.role === "admin";

  const completedSet = new Set((progress || []).filter((p) => p.status === "completed").map((p) => p.lesson_id));
  const unlockedSet = new Set();
  (lessons || []).forEach((l, i) => {
    if (i === 0 || completedSet.has(lessons[i - 1].id)) unlockedSet.add(l.id);
  });

  let page;
  if (hash.startsWith("#/lesson/")) {
    const id = hash.replace("#/lesson/", "").split("?")[0];
    page = <LessonView lessonId={id} api={api} lang={lang} notify={notify} onStats={() => refresh(true)} unlocked={unlockedSet.has(id)} />;
  } else if (hash.startsWith("#/quiz/")) {
    const raw = hash.replace("#/quiz/", ""); const [idPart, qs] = raw.split("?"); const params = new URLSearchParams(qs || "");
    page = <QuizView lessonId={idPart} count={parseInt(params.get("count"),10)||null} api={api} lang={lang} notify={notify} onStats={() => refresh(true)} />;
  } else if (hash.startsWith("#/chapters")) page = <ChaptersPage lessons={lessons} progress={progress} lang={lang} unlockedSet={unlockedSet} />;
  else if (hash.startsWith("#/games")) page = <GamesPage lang={lang} progress={progress} api={api} notify={notify} />;
  else if (hash.startsWith("#/terminal")) page = <TerminalLab lang={lang} />;
  else if (hash.startsWith("#/account")) page = <AccountPage user={user} api={api} lang={lang} onLogout={handleLogout} onSaved={() => refresh(true)} notify={notify} />;
  else if (hash.startsWith("#/progress")) page = <ProgressPage stats={stats} progress={progress} lang={lang} />;
  else if (hash.startsWith("#/exam")) page = <ExamPage api={api} notify={notify} lang={lang} onStats={() => refresh(true)} />;
  else if (hash.startsWith("#/admin")) page = isAdmin ? <AdminPage api={api} lang={lang} user={user} /> : <Dashboard stats={stats} progress={progress} lessons={lessons} lang={lang} />;
  else if (hash.startsWith("#/premium")) page = <PremiumPage user={user} lang={lang} />;
  else if (hash.startsWith("#/offline")) page = user?.is_premium ? <OfflinePage user={user} lang={lang} /> : <Dashboard stats={stats} progress={progress} lessons={lessons} lang={lang} />;
  else if (hash.startsWith("#/about")) page = <AboutPage lang={lang} />;
  else if (hash.startsWith("#/contact")) page = <ContactPage lang={lang} />;
  else page = <NotFound />;

  return (
    <Layout user={user} stats={stats} onLogout={handleLogout} lang={lang} toggleLang={toggleLang} isAdmin={isAdmin} theme={theme} toggleTheme={toggleTheme}>
      <Suspense fallback={<div className="loading-screen"><div className="spinner" /><p>...</p></div>}>
        {page}
      </Suspense>
      {toast && <div className="toast">{toast}</div>}
    </Layout>
  );
}
