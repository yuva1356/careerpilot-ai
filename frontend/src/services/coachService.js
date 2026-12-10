import api from './api';

export const coachService = {
  getConversation: async () => {
    const response = await api.get('/coach/conversation');
    return response.data;
  },

  sendMessage: async (message, contextMode = 'general') => {
    const response = await api.post('/coach/message', {
      message,
      context_mode: contextMode,
    });
    return response.data;
  },

  clearConversation: async () => {
    const response = await api.post('/coach/clear');
    return response.data;
  },
};
