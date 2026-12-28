import { apiClient } from './client.js';

export const dispatchesApi = {
  async list() {
    const { data } = await apiClient.get('/dispatches');
    return data;
  },
  async accept(id) {
    const { data } = await apiClient.post(`/dispatches/${id}/accept`);
    return data;
  },
  async decline(id) {
    const { data } = await apiClient.post(`/dispatches/${id}/decline`);
    return data;
  },
  async updateStatus(id, status, code) {
    const body = code ? { status, code } : { status };
    const { data } = await apiClient.patch(`/dispatches/${id}/status`, body);
    return data;
  },
  async updateLocation(id, lat, lng) {
    const { data } = await apiClient.patch(`/dispatches/${id}/location`, { lat, lng });
    return data;
  },
};
