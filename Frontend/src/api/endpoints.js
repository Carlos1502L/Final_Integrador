import api from './axiosInstance';

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  registerClient: (data) => api.post('/auth/register/client', data),
  registerOperator: (data) => api.post('/auth/register/operator', data),
};

export const productsAPI = {
  getAll: () => api.get('/products'),
  getById: (id) => api.get(`/products/${id}`),
  create: (data) => api.post('/products', data),
  update: (id, data) => api.put(`/products/${id}`, data),
  delete: (id) => api.delete(`/products/${id}`),
};

export const categoriesAPI = {
  getAll: () => api.get('/categories'),
  getById: (id) => api.get(`/categories/${id}`),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  delete: (id) => api.delete(`/categories/${id}`),
};

export const ordersAPI = {
  getAll: () => api.get('/orders'),
  create: (data) => api.post('/orders', data),
  getByNumber: (orderNumber) => api.get(`/orders/${orderNumber}`),
  getByDni: (dni) => api.get(`/orders/by-dni/${dni}`),
  updateStatus: (id, status) => api.put(`/orders/${id}/status`, { status }),
};

export const usersAPI = {
  getAll: () => api.get('/users'),
  updateRole: (id, role) => api.put(`/users/${id}/role`, { role }),
};
