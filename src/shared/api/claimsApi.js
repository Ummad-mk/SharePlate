import { apiClient } from './client.js';

export const claimsApi = {
  async create(donationId, lines) {
    const { data } = await apiClient.post(`/donations/${donationId}/claims`, { lines });
    return data;
  },
  async mine() {
    const { data } = await apiClient.get('/claims/mine');
    return data;
  },
  async collect(claimId) {
    const { data } = await apiClient.post(`/claims/${claimId}/collect`);
    return data;
  },
  async confirm(claimId, code) {
    const { data } = await apiClient.post(`/claims/${claimId}/confirm`, { code });
    return data;
  },
  async cancel(claimId) {
    const { data } = await apiClient.post(`/claims/${claimId}/cancel`);
    return data;
  },
  async report(claimId, reason, messageId = null) {
    const { data } = await apiClient.post(`/claims/${claimId}/report`, { reason, messageId });
    return data;
  },
  async rate(claimId, stars, comment = '') {
    const { data } = await apiClient.post(`/claims/${claimId}/ratings`, { stars, comment });
    return data;
  },
  async submitHandover(claimId, { photoUrl = '', tempC = null, notes = '' }) {
    const { data } = await apiClient.post(`/claims/${claimId}/handover`, { photoUrl, tempC, notes });
    return data;
  }
};
