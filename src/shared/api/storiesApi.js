import { apiClient } from './client.js';

export const storiesApi = {
  async list() {
    const { data } = await apiClient.get('/stories');
    return data;
  },
  async create(payload) {
    const { data } = await apiClient.post('/stories', payload);
    return data;
  },
  async remove(id) {
    const { data } = await apiClient.delete(`/stories/${id}`);
    return data;
  },
};
