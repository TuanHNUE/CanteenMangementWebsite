import axiosClient from './axiosClient';

const ingredientService = {
    list: async ({ page = 1, limit = 10, q = '' } = {}) => {
        try {
            const response = await axiosClient.get('/ingredients', {
                params: { page, limit, q }
            });

            return {
                data: response.data || [],
                pagination: {
                    page: response.meta?.page || page,
                    limit: response.meta?.limit || limit,
                    total: response.meta?.total || 0,
                    totalPages: Math.ceil((response.meta?.total || 0) / limit)
                }
            };
        } catch (error) {
            console.error('Failed to fetch ingredients:', error);
            throw error;
        }
    },

    getAll: async () => {
        try {
            const result = await ingredientService.list({ page: 1, limit: 1000 });
            return result.data;
        } catch (error) {
            console.error('Failed to fetch all ingredients:', error);
            throw error;
        }
    },

    getById: async (id) => {
        try {
            const response = await axiosClient.get(`/ingredients/${id}`);
            return response.data || response;
        } catch (error) {
            console.error(`Failed to fetch ingredient ${id}:`, error);
            throw error;
        }
    },

    create: async (ingredientData) => {
        try {
            const response = await axiosClient.post('/ingredients', ingredientData);
            return response.data || response;
        } catch (error) {
            console.error('Failed to create ingredient:', error);
            throw error;
        }
    },

    update: async (id, ingredientData) => {
        try {
            const response = await axiosClient.put(`/ingredients/${id}`, ingredientData);
            return response.data || response;
        } catch (error) {
            console.error(`Failed to update ingredient ${id}:`, error);
            throw error;
        }
    },

    delete: async (id) => {
        try {
            const response = await axiosClient.delete(`/ingredients/${id}`);
            return response.data || response;
        } catch (error) {
            console.error(`Failed to delete ingredient ${id}:`, error);
            throw error;
        }
    },

    getByCategory: async (category) => {
        try {
            const response = await axiosClient.get('/ingredients', {
                params: { category }
            });
            return response.data || response;
        } catch (error) {
            console.error(`Failed to fetch ingredients by category ${category}:`, error);
            throw error;
        }
    }
};

export default ingredientService;
