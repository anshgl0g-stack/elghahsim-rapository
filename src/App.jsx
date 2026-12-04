import React, { Suspense, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AuthProvider, useAuth } from './context/AuthContext';
import { HeartsProvider } from './context/HeartsContext';
import { ThemeProvider } from './context/ThemeContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import Chapters from './pages/Chapters';
import LessonView from './pages/LessonView';
import Quiz from './pages/Quiz';
import Exam from './pages/Exam';
import Games from './pages/Games';
import TerminalLab from './pages/TerminalLab';
import Simulator from './pages/Simulator';
import Review from './pages/Review';
import Tracks from './pages/Tracks';
import Profile from './pages/Profile';
import Admin from './pages/Admin';
import NotFound from './pages/NotFound';
import Loading from './components/Loading';
import PrivateRoute from './components/PrivateRoute';
import AdminRoute from './components/AdminRoute';

function AppRoutes() {
  const { t } = useTranslation();
  
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<PrivateRoute><Layout /></PrivateRoute>}>
        <Route path="/" element={<Home />} />
        <Route path="/chapters" element={<Chapters />} />
        <Route path="/chapters/:chapterId/lessons/:lessonId" element={<LessonView />} />
        <Route path="/quiz/:lessonId" element={<Quiz />} />
        <Route path="/exam" element={<Exam />} />
        <Route path="/games" element={<Games />} />
        <Route path="/terminal" element={<TerminalLab />} />
        <Route path="/simulator" element={<Simulator />} />
        <Route path="/review" element={<Review />} />
        <Route path="/tracks" element={<Tracks />} />
        <Route path="/profile" element={<Profile />} />
        <Route element={<AdminRoute><Admin /></AdminRoute>} path="/admin" />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function App() {
  const { i18n } = useTranslation();
  const [dir, setDir] = React.useState('rtl');
  
  useEffect(() => {
    const updateDir = () => {
      setDir(i18n.language === 'ar' ? 'rtl' : 'ltr');
      document.documentElement.dir = i18n.language === 'ar' ? 'rtl' : 'ltr';
      document.documentElement.lang = i18n.language;
    };
    updateDir();
    i18n.on('languageChanged', updateDir);
    return () => i18n.off('languageChanged', updateDir);
  }, [i18n]);
  
  return (
    <ThemeProvider>
      <AuthProvider>
        <HeartsProvider>
          <AppRoutes />
        </HeartsProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;