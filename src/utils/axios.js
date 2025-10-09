import axios from 'axios';
import { isAuthenticationError, parseApiError } from './errorHandler';

const axiosServices = axios.create({
  baseURL: import.meta.env.VITE_APP_API_URL || 'http://localhost:3010/',
  withCredentials: true
});

// ==============================|| AXIOS - COOKIES WITH REFRESH ||============================== //

let isRefreshing = false;
let pendingQueue = [];

const enqueueRequest = (config) =>
  new Promise((resolve, reject) => {
    pendingQueue.push({ resolve, reject, config });
  });

const processQueue = (error) => {
  const queue = pendingQueue;
  pendingQueue = [];
  queue.forEach(({ resolve, reject, config }) => {
    if (error) reject(error);
    else resolve(axiosServices(config));
  });
};

axiosServices.interceptors.request.use(
  async (config) => {
    // Do not attach Authorization; rely on HttpOnly cookies sent automatically
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

axiosServices.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error?.response?.status;
    const originalRequest = error?.config || {};

    // Parse lỗi trước để kiểm tra errorCode
    const parsedError = parseApiError(error);

    // Nếu là lỗi xác thực (AUTH_*), không gọi refresh
    if (isAuthenticationError(parsedError)) {
      return Promise.reject(parsedError);
    }

    if (status === 401 && !originalRequest._retry) {
      // Nếu đang gọi /me hoặc /refresh, không retry để tránh loop
      if (originalRequest.url?.includes('/api/account/me') || originalRequest.url?.includes('/api/account/refresh')) {
        return Promise.reject(parsedError);
      }

      if (isRefreshing) {
        return enqueueRequest(originalRequest);
      }

      originalRequest._retry = true;
      isRefreshing = true;
      try {
        await axiosServices.post('/api/account/refresh'); // cookies are included via withCredentials
        isRefreshing = false;
        processQueue(null);
        return axiosServices(originalRequest);
      } catch (refreshErr) {
        isRefreshing = false;
        processQueue(refreshErr);

        // Nếu refresh thất bại, clear localStorage và redirect về login
        localStorage.removeItem('access_token');
        delete axiosServices.defaults.headers.common.Authorization;

        // Chỉ redirect nếu không phải đang ở trang auth
        if (!window.location.pathname.startsWith('/auth')) {
          window.location.href = '/auth/login';
        }

        return Promise.reject(refreshErr);
      }
    }

    // Parse lỗi và trả về ErrorCode object
    return Promise.reject(parsedError);
  }
);

export default axiosServices;

export const fetcher = async (args) => {
  const [url, config] = Array.isArray(args) ? args : [args];
  const res = await axiosServices.get(url, { ...config });
  return res.data;
};

export const fetcherPost = async (args) => {
  const [url, config] = Array.isArray(args) ? args : [args];
  const res = await axiosServices.post(url, { ...config });
  return res.data;
};

export function redirectWithBasePath(path) {
  const basePath = import.meta.env.VITE_APP_BASE_NAME || process.env.VITE_APP_BASE_NAME || '';
  window.location.pathname = `${basePath.replace(/\/$/, '')}${path}`;
}
