import axiosClient from './axiosClient';

const purchaseService = {
    getAll: async ({ page = 1, limit = 10, search = '', status = '' } = {}) => {
        try {
            const response = await axiosClient.get('/purchase-orders', {
                params: { page, limit, search, status }
            });
            return {
                data: response.data || [],
                pagination: response.pagination || { total: 0, page: 1, limit: 10 }
            };
        } catch (error) {
            console.error('Failed to fetch purchase orders:', error);
            throw error;
        }
    },

    create: async (data) => {
        try {
            const response = await axiosClient.post('/purchase-orders', data);
            return response.data;
        } catch (error) {
            console.error('Failed to create purchase order:', error);
            throw error;
        }
    },

    update: async (id, data) => {
        try {
            const response = await axiosClient.put(`/purchase-orders/${id}`, data);
            return response.data;
        } catch (error) {
            console.error(`Failed to update purchase order ${id}:`, error);
            throw error;
        }
    },

    delete: async (id) => {
        try {
            const response = await axiosClient.delete(`/purchase-orders/${id}`);
            return response.data;
        } catch (error) {
            console.error(`Failed to delete purchase order ${id}:`, error);
            throw error;
        }
    }
};

export default purchaseService;
