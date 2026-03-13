import axiosClient from "./axiosClient";

const driverService = {
    getAll: (params) => {
        return axiosClient.get("/drivers", { params });
    },
    getById: (id) => {
        return axiosClient.get(`/drivers/${id}`);
    },
    create: (data) => {
        return axiosClient.post("/drivers", data);
    },
    update: (id, data) => {
        return axiosClient.put(`/drivers/${id}`, data);
    },
    delete: (id) => {
        return axiosClient.delete(`/drivers/${id}`);
    },
    getRatings: (id, params) => {
        return axiosClient.get(`/drivers/${id}/ratings`, { params });
    },
    getRatingSummary: (id) => {
        return axiosClient.get(`/drivers/${id}/rating-summary`);
    },
    createRating: (data) => {
        return axiosClient.post("/drivers/ratings", data);
    },
    getPerformanceReport: (params) => {
        return axiosClient.get("/drivers/reports/performance", { params });
    }
};

export default driverService;
