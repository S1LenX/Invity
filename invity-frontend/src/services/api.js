import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Add token to requests
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Auth APIs
export const authAPI = {
    login: (credentials) => api.post('/auth/login', credentials),
    register: (userData) => api.post('/auth/register', userData),
    getCurrentUser: () => api.get('/auth/me')
};

// Product APIs
export const productAPI = {
    getAll: () => api.get('/products'),
    getById: (id) => api.get(`/products/${id}`),
    create: (productData) => api.post('/products', productData),
    update: (id, productData) => api.put(`/products/${id}`, productData),
    delete: (id) => api.delete(`/products/${id}`)
};

// Stock APIs
export const stockAPI = {
    getAll: () => api.get('/stock'),
    update: (id, stockData) => api.put(`/stock/${id}`, stockData),
    getMovements: (id) => api.get(`/stock/movements/${id}`)
};

// Alert APIs
export const alertAPI = {
    getAll: () => api.get('/alerts'),
    acknowledge: (id) => api.put(`/alerts/${id}/acknowledge`),
    delete: (id) => api.delete(`/alerts/${id}`)
};
// Add these exports after the existing ones

// Supplier APIs
export const supplierAPI = {
    getAll: () => api.get('/suppliers'),
    create: (supplierData) => api.post('/suppliers', supplierData),
    update: (id, supplierData) => api.put(`/suppliers/${id}`, supplierData),
    delete: (id) => api.delete(`/suppliers/${id}`)
};

// Category APIs
export const categoryAPI = {
    getAll: () => api.get('/categories'),
    create: (categoryData) => api.post('/categories', categoryData),
    update: (id, categoryData) => api.put(`/categories/${id}`, categoryData),
    delete: (id) => api.delete(`/categories/${id}`)
};

// Report APIs
export const reportAPI = {
    getInventoryReport: () => api.get('/reports/inventory'),
    getMovementsReport: (params) => api.get('/reports/movements', { params })
};

export default api;