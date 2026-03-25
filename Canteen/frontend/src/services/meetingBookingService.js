import axiosClient from './axiosClient';
import mockRoomsService from './mockRoomsService';

const API_URL = '/meeting-bookings';

const mapBookingToFrontend = (b) => {
    const startObj = new Date(b.startTime);
    const endObj = new Date(b.endTime);

    const yyyy = startObj.getFullYear();
    const mm = String(startObj.getMonth() + 1).padStart(2, '0');
    const dd = String(startObj.getDate()).padStart(2, '0');

    const roomIds = b.rooms ? b.rooms.map(r => {
        if (r.room) return r.room.code || `ROOM${String(r.roomId).padStart(3, '0')}`;
        return `ROOM${String(r.roomId).padStart(3, '0')}`;
    }) : [];

    const roomRel = b.rooms && b.rooms.length > 0 ? b.rooms[0] : null;
    let mockRoomId = '';
    if (roomRel && roomRel.room) {
        mockRoomId = roomRel.room.code || `ROOM${String(roomRel.roomId).padStart(3, '0')}`;
    } else if (roomRel) {
        mockRoomId = `ROOM${String(roomRel.roomId).padStart(3, '0')}`;
    }

    let status = b.status;
    if (b.status === 'CANCELLED') status = 'REJECTED';

    return {
        id: b.id,
        bookingId: b.id,
        roomId: mockRoomId,
        roomIds: roomIds,
        date: `${yyyy}-${mm}-${dd}T00:00:00.000Z`,
        startTime: startObj.toTimeString().substring(0, 5),
        endTime: endObj.toTimeString().substring(0, 5),
        title: b.title,
        organizer: b.organizer ? b.organizer.fullName : 'Không xác định',
        organizerId: b.organizerId,
        participants: b.participantCount || 0,
        notes: b.description || '',
        status: status,
        createdAt: b.createdAt
    };
};

const meetingBookingService = {
    // Kiểm tra trùng lịch
    checkConflict: async (data) => {
        return axiosClient.post(`${API_URL}/check-conflict`, data);
    },

    // Tạo lịch họp mới
    create: async (data) => {
        try {
            const roomIds = Array.isArray(data.roomIds)
                ? data.roomIds.map(rid => parseInt(rid.replace('ROOM', ''), 10))
                : [parseInt(data.roomId.replace('ROOM', ''), 10)];

            const localDate = new Date(data.date);
            const yyyy = localDate.getFullYear();
            const mm = String(localDate.getMonth() + 1).padStart(2, '0');
            const dd = String(localDate.getDate()).padStart(2, '0');
            const dateStr = `${yyyy}-${mm}-${dd}`;

            const payload = {
                title: data.title,
                description: data.notes || '',
                startTime: new Date(`${dateStr}T${data.startTime}:00`).toISOString(),
                endTime: new Date(`${dateStr}T${data.endTime}:00`).toISOString(),
                roomIds: roomIds,
                organizerId: data.organizerId,
                participantCount: data.participants
            };

            const res = await axiosClient.post(API_URL, payload);
            if (res.success) {
                return { success: true, data: mapBookingToFrontend(res.data) };
            }
            return res;
        } catch (error) {
            return { success: false, message: error.response?.data?.message || 'Có lỗi xảy ra' };
        }
    },

    // Sửa lịch họp
    update: async (id, data) => {
        try {
            const roomIds = Array.isArray(data.roomIds)
                ? data.roomIds.map(rid => parseInt(rid.replace('ROOM', ''), 10))
                : [parseInt(data.roomId.replace('ROOM', ''), 10)];

            const localDate = new Date(data.date);
            const yyyy = localDate.getFullYear();
            const mm = String(localDate.getMonth() + 1).padStart(2, '0');
            const dd = String(localDate.getDate()).padStart(2, '0');
            const dateStr = `${yyyy}-${mm}-${dd}`;

            const payload = {
                title: data.title,
                description: data.notes || '',
                startTime: new Date(`${dateStr}T${data.startTime}:00`).toISOString(),
                endTime: new Date(`${dateStr}T${data.endTime}:00`).toISOString(),
                roomIds: roomIds,
                organizerId: data.organizerId,
                participantCount: data.participants
            };

            const res = await axiosClient.put(`${API_URL}/${id}`, payload);
            if (res.success) {
                return { success: true, data: mapBookingToFrontend(res.data) };
            }
            return res;
        } catch (error) {
            return { success: false, message: error.response?.data?.message || 'Có lỗi sửa lịch' };
        }
    },

    // Cập nhật lịch họp 
    updateStatus: async (id, status) => {
        try {
            if (status === 'REJECTED') {
                return await axiosClient.post(`${API_URL}/${id}/reject`);
            } else if (status === 'APPROVED') {
                return await axiosClient.post(`${API_URL}/${id}/approve`);
            }
            return { success: false, message: 'Invalid status' };
        } catch (error) {
            return { success: false, message: error.response?.data?.message || 'Lỗi cập nhật' };
        }
    },

    // Hủy lịch họp
    delete: async (id) => {
        try {
            const res = await axiosClient.delete(`${API_URL}/${id}`);
            return res;
        } catch (error) {
            return { success: false, message: error.response?.data?.message || 'Lỗi hủy lịch' };
        }
    },

    // Lấy danh sách lịch họp
    getAll: async (params = {}) => {
        try {
            const res = await axiosClient.get(API_URL, { params });
            if (res.success && res.data) {
                const mappedData = res.data.map(mapBookingToFrontend);

                let filtered = [...mappedData];

                if (params.search) {
                    const s = params.search.toLowerCase();
                    filtered = filtered.filter(b =>
                        (b.title && b.title.toLowerCase().includes(s)) ||
                        (b.organizer && b.organizer.toLowerCase().includes(s))
                    );
                }

                if (params.status) {
                    filtered = filtered.filter(b => b.status === params.status);
                }

                if (params.roomId) {
                    filtered = filtered.filter(b => b.roomId === params.roomId);
                }

                if (params.date) {
                    const requestedDate = new Date(params.date).toISOString().split('T')[0];
                    filtered = filtered.filter(b => {
                        const bDate = new Date(b.date).toISOString().split('T')[0];
                        return bDate === requestedDate;
                    });
                }

                filtered.sort((a, b) => {
                    const dateCompare = new Date(a.date) - new Date(b.date);
                    if (dateCompare !== 0) return dateCompare;
                    return a.startTime.localeCompare(b.startTime);
                });

                const limit = params.limit || 10;
                const page = params.page || 1;
                const total = filtered.length;
                const start = (page - 1) * limit;
                const data = filtered.slice(start, start + limit);

                return {
                    success: true,
                    data,
                    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
                    allDataForCalendar: filtered
                };
            }
            return res;
        } catch (error) {
            return { success: false, message: 'Lỗi tải danh sách', data: [], allDataForCalendar: [] };
        }
    },

    // Lấy chi tiết lịch họp
    getById: async (id) => {
        try {
            const res = await axiosClient.get(`${API_URL}/${id}`);
            if (res.success) {
                return { success: true, data: mapBookingToFrontend(res.data) };
            }
            return res;
        } catch (error) {
            return { success: false, message: 'Không tìm thấy' };
        }
    }
};

export default meetingBookingService;
