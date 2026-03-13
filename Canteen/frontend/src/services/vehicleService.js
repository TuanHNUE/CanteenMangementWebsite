import axiosClient from './axiosClient';

// ==================== VEHICLES ====================

export const vehicleService = {
    /**
     * Lấy danh sách xe với filter
     * @param {{ q, status, type, expiringSoon, days, page, limit }} params
     */
    async getVehicles({ q = '', status = '', type = '', expiringSoon = false, days = 30, page = 1, limit = 100 } = {}) {
        try {
            const params = { page, limit };
            if (q) params.q = q;
            if (status) params.status = status;
            if (type) params.type = type;
            if (expiringSoon) { params.expiringSoon = true; params.days = days; }

            const res = await axiosClient.get('/vehicles', { params });
            return { success: true, data: res.data, meta: res.meta };
        } catch (e) {
            return { success: false, error: e?.response?.data?.message || 'Không thể tải danh sách xe' };
        }
    },

    async getVehicle(id) {
        try {
            const res = await axiosClient.get(`/vehicles/${id}`);
            return { success: true, data: res.data };
        } catch (e) {
            return { success: false, error: e?.response?.data?.message || 'Không tìm thấy xe' };
        }
    },

    async createVehicle(payload) {
        try {
            const res = await axiosClient.post('/vehicles', payload);
            return { success: true, data: res.data };
        } catch (e) {
            const msg = e?.response?.data?.message
                || (e?.response?.data?.code === 'CONFLICT' ? 'Trùng mã xe hoặc biển số' : null)
                || 'Không thể tạo xe';
            return { success: false, error: msg };
        }
    },

    async updateVehicle(id, payload) {
        try {
            const res = await axiosClient.patch(`/vehicles/${id}`, payload);
            return { success: true, data: res.data };
        } catch (e) {
            const msg = e?.response?.data?.message
                || (e?.response?.data?.code === 'CONFLICT' ? 'Trùng mã xe hoặc biển số' : null)
                || 'Không thể cập nhật xe';
            return { success: false, error: msg };
        }
    },

    async deleteVehicle(id) {
        try {
            await axiosClient.delete(`/vehicles/${id}`);
            return { success: true };
        } catch (e) {
            return { success: false, error: e?.response?.data?.message || 'Không thể xóa xe' };
        }
    },

    /** Cập nhật trạng thái vận hành xe (AVAILABLE, UNAVAILABLE, MAINTENANCE...) */
    async setVehicleStatus(id, status) {
        return vehicleService.updateVehicle(id, { status });
    },

    /** Toggle trạng thái isActive (vô hiệu hóa / kích hoạt) */
    async toggleVehicleActive(id) {
        try {
            const res = await axiosClient.patch(`/vehicles/${id}/toggle-active`);
            return { success: true, data: res.data };
        } catch (e) {
            return { success: false, error: e?.response?.data?.message || 'Không thể thay đổi trạng thái xe' };
        }
    },

    /** Lấy các loại xe duy nhất từ danh sách (không có endpoint riêng ở BE) */
    async getVehicleTypes() {
        try {
            const res = await vehicleService.getVehicles({ limit: 100 });
            if (!res.success) return { success: false, error: res.error };
            const types = [...new Set((res.data || []).map(v => v.type).filter(Boolean))];
            return { success: true, data: types };
        } catch (e) {
            return { success: false, data: [] };
        }
    },
};

// ==================== VEHICLE DOCUMENTS ====================

export const vehicleDocumentService = {
    async getVehicleDocuments(vehicleId) {
        try {
            const res = await axiosClient.get(`/vehicles/${vehicleId}/documents`);
            return { success: true, data: res.data };
        } catch (e) {
            return { success: false, error: e?.response?.data?.message || 'Không thể tải giấy tờ' };
        }
    },

    /**
     * Thêm giấy tờ mới cho xe
     * @param {number} vehicleId
     * @param {{ docType, title, url, issueDate, expiryDate, note }} payload
     */
    async addVehicleDocument(vehicleId, payload) {
        try {
            // fileKey là bắt buộc ở BE — dùng title làm key fallback
            const body = {
                docType: payload.docType,
                title: payload.title || null,
                fileKey: payload.fileKey || payload.title || payload.docType || 'doc',
                url: payload.url || null,
                issueDate: payload.issueDate || null,
                expiryDate: payload.expiryDate || null,
                note: payload.note || null,
            };
            const res = await axiosClient.post(`/vehicles/${vehicleId}/documents`, body);
            return { success: true, data: res.data };
        } catch (e) {
            return {
                success: false,
                code: e?.response?.data?.code || null,
                error: e?.response?.data?.message || 'Không thể thêm giấy tờ',
            };
        }
    },

    async deleteVehicleDocument(vehicleId, docId) {
        try {
            await axiosClient.delete(`/vehicles/${vehicleId}/documents/${docId}`);
            return { success: true };
        } catch (e) {
            return { success: false, error: e?.response?.data?.message || 'Không thể xóa giấy tờ' };
        }
    },
};
