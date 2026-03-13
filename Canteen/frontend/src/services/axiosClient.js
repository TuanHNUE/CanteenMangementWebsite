import axios from 'axios';

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

axiosClient.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    const { response } = error;
    const status = response?.status;

    if (status === 401 && !error.config?.url?.includes('/auth/login')) {
      localStorage.clear();
      window.location.href = '/login';
    }
    else if (status === 403) {
      const message = response.data?.message || "Bạn không có quyền thực hiện hành động này!";
      toast.error(message);

      setTimeout(() => {
        window.location.href = '/dashboard';
      }, 1000);
    }

    return Promise.reject(error);
  }
);

export default axiosClient;