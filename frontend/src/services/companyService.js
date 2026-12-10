import api from './api';

export const companyService = {
  getCompanies: async (params = {}) => {
    const response = await api.get('/companies', { params });
    return response.data;
  },

  getFilters: async () => {
    const response = await api.get('/companies/filters');
    return response.data;
  },

  getCompanyDetail: async (slugOrId) => {
    const response = await api.get(`/companies/${slugOrId}`);
    return response.data;
  },

  toggleTargetCompany: async (companyName) => {
    const response = await api.post(`/companies/${encodeURIComponent(companyName)}/target`);
    return response.data;
  },
};
