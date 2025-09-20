import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NODE_ENV === 'development' ? 'http://localhost:5000/api' : '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      // Redirect to login if needed
    }
    return Promise.reject(error);
  }
);

export const resourceAPI = {
  // Get all resources with filters
  getResources: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const response = await api.get(`/resources?${queryString}`);
    return response.data;
  },

  // Get single resource
  getResource: async (id) => {
    const response = await api.get(`/resources/${id}`);
    return response.data;
  },

  // Get categories
  getCategories: async () => {
    const response = await api.get('/resources/categories');
    return response.data;
  },

  // Get tags
  getTags: async () => {
    const response = await api.get('/resources/tags');
    return response.data;
  },

  // Toggle favorite
  toggleFavorite: async (id) => {
    const response = await api.post(`/resources/${id}/favorite`);
    return response.data;
  },

  // Rate resource
  rateResource: async (id, rating) => {
    const response = await api.post(`/resources/${id}/rate`, { rating });
    return response.data;
  },

  // Get user favorites
  getUserFavorites: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const response = await api.get(`/resources/user/favorites?${queryString}`);
    return response.data;
  },

  // Create resource (admin only)
  createResource: async (resourceData) => {
    const response = await api.post('/resources', resourceData);
    return response.data;
  }
};

export const recommendationAPI = {
  // Get AI-powered recommendations
  getAIRecommendations: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const response = await api.get(`/recommendations/ai?${queryString}`);
    return response.data;
  },

  // Get personalized recommendations (alias for AI recommendations)
  getRecommendations: async (params = {}) => {
    return await recommendationAPI.getAIRecommendations(params);
  },

  // Get similar resources
  getSimilarResources: async (resourceId, limit = 5) => {
    const response = await api.get(`/recommendations/similar/${resourceId}?limit=${limit}`);
    return response.data;
  },

  // Get trending resources
  getTrending: async (limit = 10) => {
    const response = await api.get(`/recommendations/trending?limit=${limit}`);
    return response.data;
  },

  // Get user profile insights
  getUserProfile: async (userId) => {
    const response = await api.get(`/recommendations/profile?userId=${userId}`);
    return response.data;
  }
};

export default api;