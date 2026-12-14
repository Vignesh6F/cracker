import api from './api';

const paymentService = {
  initiate: (orderNumber) =>
    api.post(`/payments/${orderNumber}/initiate`).then((res) => res.data),
  confirmSandbox: (orderNumber) =>
    api.post(`/payments/${orderNumber}/confirm-sandbox`).then((res) => res.data),
  verify: (payload) => api.post('/payments/verify', payload).then((res) => res.data),
};

export default paymentService;
