import { api } from './api.js';

export const buyerService = {
  dashboard: () => api.get('/buyer/dashboard')
};
