import api from './api';

const orderService = {
  checkout: (payload) => api.post('/orders/checkout', payload).then((res) => res.data),
  mine: (params) => api.get('/orders/mine', { params }).then((res) => res.data),
  get: (id) => api.get(`/orders/${id}`).then((res) => res.data),
  cancel: (id, reason) => api.post(`/orders/${id}/cancel`, { reason }).then((res) => res.data),
  track: (params) => api.get('/orders/track', { params }).then((res) => res.data),
  adminList: (params) => api.get('/admin/orders', { params }).then((res) => res.data),
  adminGet: (id) => api.get(`/admin/orders/${id}`).then((res) => res.data),
  adminUpdateStatus: (id, payload) =>
    api.patch(`/admin/orders/${id}/status`, payload).then((res) => res.data),
  adminUpdatePayment: (id, payload) =>
    api.patch(`/admin/orders/${id}/payment`, payload).then((res) => res.data),
  adminCancel: (id, reason) =>
    api.post(`/admin/orders/${id}/cancel`, { reason }).then((res) => res.data),
};

export default orderService;
