import axiosClient from './axiosClient';

const menuService = {
    getAll: () => axiosClient.get('/menus'),
    getByDate: async (date) => {
        try {
            return await axiosClient.get(`/menus?date=${date}`);
        } catch (error) {
            console.warn("Error fetching menu by date:", error);
            return null;
        }
    },

    getByDateRange: (startDate, endDate) => {
        return axiosClient.get(`/menus?from=${startDate}&to=${endDate}`);
    },

    getByMonth: (year, month) => {
        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 0); 

        const formatDate = (date) => {
            const y = date.getFullYear();
            const m = (date.getMonth() + 1).toString().padStart(2, '0');
            const d = date.getDate().toString().padStart(2, '0');
            return `${y}-${m}-${d}`;
        };

        return axiosClient.get(`/menus?from=${formatDate(startDate)}&to=${formatDate(endDate)}`);
    },

    create: (menuData) => {
        return axiosClient.post('/menus', menuData);
    },

    update: (id, menuData) => {
        return axiosClient.put(`/menus/${id}`, menuData);
    },

    delete: (id) => {
        return axiosClient.delete(`/menus/${id}`);
    },


    getDatesWithMenus: async (year, month) => {
        try {
            return await axiosClient.get(`/menus/dates?year=${year}&month=${month}`);
        } catch (error) {
            console.warn("Error fetching menu dates (endpoint might not exist):", error);
            return [];
        }
    }
};

export default menuService;
