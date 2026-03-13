import axiosClient from "./axiosClient";

const roleService = {
    getAll: async () => {
        return axiosClient.get('/users/roles');
    },

    create: (roleData) => {
        return axiosClient.post('/roles', roleData);
    },

    update: (id, roleData) => {
        return axiosClient.put(`/roles/${id}`, roleData);
    },

    delete: (id) => {
        return axiosClient.delete(`/roles/${id}`);
    }
};


export default roleService;