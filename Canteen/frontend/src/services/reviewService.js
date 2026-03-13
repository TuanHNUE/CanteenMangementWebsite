import axiosClient from "./axiosClient";

const reviewService = {
    createReview: (data) => {
        return axiosClient.post("/reviews", data);
    },
    getStats: () => {
        return axiosClient.get("/reviews/stats");
    },
    checkStatus: (date) => {
        return axiosClient.get("/reviews/status", { params: { date } });
    },
    getReviewDetail: (id) => {
        return axiosClient.get(`/reviews/${id}`);
    }
};

export default reviewService;
