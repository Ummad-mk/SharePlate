import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const apiClient = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  // Render's free tier can take ~50s to wake from sleep.
  timeout: 45000
});

// Track slow API requests (e.g., Render free-tier cold starts) so the UI can inform users.
let inFlightCount = 0;
let slowTimer = null;
let isSlowActive = false;

function emitSlow(slow) {
  if (isSlowActive === slow) return;
  isSlowActive = slow;
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('sp:api-slow', { detail: { slow } }));
  }
}

function trackStart() {
  inFlightCount += 1;
  if (inFlightCount === 1 && !slowTimer && typeof window !== 'undefined') {
    slowTimer = window.setTimeout(() => {
      slowTimer = null;
      if (inFlightCount > 0) emitSlow(true);
    }, 3500);
  }
}

function trackEnd() {
  inFlightCount = Math.max(0, inFlightCount - 1);
  if (inFlightCount === 0) {
    if (slowTimer) {
      window.clearTimeout(slowTimer);
      slowTimer = null;
    }
    emitSlow(false);
  }
}

apiClient.interceptors.request.use((config) => {
  trackStart();
  const token = localStorage.getItem('shareplate_jwt_v1');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => {
    trackEnd();
    return response;
  },
  (error) => {
    trackEnd();
    const code = error?.response?.data?.code;
    if (code === 'EMAIL_NOT_VERIFIED' && !window.location.pathname.startsWith('/verify-email')) {
      window.location.assign('/verify-email');
    }
    return Promise.reject(error);
  }
);

const AUTH_TOKEN_KEY = 'shareplate_jwt_v1';

export function getAuthToken() {
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

export function hasAuthToken() {
  return Boolean(getAuthToken());
}

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem(AUTH_TOKEN_KEY, token);
  } else {
    localStorage.removeItem(AUTH_TOKEN_KEY);
  }
}
