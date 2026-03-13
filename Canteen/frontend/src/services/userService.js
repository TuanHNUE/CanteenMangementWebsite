import axiosClient from "./axiosClient";

const userService = {
    getAll: () => axiosClient.get('/users'),
    create: (userData) => axiosClient.post('/users', userData),
    update: (id, userData) => axiosClient.put(`/users/${id}`, userData),
    delete: (id) => {
        if (!id) {
            console.error("Lỗi: ID người dùng bị trống!");
            return Promise.reject("ID không hợp lệ");
        }
        return axiosClient.delete(`/users/${id}`);
    },
    getRoles: () => axiosClient.get('/users/roles'),
    getRolePermissions: (roleId) => axiosClient.get(`/users/roles/${roleId}/permissions`),
    getDepartments: () => axiosClient.get('/users/departments'),
    getPermissionsTree: () => axiosClient.get('/users/permissions-tree'),
    importUsers: (users) => axiosClient.post('/users/import', { users }),
    bulkAction: (userIds, action) => axiosClient.post('/users/bulk-action', { userIds, action }),
    toggleLock: (id) => axiosClient.put(`/users/${id}/lock`),
    getUserPermissions: (id) => axiosClient.get(`/users/${id}/permissions`),
    updateUserPermissions: (id, permissionData) => axiosClient.put(`/users/${id}/permissions`, permissionData),
    resetPassword: (id, passwordData) => axiosClient.put(`/users/${id}/reset-password`, passwordData),
};
export default userService;