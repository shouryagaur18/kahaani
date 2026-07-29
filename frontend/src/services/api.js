import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor to inject JWT token into authorization header
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('kahaani_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => Promise.reject(error));

// Auth Services
export const authService = {
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    if (response.data.token) {
      localStorage.setItem('kahaani_token', response.data.token);
      localStorage.setItem('kahaani_user', JSON.stringify(response.data.user));
    }
    return response.data;
  },
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    if (response.data.token) {
      localStorage.setItem('kahaani_token', response.data.token);
      localStorage.setItem('kahaani_user', JSON.stringify(response.data.user));
    }
    return response.data;
  },
  getMe: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },
  updateProfile: async (formData) => {
    const response = await api.put('/auth/profile', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    if (response.data.user) {
      localStorage.setItem('kahaani_user', JSON.stringify(response.data.user));
    }
    return response.data;
  },
  changePassword: async (passwords) => {
    const response = await api.put('/auth/change-password', passwords);
    return response.data;
  },
  forgotPassword: async (email) => {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
  },
  logout: () => {
    localStorage.removeItem('kahaani_token');
    localStorage.removeItem('kahaani_user');
  }
};

// Story Services
export const storyService = {
  getAllStories: async (params = {}) => {
    const response = await api.get('/stories', { params });
    return response.data;
  },
  getHomeSections: async () => {
    const response = await api.get('/stories/home');
    return response.data;
  },
  getStoryById: async (id) => {
    const response = await api.get(`/stories/${id}`);
    return response.data;
  },
  createStory: async (formData) => {
    const response = await api.post('/stories', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },
  updateStory: async (id, formData) => {
    const response = await api.put(`/stories/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },
  deleteStory: async (id) => {
    const response = await api.delete(`/stories/${id}`);
    return response.data;
  },
  toggleLike: async (id) => {
    const response = await api.post(`/stories/${id}/like`);
    return response.data;
  },
  toggleBookmark: async (id) => {
    const response = await api.post(`/stories/${id}/bookmark`);
    return response.data;
  }
};

// Categories & Moods
export const metadataService = {
  getCategories: async () => {
    const response = await api.get('/categories');
    return response.data;
  },
  getMoods: async () => {
    const response = await api.get('/moods');
    return response.data;
  }
};

// Comments
export const commentService = {
  getByStory: async (storyId) => {
    const response = await api.get(`/comments/story/${storyId}`);
    return response.data;
  },
  addComment: async (data) => {
    const response = await api.post('/comments', data);
    return response.data;
  },
  editComment: async (id, content) => {
    const response = await api.put(`/comments/${id}`, { content });
    return response.data;
  },
  deleteComment: async (id) => {
    const response = await api.delete(`/comments/${id}`);
    return response.data;
  }
};

// Story Map Service
export const mapService = {
  getMappedStories: async (region) => {
    const response = await api.get('/map/stories', { params: { region } });
    return response.data;
  }
};

// AI Features Service
export const aiService = {
  getTitleSuggestions: async (topic, category, draftContent) => {
    const response = await api.post('/ai/title-suggestions', { topic, category, draftContent });
    return response.data;
  },
  improveGrammar: async (text) => {
    const response = await api.post('/ai/improve-grammar', { text });
    return response.data;
  },
  generateSummary: async (content) => {
    const response = await api.post('/ai/summary', { content });
    return response.data;
  },
  detectMood: async (content) => {
    const response = await api.post('/ai/detect-mood', { content });
    return response.data;
  }
};

// User Profile & Bookmarks
export const userService = {
  getUserProfile: async (username) => {
    const response = await api.get(`/users/${username}`);
    return response.data;
  },
  getSavedBookmarks: async () => {
    const response = await api.get('/users/saved');
    return response.data;
  },
  getUserDrafts: async () => {
    const response = await api.get('/users/drafts');
    return response.data;
  }
};

// Admin Service
export const adminService = {
  getStats: async () => {
    const response = await api.get('/admin/stats');
    return response.data;
  },
  getUsers: async () => {
    const response = await api.get('/admin/users');
    return response.data;
  },
  updateUserRole: async (userId, role) => {
    const response = await api.put(`/admin/users/${userId}/role`, { role });
    return response.data;
  },
  deleteUser: async (userId) => {
    const response = await api.delete(`/admin/users/${userId}`);
    return response.data;
  },
  toggleFeatureStory: async (storyId) => {
    const response = await api.put(`/admin/stories/${storyId}/feature`);
    return response.data;
  }
};

// Notifications Service
export const notificationService = {
  getNotifications: async () => {
    const response = await api.get('/notifications');
    return response.data;
  },
  markAsRead: async (id) => {
    const response = await api.put(`/notifications/${id}/read`);
    return response.data;
  }
};

export default api;
