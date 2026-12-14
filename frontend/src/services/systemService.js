import api from './api';

export const systemService = {
  getConfig: () => api.get('/system/config').then((res) => res.data),
};

export const couponService = {
  active: () => api.get('/coupons/active').then((res) => res.data),
};

export const newsletterService = {
  subscribe: (email) => api.post('/newsletter/subscribe', { email }).then((res) => res.data),
};

export default systemService;
