import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';
const SERVER_URL = import.meta.env.VITE_SERVER_URL || '';

export const TOKEN_KEY = 'agniya_token';

const api = axios.create({
  baseURL: API_URL,
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let sessionExpiredFired = false;

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || '';
    if (status === 401 && !url.includes('/auth/login') && !sessionExpiredFired) {
      sessionExpiredFired = true;
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new CustomEvent('agniya:session-expired'));
      setTimeout(() => {
        sessionExpiredFired = false;
      }, 5000);
    }
    return Promise.reject(error);
  }
);

/** Human-friendly message from an API error. */
export const apiMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  const data = error?.response?.data;
  if (data?.details?.[0]?.message) return data.details[0].message;
  return data?.message || error?.message || fallback;
};

/** Resolves stored image paths to the correct origin. */
export const resolveImage = (path, fallback = '/products/golden-bloom-flower-pot.svg') => {
  if (!path) return fallback;
  if (/^https?:\/\//i.test(path) || path.startsWith('data:')) return path;
  return `${SERVER_URL}${path}`;
};

export default api;
