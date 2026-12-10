import api from './api';

export const resumeService = {
  uploadResumeFile: async (file, targetRole, targetCompany) => {
    const formData = new FormData();
    formData.append('file', file);
    if (targetRole) formData.append('target_role', targetRole);
    if (targetCompany) formData.append('target_company', targetCompany);

    const response = await api.post('/resumes/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  analyzeResumeText: async (data) => {
    const response = await api.post('/resumes/analyze-text', data);
    return response.data;
  },

  getLatestAnalysis: async () => {
    const response = await api.get('/resumes/latest');
    return response.data;
  },

  getAnalysisHistory: async () => {
    const response = await api.get('/resumes/history');
    return response.data;
  },
};
