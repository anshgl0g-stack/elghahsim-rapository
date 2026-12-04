const API_BASE = import.meta.env.VITE_API_BASE || '/api';

class ApiClient {
  constructor() {
    this.baseURL = API_BASE;
    this.isOffline = typeof window !== 'undefined' && window.location.protocol === 'file:';
    this.offlineData = null;
  }

  async loadOfflineData() {
    if (this.offlineData) return this.offlineData;
    try {
      const res = await fetch('/offline-lessons.json');
      this.offlineData = await res.json();
    } catch {
      this.offlineData = { chapters: [], lessons: {}, quizzes: {} };
    }
    return this.offlineData;
  }

  async request(endpoint, options = {}) {
    if (this.isOffline) {
      return this.handleOfflineRequest(endpoint, options);
    }

    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      credentials: 'include',
      ...options
    };

    if (options.body && typeof options.body === 'object') {
      config.body = JSON.stringify(options.body);
    }

    try {
      const response = await fetch(url, config);
      const data = await response.json().catch(() => ({}));
      
      if (!response.ok) {
        throw { response: { data, status: response.status } };
      }
      return { data };
    } catch (error) {
      if (error.response) throw error;
      throw { response: { data: { error: 'Network error' }, status: 0 } };
    }
  }

  async handleOfflineRequest(endpoint, options) {
    const offline = await this.loadOfflineData();
    
    if (endpoint === '/api/chapters') {
      return { data: { chapters: offline.chapters } };
    }
    if (endpoint.startsWith('/api/chapters/') && endpoint.endsWith('/lessons')) {
      const chapterId = endpoint.split('/')[3];
      return { data: { lessons: offline.lessons[chapterId] || [] } };
    }
    if (endpoint.startsWith('/api/lessons/')) {
      const lessonId = endpoint.split('/')[3];
      return { data: { lesson: offline.lessons[lessonId] } };
    }
    if (endpoint.startsWith('/api/quiz/')) {
      const lessonId = endpoint.split('/')[2];
      return { data: { questions: offline.quizzes[lessonId] || [] } };
    }
    if (endpoint === '/api/auth/me') {
      const user = JSON.parse(localStorage.getItem('elghashim_offline_user') || 'null');
      return { data: user };
    }
    if (endpoint === '/api/auth/login' && options.method === 'POST') {
      const users = JSON.parse(localStorage.getItem('elghashim_offline_users') || '[]');
      const { username, password } = JSON.parse(options.body);
      const user = users.find(u => u.username === username && u.password === password);
      if (user) {
        const { password: _, ...safeUser } = user;
        localStorage.setItem('elghashim_offline_user', JSON.stringify(safeUser));
        return { data: { user: safeUser } };
      }
      throw { response: { data: { error: 'Invalid credentials' }, status: 401 } };
    }
    if (endpoint === '/api/auth/register' && options.method === 'POST') {
      const users = JSON.parse(localStorage.getItem('elghashim_offline_users') || '[]');
      const newUser = JSON.parse(options.body);
      if (users.find(u => u.username === newUser.username)) {
        throw { response: { data: { error: 'Username taken' }, status: 400 } };
      }
      if (users.find(u => u.email === newUser.email)) {
        throw { response: { data: { error: 'Email taken' }, status: 400 } };
      }
      const user = { ...newUser, id: Date.now(), hearts: 10, streak_count: 0, role: 'user' };
      users.push(user);
      localStorage.setItem('elghashim_offline_users', JSON.stringify(users));
      const { password: _, ...safeUser } = user;
      localStorage.setItem('elghashim_offline_user', JSON.stringify(safeUser));
      return { data: { user: safeUser } };
    }
    if (endpoint === '/api/auth/logout') {
      localStorage.removeItem('elghashim_offline_user');
      return { data: { success: true } };
    }
    if (endpoint === '/api/user/hearts') {
      const user = JSON.parse(localStorage.getItem('elghashim_offline_user') || '{}');
      return { data: { hearts: user.hearts || 10, streak_count: user.streak_count || 0, last_study_date: user.last_study_date } };
    }
    if (endpoint === '/api/user/hearts/consume' && options.method === 'POST') {
      const user = JSON.parse(localStorage.getItem('elghashim_offline_user') || '{}');
      if (user.hearts > 0) user.hearts--;
      localStorage.setItem('elghashim_offline_user', JSON.stringify(user));
      return { data: { success: true } };
    }
    if (endpoint === '/api/user/hearts/refill' && options.method === 'POST') {
      const user = JSON.parse(localStorage.getItem('elghashim_offline_user') || '{}');
      user.hearts = 10;
      localStorage.setItem('elghashim_offline_user', JSON.stringify(user));
      return { data: { success: true } };
    }
    if (endpoint === '/api/user/lesson-complete' && options.method === 'POST') {
      const user = JSON.parse(localStorage.getItem('elghashim_offline_user') || '{}');
      const today = new Date().toISOString().split('T')[0];
      if (user.last_study_date !== today) {
        user.streak_count = (user.streak_count || 0) + 1;
        user.last_study_date = today;
        localStorage.setItem('elghashim_offline_user', JSON.stringify(user));
      }
      return { data: { streak_count: user.streak_count, last_study_date: user.last_study_date } };
    }
    
    return { data: {} };
  }

  get(endpoint) {
    return this.request(endpoint, { method: 'GET' });
  }

  post(endpoint, body) {
    return this.request(endpoint, { method: 'POST', body });
  }

  put(endpoint, body) {
    return this.request(endpoint, { method: 'PUT', body });
  }

  delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }
}

export const api = new ApiClient();