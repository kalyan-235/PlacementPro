import axios from 'axios';
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' });
api.interceptors.request.use(config => { const token=localStorage.getItem('pp_token'); if(token) config.headers.Authorization=`Bearer ${token}`; return config; });
api.interceptors.response.use(response => {
  if (response.config?.url?.startsWith('/auth/login') && response.data?.token && response.data?.user) {
    localStorage.setItem('pp_token', response.data.token);
    localStorage.setItem('pp_user', JSON.stringify(response.data.user));
  }
  return response;
}, error => {
  const requestUrl = error.config?.url || '';
  if (error.response?.status === 401 && !requestUrl.startsWith('/auth/')) {
    localStorage.removeItem('pp_token');
    localStorage.removeItem('pp_user');
    window.dispatchEvent(new Event('pp:session-change'));
    window.location.assign('/login');
  }
  return Promise.reject(error);
});
export default api;
