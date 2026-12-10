import api from './api';

export const roadmapService = {
  getMyRoadmap: async () => {
    const response = await api.get('/roadmaps/me');
    return response.data;
  },

  updateItemStatus: async (itemId, status) => {
    const response = await api.patch(`/roadmaps/items/${encodeURIComponent(itemId)}/status`, {
      status,
    });
    return response.data;
  },
};
