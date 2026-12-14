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
  }
};
