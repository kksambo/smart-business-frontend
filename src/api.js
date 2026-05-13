/**
 * API Client Service
 * Handles all API calls to the backend
 */

import axios from "axios";

const API_BASE_URL =
  process.env.REACT_APP_API_URL ||
  "https://smart-business-backend-qubu.onrender.com/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) {
    config.params = { ...config.params, token };
  }
  return config;
});

export const authAPI = {
  register: (email, username, password, businessName, businessType, location) =>
    api.post("/auth/register", {
      email,
      username,
      password,
      business_name: businessName,
      business_type: businessType,
      location,
    }),

  login: (email, password) => api.post("/auth/login", { email, password }),

  getCurrentUser: () => api.get("/auth/me"),
};

export const productsAPI = {
  list: () => api.get("/products/"),

  get: (productId) => api.get(`/products/${productId}`),

  create: (product) => api.post("/products/", product),

  update: (productId, product) => api.put(`/products/${productId}`, product),

  delete: (productId) => api.delete(`/products/${productId}`),
};

export const salesAPI = {
  list: () => api.get("/sales/"),

  create: (sale) => api.post("/sales/", sale),
};

export const locationsAPI = {
  list: () => api.get("/locations/"),
  create: (location) => api.post("/locations/", location),
  update: (locationId, location) =>
    api.put(`/locations/${locationId}`, location),
  delete: (locationId) => api.delete(`/locations/${locationId}`),
};

export const analyticsAPI = {
  getDashboard: () => api.get("/analytics/dashboard"),
};

export const insightsAPI = {
  list: () => api.get("/insights/"),
};

export const publicAPI = {
  listBusinesses: (params) => api.get("/public/businesses", { params }),
  getHeatmap: () => api.get("/public/heatmap"),
  getInsights: () => api.get("/public/insights"),
  getTrendingProducts: () => api.get("/public/trending-products"),
  findNearby: (params) => api.get("/public/businesses/nearby", { params }),
};

export default api;
