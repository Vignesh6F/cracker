import api from './api';

const productService = {
  list: (params) => api.get('/products', { params }).then((res) => res.data),
  get: (slug) => api.get(`/products/${slug}`).then((res) => res.data),
  adminList: (params) => api.get('/products/admin/list', { params }).then((res) => res.data),
  adminGet: (id) => api.get(`/products/admin/${id}`).then((res) => res.data),
  create: (payload) => api.post('/products', payload).then((res) => res.data),
  update: (id, payload) => api.put(`/products/${id}`, payload).then((res) => res.data),
  remove: (id) => api.delete(`/products/${id}`).then((res) => res.data),
  uploadImage: (file) => {
    const form = new FormData();
    form.append('image', file);
    return api
      .post('/products/upload-image', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((res) => res.data);
  },
};

export default productService;
