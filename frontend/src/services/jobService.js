import { api, buildQuery } from './api.js';

export const jobService = {
  list: (params) => api.get(`/jobs${buildQuery(params)}`),
  meta: () => api.get('/jobs/meta'),
  detail: (slug) => api.get(`/jobs/${slug}`)
};
