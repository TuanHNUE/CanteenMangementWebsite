import axiosClient from './axiosClient';

const departmentService = {

    getAll: async () => {
        const url = '/orgs'; 
        return await axiosClient.get(url);
    },


    getById: async (id) => {
        const url = `/orgs/${id}`;
        return await axiosClient.get(url);
    },

    /**

     * @param {object} data 
     */
    create: async (data) => {
        const url = '/orgs';
        return await axiosClient.post(url, data);
    },

    /**

     * @param {number|string} id 
     * @param {object} data 
     */
    update: async (id, data) => {
        const url = `/orgs/${id}`;
        return await axiosClient.put(url, data);
    },


    delete: async (id) => {
        const url = `/orgs/${id}`;
        return await axiosClient.delete(url);
    }
};

export default departmentService;