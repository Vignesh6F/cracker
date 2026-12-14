import api from './api';

const adminService = {
  dashboard: () => api.get('/admin/dashboard').then((res) => res.data),
  customers: (params) => api.get('/admin/customers', { params }).then((res) => res.data),
  customer: (id) => api.get(`/admin/customers/${id}`).then((res) => res.data),
  settings: () => api.get('/admin/settings').then((res) => res.data),
  updateSettings: (payload) => api.put('/admin/settings', payload).then((res) => res.data),
  coupons: () => api.get('/coupons/admin/list').then((res) => res.data),
  createCoupon: (payload) => api.post('/coupons', payload).then((res) => res.data),
  updateCoupon: (id, payload) => api.put(`/coupons/${id}`, payload).then((res) => res.data),
  deleteCoupon: (id) => api.delete(`/coupons/${id}`).then((res) => res.data),
};

export default adminService;
