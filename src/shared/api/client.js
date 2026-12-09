import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const apiClient = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  timeout: 8000
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('shareplate_jwt_v1');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem('shareplate_jwt_v1', token);
  } else {
    localStorage.removeItem('shareplate_jwt_v1');
  }
}
