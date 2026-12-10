import api from './api';

export const readinessService = {
  getMyReadiness: async () => {
    const response = await api.get('/readiness/me');
    return response.data;
  },
};
