import api from './api';

export const progressService = {
  getSummary: async () => {
    const response = await api.get('/progress/summary');
    return response.data;
  },

  updateGoal: async (goalData) => {
    const response = await api.put('/progress/goal', goalData);
    return response.data;
  },
};
