import { api, buildQuery } from './api.js';

export const sellerService = {
  dashboard: () => api.get('/seller/dashboard'),
  getStore: () => api.get('/seller/store'),
  createStore: (payload) => api.post('/seller/store', payload),
  updateStore: (payload) => api.put('/seller/store', payload),
  products: () => api.get('/seller/products'),
  createProduct: (payload) => api.post('/seller/products', payload),
  updateProduct: (id, payload) => api.put(`/seller/products/${id}`, payload),
  deleteProduct: (id) => api.delete(`/seller/products/${id}`),
  jobs: (params) => api.get(`/seller/jobs${buildQuery(params)}`),
  job: (id) => api.get(`/seller/jobs/${id}`),
  createJob: (payload) => api.post('/seller/jobs', payload),
  updateJob: (id, payload) => api.put(`/seller/jobs/${id}`, payload),
  deleteJob: (id) => api.delete(`/seller/jobs/${id}`),
  publishJob: (id) => api.post(`/seller/jobs/${id}/publish`),
  closeJob: (id) => api.post(`/seller/jobs/${id}/close`)
};
