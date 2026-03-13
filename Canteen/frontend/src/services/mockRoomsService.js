// Mock data service cho Quản Lý Phòng Họp
// File: src/services/mockRoomsService.js

const FACILITIES = [
    { id: 'projector', name: 'Máy chiếu', icon: 'ri-slideshow-line' },
    { id: 'whiteboard', name: 'Bảng trắng', icon: 'ri-artboard-line' },
    { id: 'tv', name: 'TV/Màn hình', icon: 'ri-tv-line' },
    { id: 'phone', name: 'Điện thoại hội nghị', icon: 'ri-phone-line' },
    { id: 'wifi', name: 'WiFi', icon: 'ri-wifi-line' },
    { id: 'ac', name: 'Điều hòa', icon: 'ri-wind-line' },
    { id: 'microphone', name: 'Micro', icon: 'ri-mic-line' },
    { id: 'speaker', name: 'Loa', icon: 'ri-volume-up-line' },
];

// Danh sách tòa nhà
const BUILDINGS = ['Tòa A', 'Tòa B', 'Tòa C'];

// Danh sách tầng
const FLOORS = ['Tầng 1', 'Tầng 2', 'Tầng 3', 'Tầng 4', 'Tầng 5', 'Tầng 6'];

// Trạng thái phòng
const ROOM_STATUSES = {
    AVAILABLE: { label: 'Trống', color: 'success', icon: 'ri-checkbox-circle-line' },
    OCCUPIED: { label: 'Đang sử dụng', color: 'danger', icon: 'ri-close-circle-line' },
    MAINTENANCE: { label: 'Bảo trì', color: 'warning', icon: 'ri-tools-line' },
    INACTIVE: { label: 'Ngưng hoạt động', color: 'secondary', icon: 'ri-forbid-line' },
};

// Dữ liệu mock phòng họp
let mockRooms = [
    {
        id: 1,
        roomId: 'ROOM001',
        name: 'Phòng họp A - Sao Sáng',
        building: 'Tòa A',
        floor: 'Tầng 3',
        location: 'Tầng 3, Tòa A',
        capacity: 20,
        facilities: ['projector', 'whiteboard', 'tv', 'wifi', 'ac'],
        description: 'Phòng họp lớn, hiện đại với đầy đủ tiện nghi',
        status: 'AVAILABLE',
        isActive: true,
        createdAt: '2024-01-10T08:00:00.000Z',
        updatedAt: '2024-01-10T08:00:00.000Z',
    },
    {
        id: 2,
        roomId: 'ROOM002',
        name: 'Phòng họp B - Trăng Rằm',
        building: 'Tòa A',
        floor: 'Tầng 2',
        location: 'Tầng 2, Tòa A',
        capacity: 10,
        facilities: ['whiteboard', 'wifi', 'ac', 'microphone'],
        description: 'Phòng họp nhỏ, thích hợp cho cuộc họp nhóm',
        status: 'AVAILABLE',
        isActive: true,
        createdAt: '2024-01-11T08:00:00.000Z',
        updatedAt: '2024-01-11T08:00:00.000Z',
    },
    {
        id: 3,
        roomId: 'ROOM003',
        name: 'Phòng họp C - Mây Bay',
        building: 'Tòa B',
        floor: 'Tầng 4',
        location: 'Tầng 4, Tòa B',
        capacity: 8,
        facilities: ['tv', 'wifi', 'ac'],
        description: 'Phòng họp ấm cúng cho team nhỏ',
        status: 'OCCUPIED',
        isActive: true,
        createdAt: '2024-01-12T08:00:00.000Z',
        updatedAt: '2024-01-12T08:00:00.000Z',
    },
    {
        id: 4,
        roomId: 'ROOM004',
        name: 'Phòng hội thảo - Bầu Trời',
        building: 'Tòa A',
        floor: 'Tầng 5',
        location: 'Tầng 5, Tòa A',
        capacity: 50,
        facilities: ['projector', 'whiteboard', 'tv', 'phone', 'wifi', 'ac', 'microphone', 'speaker'],
        description: 'Phòng hội thảo lớn với hệ thống âm thanh chuyên nghiệp',
        status: 'AVAILABLE',
        isActive: true,
        createdAt: '2024-01-13T08:00:00.000Z',
        updatedAt: '2024-01-13T08:00:00.000Z',
    },
    {
        id: 5,
        roomId: 'ROOM005',
        name: 'Phòng họp D - Sóng Biển',
        building: 'Tòa B',
        floor: 'Tầng 2',
        location: 'Tầng 2, Tòa B',
        capacity: 15,
        facilities: ['projector', 'whiteboard', 'wifi', 'ac'],
        description: 'Phòng họp view đẹp, ánh sáng tự nhiên',
        status: 'MAINTENANCE',
        isActive: true,
        createdAt: '2024-01-14T08:00:00.000Z',
        updatedAt: '2024-01-14T08:00:00.000Z',
    },
    {
        id: 6,
        roomId: 'ROOM006',
        name: 'Phòng training - Núi Cao',
        building: 'Tòa B',
        floor: 'Tầng 3',
        location: 'Tầng 3, Tòa B',
        capacity: 30,
        facilities: ['projector', 'whiteboard', 'tv', 'wifi', 'ac', 'microphone'],
        description: 'Phòng đào tạo với bàn ghế linh hoạt',
        status: 'AVAILABLE',
        isActive: true,
        createdAt: '2024-01-15T08:00:00.000Z',
        updatedAt: '2024-01-15T08:00:00.000Z',
    },
    {
        id: 7,
        roomId: 'ROOM007',
        name: 'Phòng họp VIP - Đỉnh Trời',
        building: 'Tòa C',
        floor: 'Tầng 6',
        location: 'Tầng 6, Tòa C',
        capacity: 12,
        facilities: ['projector', 'tv', 'phone', 'wifi', 'ac', 'microphone', 'speaker'],
        description: 'Phòng họp cao cấp dành cho khách VIP và ban giám đốc',
        status: 'AVAILABLE',
        isActive: false,
        createdAt: '2024-01-16T08:00:00.000Z',
        updatedAt: '2024-01-16T08:00:00.000Z',
    },
    {
        id: 8,
        roomId: 'ROOM008',
        name: 'Phòng họp E - Rừng Xanh',
        building: 'Tòa C',
        floor: 'Tầng 1',
        location: 'Tầng 1, Tòa C',
        capacity: 6,
        facilities: ['whiteboard', 'wifi', 'ac'],
        description: 'Phòng họp nhỏ gọn, tiết kiệm',
        status: 'AVAILABLE',
        isActive: true,
        createdAt: '2024-01-17T08:00:00.000Z',
        updatedAt: '2024-01-17T08:00:00.000Z',
    },
];

