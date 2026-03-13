import axiosClient from "./axiosClient";

const authService = {
    login: (credentials) => {
        return axiosClient.post('/auth/login', credentials);
    },

    register: (data) => {
        return axiosClient.post('/auth/register', data);
    },

    getProfile: () => {
        return axiosClient.get('/auth/me'); 
    },

    logout: () => {

        localStorage.removeItem('access_token');
        localStorage.removeItem('authUser');
    }
};

export default authService;
