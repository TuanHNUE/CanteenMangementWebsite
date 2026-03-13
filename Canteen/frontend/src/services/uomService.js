import axiosClient from './axiosClient';

const uomService = {
    getAll: async () => {
        try {
            const response = await axiosClient.get('/uoms');
            if (Array.isArray(response)) return response;
            if (response && Array.isArray(response.data)) return response.data;
            if (response && response.data && Array.isArray(response.data.data)) return response.data.data;
            return [];
        } catch (error) {
            console.error("Failed to fetch UOMs", error);
            return [];
        }
    },

    list: async () => {
        return await uomService.getAll();
    },

    getById: async (id) => {
        try {
            const response = await axiosClient.get(`/uoms/${id}`);
            return response.data || response;
        } catch (error) {
            console.error(`Failed to fetch UOM ${id}`, error);
            return null;
        }
    },

    create: async (payload) => {
        const response = await axiosClient.post('/uoms', payload);
        return response.data || response;
    },

    update: async (id, payload) => {
        const response = await axiosClient.put(`/uoms/${id}`, payload);
        return response.data || response;
    },

    remove: async (id) => {
        const response = await axiosClient.delete(`/uoms/${id}`);
        return response.data || response;
    },

    delete: async (id) => {
        return await uomService.remove(id);
    }
};

export default uomService;
