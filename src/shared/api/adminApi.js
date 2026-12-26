import { apiClient } from './client.js';

export const messagesApi = {
  async list(claimId) {
    const { data } = await apiClient.get(`/claims/${claimId}/messages`);
    return data;
  },
  async send(claimId, text, quickReplyKey = '') {
    const { data } = await apiClient.post(`/claims/${claimId}/messages`, { text, quickReplyKey });
    return data;
  }
};

export const chatApi = {
  async listThreads() {
    const { data } = await apiClient.get('/chat/threads');
    return data;
  },
  async listGeneral() {
    const { data } = await apiClient.get('/chat/general');
    return data;
  },
  async sendGeneral(text, quickReplyKey = '') {
    const { data } = await apiClient.post('/chat/general', { text, quickReplyKey });
    return data;
  },
  async listItemMessages(donationId, peerId = '') {
    const params = peerId ? { peerId } : {};
    const { data } = await apiClient.get(`/chat/items/${donationId}`, { params });
    return data;
  },
  async sendItemMessage(donationId, text, { peerId = '', quickReplyKey = '' } = {}) {
    const payload = { text, quickReplyKey };
    if (peerId) payload.peerId = peerId;
    const { data } = await apiClient.post(`/chat/items/${donationId}`, payload);
    return data;
  }
};

export const notificationsApi = {
  async list() {
    const { data } = await apiClient.get('/notifications');
    return data;
  },
  async markRead() {
    const { data } = await apiClient.patch('/notifications/read');
    return data;
  },
  async subscribePush(subscription = {}) {
    const { data } = await apiClient.post('/notifications/subscribe', { subscription });
    return data;
  },
  async unsubscribePush() {
    const { data } = await apiClient.delete('/notifications/subscribe');
    return data;
  }
};

export const adminApi = {
  async listUsers() {
    const { data } = await apiClient.get('/admin/users');
    return data;
  },
  async verifyUser(userId, isVerified = true) {
    const { data } = await apiClient.patch(`/admin/users/${userId}/verify`, { isVerified });
    return data;
  },
  async deleteDonation(donationId) {
    const { data } = await apiClient.delete(`/admin/donations/${donationId}`);
    return data;
  },
  async listReports() {
    const { data } = await apiClient.get('/admin/reports');
    return data;
  },
  async resolveReport(reportId, status = 'resolved', adminNote = '') {
    const { data } = await apiClient.patch(`/admin/reports/${reportId}`, { status, adminNote });
    return data;
  },
  async stats() {
    const { data } = await apiClient.get('/admin/stats');
    return data;
  },
  async impact() {
    const { data } = await apiClient.get('/stats/impact');
    return data;
  }
};
