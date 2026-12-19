const API = import.meta.env.VITE_API_URL || "";

export function getStoredPreference(key, fallback) {
  try {
    return localStorage.getItem(key) || fallback;
  } catch (error) {
    console.warn(`Unable to read localStorage preference "${key}".`, error);
    return fallback;
  }
}

export function setStoredPreference(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (error) {
    console.warn(`Unable to save localStorage preference "${key}".`, error);
  }
}

let LANG = getStoredPreference("lang", "ar");
export function setLang(l) {
  LANG = l;
  setStoredPreference("lang", l);
}
export function getLang() {
  return LANG;
}

async function request(path, options = {}) {
  const sep = path.includes("?") ? "&" : "?";
  const url = `${API}${path}${sep}lang=${LANG}`;
  const res = await fetch(url, {
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    let msg = `HTTP ${res.status}`;
    try {
      const j = await res.json();
      msg = j.error || msg;
    } catch {}
    throw new Error(msg);
  }
  return res.json();
}

export const api = {
  me: () => request("/api/me"),
  achievements: () => request("/api/achievements"),
  categories: () => request("/api/categories"),
  lessons: () => request("/api/lessons"),
  lesson: (id) => request(`/api/lessons/${id}`),
  quiz: (id, count) =>
    request(`/api/lessons/${id}/quiz${count ? `?count=${count}` : ""}`),
  progress: () => request("/api/progress"),
  saveProgress: (id, data) =>
    request(`/api/progress/${id}`, { method: "POST", body: JSON.stringify(data) }),
  submitQuiz: (id, answers, meta = {}) =>
    request(`/api/quiz/${id}/submit`, {
      method: "POST",
      body: JSON.stringify({ answers, ...meta }),
    }),
  bookmarks: () => request("/api/bookmarks"),
  toggleBookmark: (id) =>
    request(`/api/bookmarks/${id}`, { method: "POST" }),
  stats: () => request("/api/stats"),
  hearts: () => request("/api/hearts"),
  updateAccount: (data) =>
    request("/api/account/update", { method: "POST", body: JSON.stringify(data) }),
  practiceQuestion: (lessonId) =>
    request(`/api/practice/question${lessonId ? `?lessonId=${encodeURIComponent(lessonId)}` : ""}`),
  practiceCheck: (lessonId, questionId, selected) =>
    request("/api/practice/check", {
      method: "POST",
      body: JSON.stringify({ lessonId, questionId, selected }),
    }),
  exam: (count) => request(`/api/exam${count ? `?count=${count}` : ""}`),
  submitExam: (answers, meta = {}) =>
    request("/api/exam/submit", {
      method: "POST",
      body: JSON.stringify({ answers, ...meta }),
    }),
  adminUsers: () => request("/api/admin/users"),
  adminLogs: (limit) => request(`/api/admin/logs${limit ? `?limit=${limit}` : ""}`),
  logout: () => request("/api/auth/logout", { method: "POST" }),
  register: (username, password, name) =>
    request("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ username, password, name }),
    }),
  login: (username, password) =>
    request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password },
      ),
    }),
};