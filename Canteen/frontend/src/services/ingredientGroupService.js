import axiosClient from './axiosClient';

const ingredientGroupService = {
    getAll: async ({ page = 1, limit = 100 } = {}) => {
        try {
            const response = await axiosClient.get('/ingredient-groups', {
                params: { page, limit }
            });

            if (Array.isArray(response)) return response;
            if (response?.data && Array.isArray(response.data)) return response.data;
            return [];
        } catch (error) {
            console.error('Failed to fetch ingredient groups:', error);
            return [];
        }
    },

    list: async (params) => {
        return await ingredientGroupService.getAll(params);
    },

    getById: async (id) => {
        try {
            const response = await axiosClient.get(`/ingredient-groups/${id}`);
            return response.data || response;
        } catch (error) {
            console.error(`Failed to fetch ingredient group ${id}:`, error);
            return null;
        }
    },

    create: async (payload) => {
        try {
            const response = await axiosClient.post('/ingredient-groups', payload);
            return response.data || response;
        } catch (error) {
            console.error('Failed to create ingredient group:', error);
            throw error;
        }
    },

    update: async (id, payload) => {
        try {
            const response = await axiosClient.put(`/ingredient-groups/${id}`, payload);
            return response.data || response;
        } catch (error) {
            console.error(`Failed to update ingredient group ${id}:`, error);
            throw error;
        }
    },

    remove: async (id) => {
        try {
            const response = await axiosClient.delete(`/ingredient-groups/${id}`);
            return response.data || response;
        } catch (error) {
            console.error(`Failed to delete ingredient group ${id}:`, error);
            throw error;
        }
    },

    delete: async (id) => {
        return await ingredientGroupService.remove(id);
    }
};

export default ingredientGroupService;
