import { api, buildQuery } from './api.js';

export const adminService = {
  dashboard: () => api.get('/admin/dashboard'),
  users: (params) => api.get(`/admin/users${buildQuery(params)}`),
  updateUserRole: (id, role) => api.patch(`/admin/users/${id}/role`, { role }),
  stores: (params) => api.get(`/admin/stores${buildQuery(params)}`),
  updateStoreStatus: (id, status) => api.patch(`/admin/stores/${id}/status`, { status }),
  jobs: (params) => api.get(`/admin/jobs${buildQuery(params)}`),
  job: (id) => api.get(`/admin/jobs/${id}`),
  moderateJob: (id, payload) => api.patch(`/admin/jobs/${id}/moderate`, payload),
  deleteJob: (id) => api.delete(`/admin/jobs/${id}`)
};
