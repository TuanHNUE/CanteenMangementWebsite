import axiosClient from './axiosClient';

const storageService = {
    list: async ({ q = '', status = '', page = 1, limit = 100 } = {}) => {
        try {
            const response = await axiosClient.get('/warehouses', {
                params: { q, status, page, limit }
            });
            return response;
        } catch (error) {
            console.error('Failed to fetch storage locations:', error);
            throw error;
        }
    }
};

export default storageService;
