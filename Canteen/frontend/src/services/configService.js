import axiosClient from './axiosClient';

const configService = {
    getAllOrgs: () => axiosClient.get('/orgs'),
    getMyOrg: () => axiosClient.get('/orgs/me'),

    getMealPriceConfig: (orgId) =>
        axiosClient.get(`/orgs/${orgId}/settings`),

    updateMealPriceConfig: (orgId, data) =>
        axiosClient.put(`/orgs/${orgId}/settings`, data),

    getMaxNormalMenuPrice: async () => {
        const orgRes = await axiosClient.get('/orgs/me');
        const orgId = orgRes.data?.id || orgRes.id;
        const settingsRes = await axiosClient.get(`/orgs/${orgId}/settings`);
        return settingsRes.data?.max_meal_price_per_day || settingsRes.max_meal_price_per_day;
    },

    /* cấu hình thời gian */
    getShiftConfig: (orgId) =>
        axiosClient.get(`/orgs/${orgId}/shifts`),

    updateShiftConfig: (orgId, data) =>
        axiosClient.put(`/orgs/${orgId}/shifts`, data),
};

export default configService;