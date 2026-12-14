import api from './api';

const cartService = {
  get: () => api.get('/cart').then((res) => res.data),
  add: (productId, quantity = 1) =>
    api.post('/cart/items', { productId, quantity }).then((res) => res.data),
  update: (productId, quantity) =>
    api.put(`/cart/items/${productId}`, { quantity }).then((res) => res.data),
  remove: (productId) => api.delete(`/cart/items/${productId}`).then((res) => res.data),
  clear: () => api.delete('/cart').then((res) => res.data),
  applyCoupon: (code) => api.post('/cart/coupon', { code }).then((res) => res.data),
  removeCoupon: () => api.delete('/cart/coupon').then((res) => res.data),
};

export default cartService;
