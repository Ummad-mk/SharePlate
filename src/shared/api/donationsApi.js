import { apiClient } from './client.js';

export const donationsApi = {
  async list(params = {}) {
    const { data } = await apiClient.get('/donations', { params });
    return data;
  },
  async getById(id) {
    const { data } = await apiClient.get(`/donations/${id}`);
    return data;
  },
  async create(payload) {
    const { data } = await apiClient.post('/donations', payload);
    return data;
  },
  async update(id, updates) {
    const { data } = await apiClient.patch(`/donations/${id}`, updates);
    return data;
  },
  async mine() {
    const { data } = await apiClient.get('/donations/mine');
    return data;
  },
  async cancel(id) {
    const { data } = await apiClient.post(`/donations/${id}/cancel`);
    return data;
  },
  async uploadImage(file) {
    const form = new FormData();
    form.append('image', file);
    const { data } = await apiClient.post('/upload', form, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return data;
  },
  async uploadMedia(file) {
    const form = new FormData();
    form.append('file', file);
    const { data } = await apiClient.post('/upload/media', form, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return data;
  }
};
