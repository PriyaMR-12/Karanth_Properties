import axios from 'axios';

export const api = axios.create({ baseURL: '/api', withCredentials: true });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('kp_access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshing: Promise<string> | null = null;
api.interceptors.response.use((response) => response, async (error) => {
  const original = error.config;
  if (error.response?.status === 401 && !original._retry && !original.url?.includes('/auth/')) {
    original._retry = true;
    try {
      refreshing ??= api.post('/auth/refresh').then((res) => res.data.data.accessToken);
      const token = await refreshing;
      refreshing = null;
      localStorage.setItem('kp_access_token', token);
      original.headers.Authorization = `Bearer ${token}`;
      return api(original);
    } catch {
      refreshing = null;
      localStorage.removeItem('kp_access_token');
      localStorage.removeItem('kp_user');
      window.location.href = '/login';
    }
  }
  return Promise.reject(error);
});
