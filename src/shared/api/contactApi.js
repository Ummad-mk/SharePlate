import { apiClient } from './client.js';

export const contactApi = {
  async send({ name, email, message }) {
    const { data } = await apiClient.post('/contact', { name, email, message });
    return data;
  },
};
