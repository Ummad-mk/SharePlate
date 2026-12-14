import { apiClient } from './client.js';

export const schedulesApi = {
  async mine() {
    const { data } = await apiClient.get('/schedules/mine');
    return data;
  },
  async create(payload) {
    const { data } = await apiClient.post('/schedules', payload);
    return data;
  },
  async toggle(id) {
    const { data } = await apiClient.patch(`/schedules/${id}/toggle`);
    return data;
  },
  async remove(id) {
    const { data } = await apiClient.delete(`/schedules/${id}`);
    return data;
  },
};
