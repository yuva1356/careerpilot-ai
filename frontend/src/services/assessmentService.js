import api from './api';

export const assessmentService = {
  listAssessments: async () => {
    const response = await api.get('/assessments');
    return response.data;
  },

  getAssessmentTest: async (slug) => {
    const response = await api.get(`/assessments/${slug}/test`);
    return response.data;
  },

  submitAssessment: async (slug, data) => {
    const response = await api.post(`/assessments/${slug}/submit`, data);
    return response.data;
  },

  getAttemptResult: async (attemptId) => {
    const response = await api.get(`/assessments/attempts/${attemptId}`);
    return response.data;
  },
};
