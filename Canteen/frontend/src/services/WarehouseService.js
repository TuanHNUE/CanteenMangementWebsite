import axiosClient from './axiosClient'; 

const WarehouseService = {
    
    getAll: (params) => {
       
        return axiosClient.get('/warehouses', { params });
    },

    create: (data) => {
        return axiosClient.post('/warehouses', data);
    },

    update: (id, data) => {
        return axiosClient.put(`/warehouses/${id}`, data);
    },

    delete: (id) => {
        return axiosClient.delete(`/warehouses/${id}`);
    },

    getStocks: (id) => {
        return axiosClient.get(`/warehouses/${id}/stocks`);
    }
};

export default WarehouseService;