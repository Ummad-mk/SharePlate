import { apiClient, setAuthToken } from './client.js';

export const authApi = {
  async signup(payload) {
    const { data } = await apiClient.post('/auth/signup', payload);
    if (data?.token) setAuthToken(data.token);
    return data;
  },
  async login(payload) {
    const { data } = await apiClient.post('/auth/login', payload);
    if (data?.token) setAuthToken(data.token);
    return data;
  },
  async googleLogin(payload) {
    const { data } = await apiClient.post('/auth/google', payload);
    if (data?.token) setAuthToken(data.token);
    return data;
  },
  async demoLogin(role) {
    const { data } = await apiClient.post('/auth/demo-login', { role });
    if (data?.token) setAuthToken(data.token);
    return data;
  },
  async logout() {
    setAuthToken(null);
    const { data } = await apiClient.post('/auth/logout');
    return data;
  },
  async me() {
    const { data } = await apiClient.get('/auth/me');
    return data;
  },
  async updateProfile(payload) {
    const { data } = await apiClient.patch('/users/me', payload);
    return data;
  },
  async verifyEmail(payload) {
    const { data } = await apiClient.post('/auth/verify-email', payload);
    if (data?.token) setAuthToken(data.token);
    return data;
  },
  async resendVerification() {
    const { data } = await apiClient.post('/auth/resend-verification');
    return data;
  },
  async forgotPassword(email) {
    const { data } = await apiClient.post('/auth/forgot-password', { email });
    return data;
  },
  async resetPassword(payload) {
    const { data } = await apiClient.post('/auth/reset-password', payload);
    return data;
  }
};

/** Extracts a human readable message from an axios error. */
export function getApiErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  if (err?.code === 'ECONNABORTED') {
    return 'The server is waking up. Please try again in a few seconds.';
  }
  if (!err?.response) {
    return 'Cannot reach the server. Check your connection and try again.';
  }
  return err.response.data?.message || fallback;
}
