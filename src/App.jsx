import React, { useEffect, useState, useCallback } from "react";
import { api, setLang, getLang } from "./api.js";
import { t } from "./i18n.js";
import Login from "./components/Login.jsx";
import Layout from "./components/Layout.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import LessonList from "./pages/LessonList.jsx";
import LessonView from "./pages/LessonView.jsx";
import QuizView from "./pages/QuizView.jsx";
import ExamPage from "./pages/ExamPage.jsx";
import ProgressPage from "./pages/ProgressPage.jsx";
import AdminPage from "./pages/AdminPage.jsx";

function useHashRoute() {
  const [hash, setHash] = useState(window.location.hash || "#/");
  useEffect(() => {
    const onHash = () => setHash(window.location.hash || "#/");
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  return hash;
}

export default function App() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [progress, setProgress] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [toast, setToast] = useState(null);
  const [lang, setLangState] = useState(getLang());
  const hash = useHashRoute();

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const me = await api.me();
      setUser(me.user);
      if (me.user) {
        setStats(me.stats);
        const [p, b] = await Promise.all([api.progress(), api.bookmarks()]);
        setProgress(p.progress);
        setBookmarks(b.bookmarks);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    if (user) refresh();
  }, [lang]);

  const toggleLang = () => {
    const next = lang === "ar" ? "en" : "ar";
    setLang(next);
    setLangState(next);
  };

  const handleLogin = async () => {
    await refresh();
  };

  const handleLogout = async () => {
    await api.logout();
    setUser(null);
    setStats(null);
    setProgress([]);
    setBookmarks([]);
    window.location.hash = "#/";
    notify(t(lang, "loggedOut"));
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>{t(lang, "loading")}</p>
      </div>
    );
  }

  if (!user) {
    return (
      <Login
        onLogin={handleLogin}
        googleUrl={api.googleUrl()}
        api={api}
        notify={notify}
        lang={lang}
        toggleLang={toggleLang}
      />
    );
  }

  const progressMap = Object.fromEntries(progress.map((p) => [p.lesson_id, p]));
  const isAdmin = user?.username === "elghashim" || user?.role === "admin";

  let page;
  if (hash.startsWith("#/lesson/")) {
    const id = hash.replace("#/lesson/", "");
    page = <LessonView id={id} progress={progressMap[id]} api={api} notify={notify} onUpdate={refresh} lang={lang} />;
  } else if (hash.startsWith("#/quiz/")) {
    const id = hash.replace("#/quiz/", "");
    page = <QuizView id={id} api={api} notify={notify} onUpdate={refresh} lang={lang} />;
  } else if (hash.startsWith("#/lessons")) {
    page = <LessonList progress={progressMap} bookmarks={bookmarks} lang={lang} />;
  } else if (hash.startsWith("#/progress")) {
    page = <ProgressPage stats={stats} progress={progress} lang={lang} />;
  } else if (hash.startsWith("#/exam")) {
    page = <ExamPage api={api} notify={notify} lang={lang} stats={stats} />;
  } else if (hash.startsWith("#/admin")) {
    page = isAdmin ? <AdminPage api={api} lang={lang} user={user} /> : <Dashboard stats={stats} progress={progressMap} bookmarks={bookmarks} user={user} lang={lang} />;
  } else {
    page = <Dashboard stats={stats} progress={progressMap} bookmarks={bookmarks} user={user} lang={lang} />;
  }

  return (
    <Layout user={user} stats={stats} onLogout={handleLogout} notify={notify} lang={lang} toggleLang={toggleLang} isAdmin={isAdmin}>
      {page}
      {toast && <div className="toast">{toast}</div>}
    </Layout>
  );
}
