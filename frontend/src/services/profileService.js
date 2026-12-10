import api from './api';

export const profileService = {
  getProfile: async () => {
    const response = await api.get('/profile/me');
    return response.data;
  },

  updateProfile: async (updateData) => {
    const response = await api.put('/profile/me', updateData);
    return response.data;
  },

  addSkill: async (skillData) => {
    const response = await api.post('/profile/skills', skillData);
    return response.data;
  },

  removeSkill: async (skillName) => {
    const response = await api.delete(`/profile/skills/${encodeURIComponent(skillName)}`);
    return response.data;
  },

  updateSkillProficiency: async (skillName, proficiency) => {
    const response = await api.put(`/profile/skills/${encodeURIComponent(skillName)}`, { proficiency });
    return response.data;
  },

  getMetadata: async () => {
    const response = await api.get('/profile/meta');
    return response.data;
  },
};
