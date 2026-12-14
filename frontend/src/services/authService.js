import api from './api';

const authService = {
  login: (payload) => api.post('/auth/login', payload).then((res) => res.data),
  register: (payload) => api.post('/auth/register', payload).then((res) => res.data),
  logout: () => api.post('/auth/logout').then((res) => res.data),
  me: () => api.get('/auth/me').then((res) => res.data),
  updateProfile: (payload) => api.put('/auth/profile', payload).then((res) => res.data),
  changePassword: (payload) => api.put('/auth/password', payload).then((res) => res.data),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }).then((res) => res.data),
  resetPassword: (payload) => api.post('/auth/reset-password', payload).then((res) => res.data),
  addAddress: (payload) => api.post('/auth/addresses', payload).then((res) => res.data),
  updateAddress: (id, payload) => api.put(`/auth/addresses/${id}`, payload).then((res) => res.data),
  deleteAddress: (id) => api.delete(`/auth/addresses/${id}`).then((res) => res.data),
  setDefaultAddress: (id) => api.patch(`/auth/addresses/${id}/default`).then((res) => res.data),
};

export default authService;
