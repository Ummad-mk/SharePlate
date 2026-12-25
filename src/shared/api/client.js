import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const apiClient = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  // Render's free tier can take ~50s to wake from sleep.
  timeout: 45000
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('shareplate_jwt_v1');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const code = error?.response?.data?.code;
    if (code === 'EMAIL_NOT_VERIFIED' && !window.location.pathname.startsWith('/verify-email')) {
      window.location.assign('/verify-email');
    }
    return Promise.reject(error);
  }
);

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem('shareplate_jwt_v1', token);
  } else {
    localStorage.removeItem('shareplate_jwt_v1');
  }
}
