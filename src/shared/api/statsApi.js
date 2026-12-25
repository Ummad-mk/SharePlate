import { apiClient } from './client.js';

export const statsApi = {
  async impact() {
    const { data } = await apiClient.get('/stats/impact');
    return data;
  },
  async flow(params = {}) {
    const { data } = await apiClient.get('/stats/flow', { params });
    return data;
  },
  async heatmap(params = {}) {
    const { data } = await apiClient.get('/stats/heatmap', { params });
    return data;
  },
  async leaderboard(params = {}) {
    const { data } = await apiClient.get('/stats/leaderboard', { params });
    return data;
  },
};
