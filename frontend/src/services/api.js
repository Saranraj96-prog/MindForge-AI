import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// --- JWT Auth Interceptor ---
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('mindforge_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 globally — clear token and reload
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const isAuthRoute = error.config?.url?.includes('/auth/');
      if (!isAuthRoute) {
        localStorage.removeItem('mindforge_token');
        localStorage.removeItem('mindforge_user');
      }
    }
    return Promise.reject(error);
  }
);

// --- Auth API ---
export const authApi = {
  register: async (username, email, password, full_name = '') => {
    const res = await api.post('/auth/register', { username, email, password, full_name });
    return res.data;
  },

  login: async (username, password) => {
    const res = await api.post('/auth/login', { username, password });
    return res.data;
  },

  getMe: async () => {
    const res = await api.get('/auth/me');
    return res.data;
  },

  verify: async () => {
    const res = await api.post('/auth/verify');
    return res.data;
  },

  logout: async () => {
    await api.post('/auth/logout').catch(() => {});
    localStorage.removeItem('mindforge_token');
    localStorage.removeItem('mindforge_user');
  }
};

// --- Learning API ---
export const learningApi = {
  startJourney: async (topic, notes_text = null) => {
    const res = await api.post('/learning/start', { topic, notes_text });
    return res.data;
  },

  uploadAndStart: async (topic, file) => {
    const formData = new FormData();
    formData.append('topic', topic);
    if (file) {
      formData.append('file', file);
    }
    const res = await api.post('/learning/upload-and-start', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data;
  },

  getJourney: async (learning_id) => {
    const res = await api.get(`/learning/${learning_id}`);
    return res.data;
  },

  getUnitContent: async (learning_id, unit_id) => {
    const res = await api.get(`/learning/${learning_id}/unit/${unit_id}`);
    return res.data;
  },

  completeUnit: async (learning_id, unit_id, duration_seconds = 180) => {
    const res = await api.post(`/learning/${learning_id}/unit/${unit_id}/complete?duration_seconds=${duration_seconds}`);
    return res.data;
  },

  getMindmap: async (learning_id) => {
    const res = await api.get(`/learning/${learning_id}/mindmap`);
    return res.data;
  }
};

export const documentApi = {
  getDocuments: async (query = '') => {
    const res = await api.get(`/documents${query ? `?query=${encodeURIComponent(query)}` : ''}`);
    return res.data;
  },

  getDocumentById: async (doc_id) => {
    const res = await api.get(`/documents/${doc_id}`);
    return res.data;
  },

  uploadDocument: async (file, category = 'General Studies') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', category);
    const res = await api.post('/documents/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data;
  },

  getMindmap: async (doc_id) => {
    const res = await api.get(`/documents/${doc_id}/mindmap`);
    return res.data;
  }
};

export const practiceApi = {
  getMaterials: async (doc_id) => {
    const res = await api.get(`/practice/${doc_id}`);
    return res.data;
  },

  submitQuiz: async (doc_id, score, total, answers, topic = 'General') => {
    const res = await api.post('/practice/submit', { doc_id, score, total, answers, topic });
    return res.data;
  }
};

export const oralPracticeApi = {
  getTopics: async (learning_id) => {
    const res = await api.get(`/oral/topics/${learning_id}`);
    return res.data;
  },

  generateQuestion: async (learning_id, unit_id = null, subtopic_id = null, difficulty = 'Medium', unit_content_text = null) => {
    const res = await api.post('/oral/question', { learning_id, unit_id, subtopic_id, difficulty, unit_content_text });
    return res.data;
  },

  evaluateAnswer: async (learning_id, question_data, transcript) => {
    const res = await api.post('/oral/evaluate', { learning_id, question_data, transcript });
    return res.data;
  },

  transcribeAudio: async (audioBlob, filename = 'speech.webm', mimeType = 'audio/webm') => {
    const formData = new FormData();
    formData.append('file', audioBlob, filename);
    formData.append('content_type', mimeType);
    const res = await api.post('/oral/transcribe', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data;
  }
};

export const tutorApi = {
  chat: async (query, learning_id = null, unit_id = null, chat_history = []) => {
    const res = await api.post('/tutor/chat', { learning_id, unit_id, query, chat_history });
    return res.data;
  }
};

export const progressApi = {
  getProgress: async (learning_id) => {
    const res = await api.get(`/progress/${learning_id}`);
    return res.data;
  },

  exportCSVUrl: (learning_id) => `${API_BASE_URL}/progress/export/csv/${learning_id}`
};

export default api;
