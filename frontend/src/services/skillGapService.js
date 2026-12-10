import api from './api';

export const skillGapService = {
  getSkillGapAnalysis: async () => {
    const response = await api.get('/skill-gap/analysis');
    return response.data;
  },
};
