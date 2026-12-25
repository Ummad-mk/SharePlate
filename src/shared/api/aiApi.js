import { apiClient } from './client.js';

export const aiApi = {
  async matchShelters(payload) {
    const { data } = await apiClient.post('/ai/match-shelters', payload);
    return data;
  },
};
