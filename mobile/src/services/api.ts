import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

import { tokenStorage } from './tokenStorage';

/**
 * Resolves the Rails API base URL across Expo Go, iOS Simulator, Android Emulator, and Web.
 * Override anytime via EXPO_PUBLIC_API_URL in mobile/.env.
 */
export function getApiBaseUrl(): string {
  const envUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (envUrl) {
    return envUrl.replace(/\/+$/, '');
  }

  const hostUri =
    Constants.expoConfig?.hostUri ??
    (Constants as unknown as { manifest2?: { extra?: { expoGo?: { debuggerHost?: string } } } })
      .manifest2?.extra?.expoGo?.debuggerHost;

  if (hostUri) {
    const host = hostUri.split(':')[0];
    if (host && host !== 'localhost' && host !== '127.0.0.1') {
      return `http://${host}:3001`;
    }
  }

  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:3001';
  }

  return 'http://localhost:3001';
}

export const API_BASE_URL = getApiBaseUrl();

export function resolveMediaUrl(url?: string | null): string | undefined {
  if (!url) return undefined;
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  const normalized = url.startsWith('/') ? url : `/${url}`;
  return `${API_BASE_URL}${normalized}`;
}

const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const token = await tokenStorage.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const isAuthRequest = error.config?.url?.includes('/auth/');
    if (error.response?.status === 401 && !isAuthRequest) {
      await tokenStorage.clear();
    }

    const data = error.response?.data;
    if (data) {
      const detailsMsg = Array.isArray(data.details)
        ? data.details.join(', ')
        : data.details
          ? String(data.details)
          : '';

      const message = detailsMsg
        ? data.error
          ? `${data.error}: ${detailsMsg}`
          : detailsMsg
        : data.error || data.message || error.message;

      error.extractedMessage = message;
    } else {
      error.extractedMessage =
        error.code === 'ECONNABORTED'
          ? 'Request timed out. Check your connection to the Ayoj backend.'
          : 'Unable to reach Ayoj server. Ensure Rails API is running on port 3001.';
    }

    return Promise.reject(error);
  }
);

export const apiService = {
  auth: {
    login: (email: string, password: string) =>
      api.post('/auth/login', { auth: { email, password } }),
    register: (payload: {
      email: string;
      password: string;
      password_confirmation: string;
      first_name: string;
      last_name: string;
      role: 'customer' | 'vendor';
      business_name?: string;
    }) => {
      const { business_name, ...rest } = payload;
      return api.post('/auth/register', {
        auth: {
          ...rest,
          ...(payload.role === 'vendor' && business_name
            ? { vendor_attributes: { business_name } }
            : {}),
        },
      });
    },
    logout: () => api.delete('/auth/logout'),
  },

  analytics: {
    dashboard: () => api.get('/analytics/dashboard'),
  },

  vendors: {
    getAll: (params?: Record<string, string | number | undefined>) =>
      api.get('/vendors', { params }),
    getById: (id: string | number) => api.get(`/vendors/${id}`),
    getServices: (id: string | number) => api.get(`/vendors/${id}/services`),
    getPortfolio: (id: string | number) => api.get(`/vendors/${id}/portfolio`),
    getReviews: (id: string | number) => api.get(`/vendors/${id}/reviews`),
    getAvailability: (id: string | number, params?: Record<string, string | undefined>) =>
      api.get(`/vendors/${id}/availability`, { params }),
  },

  services: {
    getAll: (params?: Record<string, string | number | undefined>) =>
      api.get('/services', { params }),
    search: (params?: Record<string, string | number | undefined>) =>
      api.get('/services/search', { params }),
    getById: (id: string | number) => api.get(`/services/${id}`),
    create: (data: Record<string, unknown>) => api.post('/services', data),
    update: (id: string | number, data: Record<string, unknown>) =>
      api.put(`/services/${id}`, data),
    delete: (id: string | number) => api.delete(`/services/${id}`),
  },

  portfolioItems: {
    getAll: (params?: Record<string, string | number | undefined>) =>
      api.get('/portfolio_items', { params }),
    create: (data: Record<string, unknown>) => api.post('/portfolio_items', data),
    delete: (id: string | number) => api.delete(`/portfolio_items/${id}`),
  },

  availabilitySlots: {
    getAll: (params?: Record<string, string | number | undefined>) =>
      api.get('/availability_slots', { params }),
    create: (data: Record<string, unknown>) => api.post('/availability_slots', data),
    delete: (id: string | number) => api.delete(`/availability_slots/${id}`),
  },

  reviews: {
    create: (data: Record<string, unknown>) => api.post('/reviews', data),
    respond: (id: string | number, vendorResponse: string) =>
      api.post(`/reviews/${id}/respond`, { vendor_response: vendorResponse }),
  },

  users: {
    getById: (id: string | number) => api.get(`/users/${id}`),
    update: (id: string | number, data: { first_name?: string; last_name?: string }) =>
      api.put(`/users/${id}`, { user: data }),
  },

  customer: {
    get: () => api.get('/customer'),
    update: (data: Record<string, unknown>) => api.put('/customer', { customer: data }),
  },

  profiles: {
    me: () => api.get('/profiles/me'),
    updateMe: (data: Record<string, unknown>) => api.put('/profiles/me', data),
    requestVerification: () => api.post('/profiles/request_verification'),
    serviceCategories: () => api.get('/profiles/service_categories'),
  },

  bookings: {
    getAll: (params?: Record<string, string | number | undefined>) =>
      api.get('/bookings', { params }),
    getById: (id: string | number) => api.get(`/bookings/${id}`),
    create: (data: Record<string, unknown>) => api.post('/bookings', { booking: data }),
    cancel: (id: string | number) => api.delete(`/bookings/${id}`),
    respond: (
      id: string | number,
      payload: { response_action: string; counter_amount?: number; counter_message?: string }
    ) => api.post(`/bookings/${id}/respond`, payload),
    messages: (id: string | number) => api.get(`/bookings/${id}/messages`),
    sendMessage: (id: string | number, message: string) =>
      api.post(`/bookings/${id}/send_message`, { message }),
    checkAvailability: (data: Record<string, unknown>) =>
      api.post('/bookings/check_availability', data),
  },

  favorites: {
    getAll: () => api.get('/customer_favorites'),
    add: (vendorId: number) => api.post('/customer_favorites', { vendor_id: vendorId }),
    removeByVendor: (vendorId: number) =>
      api.delete(`/customer_favorites/by_vendor/${vendorId}`),
    check: (vendorId: number) => api.get(`/customer_favorites/check/${vendorId}`),
  },

  checklists: {
    getAll: () => api.get('/checklist_items'),
    create: (data: { title: string; category?: string }) =>
      api.post('/checklist_items', { checklist_item: data }),
    toggle: (id: number) => api.patch(`/checklist_items/${id}/toggle`),
    delete: (id: number) => api.delete(`/checklist_items/${id}`),
  },

  notifications: {
    getAll: () => api.get('/in_app_notifications'),
    markAsRead: (id: number) => api.patch(`/in_app_notifications/${id}/read`),
    markAllRead: () => api.post('/in_app_notifications/read_all'),
  },
};

export default api;
