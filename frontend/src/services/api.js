import axios from 'axios';

const defaultApiUrl = import.meta.env.PROD
  ? 'https://laundry-nuyr.onrender.com/api'
  : 'http://localhost:5001/api';

const api = axios.create({
  baseURL: (import.meta.env.VITE_API_URL || defaultApiUrl).replace(/\/$/, ''),
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
