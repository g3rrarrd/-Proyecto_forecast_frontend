// services/api.ts
import axios from 'axios';
import type {
  ForecastResultResponse,
  ForecastRunRequest,
  TaskStatusResponse,
  DatasetUploadResponse,
  Dataset,
  DashboardSummaryResponse,
  NLPAnalyzeRequest,
  NLPAnalyzeResponse,
  UserRegister,
  UserLogin,
  TokenResponse,
  UserResponse,
} from '../types/forecast';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// Crear instancia de axios con configuración base
export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar token de autenticación
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// =====================
// Auth API
// =====================
export const authAPI = {
  register: async (data: UserRegister): Promise<UserResponse> => {
    const response = await api.post<UserResponse>('/auth/register', data);
    return response.data;
  },

  login: async (data: UserLogin): Promise<TokenResponse> => {
    const response = await api.post<TokenResponse>('/auth/login', data);
    if (response.data.access_token) {
      localStorage.setItem('access_token', response.data.access_token);
    }
    return response.data;
  },

  getMe: async (): Promise<UserResponse | null> => {
    try {
      const response = await api.get<UserResponse>('/auth/me');
      return response.data;
    } catch (error) {
      return null;
    }
  },

  logout: () => {
    localStorage.removeItem('access_token');
  },
};

// =====================
// Datasets API
// =====================
export const datasetsAPI = {
  upload: async (file: File): Promise<DatasetUploadResponse> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post<DatasetUploadResponse>('/datasets/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  },

  list: async (): Promise<Dataset[]> => {
    const response = await api.get<Dataset[]>('/datasets');
    return response.data;
  },

  getById: async (id: number): Promise<Dataset> => {
    const response = await api.get<Dataset>(`/datasets/${id}`);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/datasets/${id}`);
  },
};

// =====================
// Forecast API
// =====================
export const forecastAPI = {
  run: async (data: ForecastRunRequest): Promise<ForecastResultResponse> => {
    const response = await api.post<ForecastResultResponse>('/forecast/run', data);
    return response.data;
  },

  getById: async (id: number): Promise<ForecastResultResponse> => {
    const response = await api.get<ForecastResultResponse>(`/forecast/${id}`);
    return response.data;
  },

  getStatus: async (id: number): Promise<TaskStatusResponse> => {
    const response = await api.get<TaskStatusResponse>(`/forecast/${id}/status`);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/forecast/${id}`);
  },
};

// =====================
// Dashboard API
// =====================
export const dashboardAPI = {
  getSummary: async (): Promise<DashboardSummaryResponse> => {
    const response = await api.get<DashboardSummaryResponse>('/dashboard/summary');
    return response.data;
  },
};

// =====================
// NLP API
// =====================
export const nlpAPI = {
  analyze: async (data: NLPAnalyzeRequest): Promise<NLPAnalyzeResponse> => {
    const response = await api.post<NLPAnalyzeResponse>('/nlp/analyze', data);
    return response.data;
  },

  health: async (): Promise<{ status: string; service: string; model?: string }> => {
    const response = await api.get('/nlp/health');
    return response.data;
  },
};

// =====================
// Health Check
// =====================
export const healthAPI = {
  check: async (): Promise<{ name: string; version: string }> => {
    const response = await api.get('/');
    return response.data;
  },

  health: async (): Promise<{ status: string }> => {
    const response = await api.get('/health');
    return response.data;
  },
};

export default api;
