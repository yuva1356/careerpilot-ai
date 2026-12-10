import api from './api';

export const notificationService = {
  listNotifications: async () => {
    const response = await api.get('/notifications');
    return response.data;
  },

  markAsRead: async (notificationId) => {
    const response = await api.patch(`/notifications/${notificationId}/read`);
    return response.data;
  },

  markAllAsRead: async () => {
    const response = await api.post('/notifications/mark-all-read');
    return response.data;
  },

  getAchievements: async () => {
    const response = await api.get('/notifications/achievements');
    return response.data;
  },
};