// Simulate API delay
const delay = (ms = 400) => new Promise(resolve => setTimeout(resolve, ms));

// Mock Room Service
const mockRoomsService = {
    // Lấy danh sách phòng với filter
    getAll: async (params = {}) => {
        await delay();
        const { search = '', building = '', floor = '', capacity = '', status = '', page = 1, limit = 10 } = params;

        let filtered = [...mockRooms];

        if (search) {
            const s = search.toLowerCase();
            filtered = filtered.filter(r =>
                r.name.toLowerCase().includes(s) ||
                r.roomId.toLowerCase().includes(s) ||
                r.location.toLowerCase().includes(s)
            );
        }
        if (building) {
            filtered = filtered.filter(r => r.building === building);
        }
        if (floor) {
            filtered = filtered.filter(r => r.floor === floor);
        }
        if (capacity) {
            const cap = Number(capacity);
            if (cap === 5) filtered = filtered.filter(r => r.capacity <= 10);
            else if (cap === 10) filtered = filtered.filter(r => r.capacity > 10 && r.capacity <= 20);
            else if (cap === 20) filtered = filtered.filter(r => r.capacity > 20 && r.capacity <= 50);
            else if (cap === 50) filtered = filtered.filter(r => r.capacity > 50);
        }
        if (status) {
            filtered = filtered.filter(r => r.status === status);
        }

        const total = filtered.length;
        const start = (page - 1) * limit;
        const data = filtered.slice(start, start + limit);

        return {
            success: true,
            data,
            pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
        };
    },

    // Lấy chi tiết 1 phòng
    getById: async (id) => {
        await delay();
        const room = mockRooms.find(r => r.id === id);
        if (!room) return { success: false, message: 'Không tìm thấy phòng' };
        return { success: true, data: room };
    },

    // Thêm phòng mới
    create: async (data) => {
        await delay();
        const newId = Math.max(...mockRooms.map(r => r.id)) + 1;
        const newRoom = {
            ...data,
            id: newId,
            roomId: `ROOM${String(newId).padStart(3, '0')}`,
            isActive: true,
            status: 'AVAILABLE',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
        mockRooms.push(newRoom);
        return { success: true, data: newRoom };
    },

    // Cập nhật phòng
    update: async (id, data) => {
        await delay();
        const idx = mockRooms.findIndex(r => r.id === id);
        if (idx === -1) return { success: false, message: 'Không tìm thấy phòng' };
        mockRooms[idx] = { ...mockRooms[idx], ...data, updatedAt: new Date().toISOString() };
        return { success: true, data: mockRooms[idx] };
    },

    // Xóa phòng
    delete: async (id) => {
        await delay();
        const idx = mockRooms.findIndex(r => r.id === id);
        if (idx === -1) return { success: false, message: 'Không tìm thấy phòng' };
        mockRooms.splice(idx, 1);
        return { success: true };
    },

    // Đổi trạng thái hoạt động (isActive)
    toggleActive: async (id) => {
        await delay();
        const idx = mockRooms.findIndex(r => r.id === id);
        if (idx === -1) return { success: false, message: 'Không tìm thấy phòng' };
        mockRooms[idx].isActive = !mockRooms[idx].isActive;
        if (!mockRooms[idx].isActive) {
            mockRooms[idx].status = 'INACTIVE';
        } else {
            mockRooms[idx].status = 'AVAILABLE';
        }
        mockRooms[idx].updatedAt = new Date().toISOString();
        return { success: true, data: mockRooms[idx] };
    },

    // Đổi trạng thái phòng
    updateStatus: async (id, status) => {
        await delay();
        const idx = mockRooms.findIndex(r => r.id === id);
        if (idx === -1) return { success: false, message: 'Không tìm thấy phòng' };
        mockRooms[idx].status = status;
        mockRooms[idx].updatedAt = new Date().toISOString();
        return { success: true, data: mockRooms[idx] };
    },

    // Lấy thống kê
    getStats: async () => {
        await delay(200);
        const total = mockRooms.length;
        const available = mockRooms.filter(r => r.status === 'AVAILABLE' && r.isActive).length;
        const occupied = mockRooms.filter(r => r.status === 'OCCUPIED').length;
        const maintenance = mockRooms.filter(r => r.status === 'MAINTENANCE').length;
        const inactive = mockRooms.filter(r => !r.isActive).length;
        return { success: true, data: { total, available, occupied, maintenance, inactive } };
    },
};

// --- DỮ LIỆU MOCK ĐẶT PHÒNG ---
const today = new Date();
const tomorrow = new Date(today);
tomorrow.setDate(tomorrow.getDate() + 1);
const dayAfter = new Date(today);
dayAfter.setDate(dayAfter.getDate() + 2);
const nextWeek = new Date(today);
nextWeek.setDate(nextWeek.getDate() + 7);

let mockBookings = [
    {
        id: 1,
        bookingId: 'BOOK001',
        roomId: 'ROOM001',
        date: today.toISOString(),
        startTime: '09:00',
        endTime: '11:00',
        title: 'Họp ban giám đốc',
        organizer: 'Nguyễn Văn A',
        participants: 15,
        notes: 'Chuẩn bị tài liệu báo cáo quý 4',
        status: 'APPROVED',
        createdAt: new Date().toISOString()
    },
    {
        id: 2,
        bookingId: 'BOOK002',
        roomId: 'ROOM002',
        date: today.toISOString(),
        startTime: '14:00',
        endTime: '15:30',
        title: 'Họp team Marketing',
        organizer: 'Trần Thị B',
        participants: 8,
        notes: 'Review chiến dịch tháng 12',
        status: 'APPROVED',
        createdAt: new Date().toISOString()
    },
    {
        id: 3,
        bookingId: 'BOOK003',
        roomId: 'ROOM003',
        date: today.toISOString(),
        startTime: '16:00',
        endTime: '17:00',
        title: 'Phỏng vấn ứng viên',
        organizer: 'Lê Văn C',
        participants: 5,
        notes: 'Phỏng vấn vị trí Senior Developer',
        status: 'PENDING',
        createdAt: new Date().toISOString()
    },
    {
        id: 4,
        bookingId: 'BOOK004',
        roomId: 'ROOM004',
        date: tomorrow.toISOString(),
        startTime: '08:30',
        endTime: '12:00',
        title: 'Đào tạo nhân viên mới',
        organizer: 'Phạm Thị D',
        participants: 25,
        notes: 'Đào tạo quy trình làm việc và văn hóa công ty',
        status: 'APPROVED',
        createdAt: new Date().toISOString()
    },
    {
        id: 5,
        bookingId: 'BOOK005',
        roomId: 'ROOM005',
        date: tomorrow.toISOString(),
        startTime: '13:30',
        endTime: '15:00',
        title: 'Hội thảo AI & Machine Learning',
        organizer: 'Hoàng Văn E',
        participants: 12,
        notes: 'Chia sẻ kinh nghiệm triển khai AI',
        status: 'PENDING',
        createdAt: new Date().toISOString()
    },
    {
        id: 6,
        bookingId: 'BOOK006',
        roomId: 'ROOM001',
        date: dayAfter.toISOString(),
        startTime: '10:00',
        endTime: '12:00',
        title: 'Họp khách hàng VIP',
        organizer: 'Nguyễn Văn A',
        participants: 18,
        notes: 'Thuyết trình dự án mới cho khách hàng',
        status: 'APPROVED',
        createdAt: new Date().toISOString()
    },
    {
        id: 7,
        bookingId: 'BOOK007',
        roomId: 'ROOM002',
        date: dayAfter.toISOString(),
        startTime: '14:00',
        endTime: '16:00',
        title: 'Sprint Planning',
        organizer: 'Trần Văn F',
        participants: 9,
        notes: 'Lên kế hoạch sprint tiếp theo',
        status: 'APPROVED',
        createdAt: new Date().toISOString()
    },
    {
        id: 8,
        bookingId: 'BOOK008',
        roomId: 'ROOM006',
        date: nextWeek.toISOString(),
        startTime: '09:00',
        endTime: '17:00',
        title: 'Workshop UX/UI Design',
        organizer: 'Võ Thị G',
        participants: 28,
        notes: 'Workshop toàn ngày về thiết kế trải nghiệm người dùng',
        status: 'APPROVED',
        createdAt: new Date().toISOString()
    },
    {
        id: 9,
        bookingId: 'BOOK009',
        roomId: 'ROOM003',
        date: nextWeek.toISOString(),
        startTime: '14:00',
        endTime: '15:00',
        title: 'Review 1-on-1',
        organizer: 'Đặng Văn H',
        participants: 2,
        notes: 'Đánh giá hiệu suất làm việc',
        status: 'PENDING',
        createdAt: new Date().toISOString()
    },
    {
        id: 10,
        bookingId: 'BOOK010',
        roomId: 'ROOM004',
        date: nextWeek.toISOString(),
        startTime: '15:30',
        endTime: '17:30',
        title: 'Họp tổng kết tháng',
        organizer: 'Bùi Thị I',
        participants: 35,
        notes: 'Tổng kết kết quả kinh doanh tháng 11',
        status: 'APPROVED',
        createdAt: new Date().toISOString()
    }
];

const mockBookingsService = {
    // Lấy danh sách booking, có thể filter
    getAll: async (params = {}) => {
        await delay();
        let filtered = [...mockBookings];

        if (params.search) {
            const s = params.search.toLowerCase();
            filtered = filtered.filter(b =>
                b.title.toLowerCase().includes(s) ||
                b.organizer.toLowerCase().includes(s)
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

        // Sort by date and start time
        filtered.sort((a, b) => {
            const dateCompare = new Date(a.date) - new Date(b.date);
            if (dateCompare !== 0) return dateCompare;
            return a.startTime.localeCompare(b.startTime);
        });

        // Pagination
        const limit = params.limit || 10;
        const page = params.page || 1;
        const total = filtered.length;
        const start = (page - 1) * limit;
        const data = filtered.slice(start, start + limit);

        return {
            success: true,
            data,
            pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
            allDataForCalendar: filtered // Cho các màn không có phân trang
        };
    },

    create: async (data) => {
        await delay();
        const newId = mockBookings.length > 0 ? Math.max(...mockBookings.map(b => b.id)) + 1 : 1;
        const newBooking = {
            ...data,
            id: newId,
            bookingId: `BOOK${String(newId).padStart(3, '0')}`,
            status: 'PENDING',
            createdAt: new Date().toISOString()
        };
        mockBookings.push(newBooking);
        return { success: true, data: newBooking };
    },

    updateStatus: async (id, status) => {
        await delay(200);
        const idx = mockBookings.findIndex(b => b.id === id || b.bookingId === id);
        if (idx === -1) return { success: false, message: 'Không tìm thấy đơn đặt phòng' };

        mockBookings[idx].status = status;
        return { success: true, data: mockBookings[idx] };
    },

    delete: async (id) => {
        await delay(200);
        const idx = mockBookings.findIndex(b => b.id === id || b.bookingId === id);
        if (idx === -1) return { success: false, message: 'Không tìm thấy đơn đặt phòng' };

        mockBookings.splice(idx, 1);
        return { success: true };
    }
};

export { FACILITIES, BUILDINGS, FLOORS, ROOM_STATUSES, mockBookingsService };
export default mockRoomsService;
