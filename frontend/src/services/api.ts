import axios, { AxiosResponse } from 'axios';
import { User, Store, Rating, RegisterData, LoginData, DashboardMetrics, ApiResponse } from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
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

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: async (data: LoginData): Promise<{ token: string; user: User }> => {
    const response: AxiosResponse<{ token: string; user: User }> = await api.post('/auth/login', data);
    return response.data;
  },

  register: async (data: RegisterData): Promise<{ token: string; user: User }> => {
    const response: AxiosResponse<{ token: string; user: User }> = await api.post('/auth/register', data);
    return response.data;
  },

  getMe: async (): Promise<{ user: User }> => {
    const response: AxiosResponse<{ user: User }> = await api.get('/auth/me');
    return response.data;
  },

  changePassword: async (data: { currentPassword: string; newPassword: string }): Promise<ApiResponse> => {
    const response: AxiosResponse<ApiResponse> = await api.put('/auth/change-password', data);
    return response.data;
  },
};

// Users API
export const usersAPI = {
  getAll: async (): Promise<User[]> => {
    const response: AxiosResponse<User[]> = await api.get('/users');
    return response.data;
  },

  create: async (data: Omit<User, 'id' | 'created_at'> & { password: string }): Promise<{ user: User }> => {
    const response: AxiosResponse<{ user: User }> = await api.post('/users', data);
    return response.data;
  },

  update: async (id: number, data: Partial<Omit<User, 'id' | 'created_at'>>): Promise<{ user: User }> => {
    const response: AxiosResponse<{ user: User }> = await api.put(`/users/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<ApiResponse> => {
    const response: AxiosResponse<ApiResponse> = await api.delete(`/users/${id}`);
    return response.data;
  },
};

// Stores API
export const storesAPI = {
  getAll: async (): Promise<Store[]> => {
    const response: AxiosResponse<Store[]> = await api.get('/stores');
    return response.data;
  },

  create: async (data: Omit<Store, 'id' | 'created_at' | 'average_rating' | 'rating_count'>): Promise<{ store: Store }> => {
    const response: AxiosResponse<{ store: Store }> = await api.post('/stores', data);
    return response.data;
  },

  update: async (id: number, data: Partial<Omit<Store, 'id' | 'created_at' | 'average_rating' | 'rating_count'>>): Promise<{ store: Store }> => {
    const response: AxiosResponse<{ store: Store }> = await api.put(`/stores/${id}`, data);
    return response.data;
  },

  getMyStores: async (): Promise<Store[]> => {
    const response: AxiosResponse<Store[]> = await api.get('/stores/my-stores');
    return response.data;
  },

  getRatings: async (storeId: number): Promise<(Rating & { user_name: string })[]> => {
    const response: AxiosResponse<(Rating & { user_name: string })[]> = await api.get(`/stores/${storeId}/ratings`);
    return response.data;
  },
};

// Ratings API
export const ratingsAPI = {
  createOrUpdate: async (data: { store_id: number; rating: number }): Promise<{ rating: Rating }> => {
    const response: AxiosResponse<{ rating: Rating }> = await api.post('/ratings', data);
    return response.data;
  },

  getMyRatings: async (): Promise<(Rating & { store_name: string })[]> => {
    const response: AxiosResponse<(Rating & { store_name: string })[]> = await api.get('/ratings/my-ratings');
    return response.data;
  },
};

// Dashboard API
export const dashboardAPI = {
  getMetrics: async (): Promise<DashboardMetrics> => {
    const response: AxiosResponse<DashboardMetrics> = await api.get('/dashboard/metrics');
    return response.data;
  },
};

export default api;
