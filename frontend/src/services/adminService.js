import api from './api';

export const adminService = {
  getStats: async () => {
    const response = await api.get('/admin/stats');
    return response.data;
  },

  listStudents: async (params = {}) => {
    const response = await api.get('/admin/students', { params });
    return response.data;
  },

  createCompany: async (companyData) => {
    const response = await api.post('/admin/companies', companyData);
    return response.data;
  },

  deleteCompany: async (slug) => {
    const response = await api.delete(`/admin/companies/${slug}`);
    return response.data;
  },
};
