// mockIncidentService.js
// Mock data for meeting room incidents / sự cố.
// 🔄 Replace with real API: change each method's data source to api.get('/incidents', params)

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms));

export const INCIDENT_TYPES = [
    { value: 'EQUIPMENT', label: 'Thiết bị hỏng' },
    { value: 'NOISE', label: 'Tiếng ồn' },
    { value: 'CLEANLINESS', label: 'Vệ sinh' },
    { value: 'AC', label: 'Điều hòa' },
    { value: 'NETWORK', label: 'Mạng / Internet' },
    { value: 'PROJECTOR', label: 'Máy chiếu' },
    { value: 'OTHER', label: 'Khác' },
];

export const INCIDENT_SEVERITIES = [
    { value: 'LOW', label: 'Thấp', color: 'success' },
    { value: 'MEDIUM', label: 'Trung bình', color: 'warning' },
    { value: 'HIGH', label: 'Cao', color: 'danger' },
];

export const INCIDENT_STATUSES = [
    { value: 'OPEN', label: 'Đang mở', color: 'danger' },
    { value: 'INVESTIGATING', label: 'Đang xử lý', color: 'warning' },
    { value: 'RESOLVED', label: 'Đã xử lý', color: 'success' },
];

const d = (offset, hour = '08:00') => {
    const baseDate = new Date('2026-03-01T00:00:00');
    baseDate.setDate(baseDate.getDate() + offset);
    return baseDate.toISOString().split('T')[0];
};

const mockIncidents = [
    {
        id: 1,
        title: 'Máy chiếu không bật được',
        roomId: 'ROOM001',
        roomName: 'Phòng họp A - Sao Sáng',
        date: d(0),
        type: 'PROJECTOR',
        severity: 'HIGH',
        status: 'RESOLVED',
        reportedBy: 'Nguyễn Văn A',
        description: 'Máy chiếu không phản hồi khi nhấn nút nguồn, đèn đỏ nhấp nháy liên tục.',
    },
    {
        id: 2,
        title: 'Điều hòa không hoạt động',
        roomId: 'ROOM002',
        roomName: 'Phòng họp B - Trăng Rằm',
        date: d(1),
        type: 'AC',
        severity: 'MEDIUM',
        status: 'RESOLVED',
        reportedBy: 'Trần Thị B',
        description: 'Điều hòa bật nhưng không có luồng khí lạnh, nhiệt độ phòng tăng cao.',
    },
    {
        id: 3,
        title: 'Kết nối WiFi bị ngắt liên tục',
        roomId: 'ROOM003',
        roomName: 'Phòng họp C - Mây Bay',
        date: d(2),
        type: 'NETWORK',
        severity: 'MEDIUM',
        status: 'INVESTIGATING',
        reportedBy: 'Lê Văn C',
        description: 'Trong cuộc họp online, WiFi bị ngắt kết nối mỗi 5–10 phút.',
    },
    {
        id: 4,
        title: 'Bảng trắng bị bẩn, không xóa được',
        roomId: 'ROOM001',
        roomName: 'Phòng họp A - Sao Sáng',
        date: d(3),
        type: 'CLEANLINESS',
        severity: 'LOW',
        status: 'RESOLVED',
        reportedBy: 'Phạm Thị D',
        description: 'Bảng trắng có vết mực cũ khó xóa, ảnh hưởng đến việc trình bày.',
    },
    {
        id: 5,
        title: 'Loa hội thảo bị nhiễu',
        roomId: 'ROOM004',
        roomName: 'Phòng hội thảo - Bầu Trời',
        date: d(4),
        type: 'EQUIPMENT',
        severity: 'HIGH',
        status: 'RESOLVED',
        reportedBy: 'Hoàng Văn E',
        description: 'Loa phát ra tiếng ồn và nhiễu khi kết nối với máy tính qua Bluetooth.',
    },
    {
        id: 6,
        title: 'Tiếng ồn từ phòng bên cạnh',
        roomId: 'ROOM002',
        roomName: 'Phòng họp B - Trăng Rằm',
        date: d(5),
        type: 'NOISE',
        severity: 'LOW',
        status: 'RESOLVED',
        reportedBy: 'Trần Văn F',
        description: 'Tiếng ồn từ công trình sửa chữa bên cạnh ảnh hưởng đến cuộc họp.',
    },
    {
        id: 7,
        title: 'Màn hình TV không hiển thị',
        roomId: 'ROOM006',
        roomName: 'Phòng training - Núi Cao',
        date: d(6),
        type: 'EQUIPMENT',
        severity: 'HIGH',
        status: 'OPEN',
        reportedBy: 'Võ Thị G',
        description: 'TV kết nối qua HDMI nhưng màn hình không nhận tín hiệu.',
    },
    {
        id: 8,
        title: 'Ghế bị gãy chân',
        roomId: 'ROOM003',
        roomName: 'Phòng họp C - Mây Bay',
        date: d(7),
        type: 'EQUIPMENT',
        severity: 'LOW',
        status: 'INVESTIGATING',
        reportedBy: 'Đặng Văn H',
        description: 'Một chiếc ghế trong phòng bị gãy một chân, tiềm ẩn nguy cơ tai nạn.',
    },
    {
        id: 9,
        title: 'Điều hòa bị rò nước',
        roomId: 'ROOM005',
        roomName: 'Phòng họp D - Sóng Biển',
        date: d(8),
        type: 'AC',
        severity: 'HIGH',
        status: 'INVESTIGATING',
        reportedBy: 'Bùi Thị I',
        description: 'Dàn lạnh bị rò nước, nước nhỏ xuống sàn gây trơn trượt.',
    },
    {
        id: 10,
        title: 'Micro hội thảo không hoạt động',
        roomId: 'ROOM004',
        roomName: 'Phòng hội thảo - Bầu Trời',
        date: d(9),
        type: 'EQUIPMENT',
        severity: 'MEDIUM',
        status: 'RESOLVED',
        reportedBy: 'Nguyễn Văn A',
        description: 'Micro không dây hết pin và không có pin dự phòng.',
    },
    {
        id: 11,
        title: 'Cửa phòng bị kẹt',
        roomId: 'ROOM007',
        roomName: 'Phòng họp VIP - Đỉnh Trời',
        date: d(10),
        type: 'OTHER',
        severity: 'MEDIUM',
        status: 'RESOLVED',
        reportedBy: 'Trần Thị B',
        description: 'Cửa phòng bị kẹt không mở được từ bên trong, phải nhờ bảo vệ hỗ trợ.',
    },
    {
        id: 12,
        title: 'Máy chiếu bị mờ hình',
        roomId: 'ROOM006',
        roomName: 'Phòng training - Núi Cao',
        date: d(11),
        type: 'PROJECTOR',
        severity: 'MEDIUM',
        status: 'OPEN',
        reportedBy: 'Lê Văn C',
        description: 'Hình chiếu bị mờ, cần thay bóng đèn projector.',
    },
    {
        id: 13,
        title: 'Mất điện đột ngột trong cuộc họp',
        roomId: 'ROOM001',
        roomName: 'Phòng họp A - Sao Sáng',
        date: d(12),
        type: 'OTHER',
        severity: 'HIGH',
        status: 'RESOLVED',
        reportedBy: 'Phạm Thị D',
        description: 'Điện phòng họp bị ngắt trong 15 phút giữa cuộc họp quan trọng với khách.',
    },
    {
        id: 14,
        title: 'WiFi băng thông chậm',
        roomId: 'ROOM008',
        roomName: 'Phòng họp E - Rừng Xanh',
        date: d(13),
        type: 'NETWORK',
        severity: 'LOW',
        status: 'INVESTIGATING',
        reportedBy: 'Hoàng Văn E',
        description: 'Tốc độ WiFi trong phòng rất chậm, ảnh hưởng đến họp video call.',
    },
    {
        id: 15,
        title: 'Vệ sinh phòng chưa được dọn sau buổi họp',
        roomId: 'ROOM005',
        roomName: 'Phòng họp D - Sóng Biển',
        date: d(14),
        type: 'CLEANLINESS',
        severity: 'LOW',
        status: 'RESOLVED',
        reportedBy: 'Trần Văn F',
        description: 'Phòng chưa được dọn sau sự kiện tối hôm trước, rác và ly nước còn trên bàn.',
    },
    {
        id: 16,
        title: 'Ổ cắm điện bị hỏng',
        roomId: 'ROOM002',
        roomName: 'Phòng họp B - Trăng Rằm',
        date: d(8),
        type: 'EQUIPMENT',
        severity: 'MEDIUM',
        status: 'OPEN',
        reportedBy: 'Võ Thị G',
        description: '2 ổ cắm điện trên bàn họp không có điện, máy tính nhanh hết pin.',
    },
    {
        id: 17,
        title: 'Tiếng ồn từ thiết bị làm lạnh',
        roomId: 'ROOM004',
        roomName: 'Phòng hội thảo - Bầu Trời',
        date: d(7),
        type: 'NOISE',
        severity: 'MEDIUM',
        status: 'OPEN',
        reportedBy: 'Đặng Văn H',
        description: 'Tiếng ồn từ điều hòa công nghiệp gây khó chịu trong suốt buổi họp.',
    },
    {
        id: 18,
        title: 'Màn hình TV bị rạn nứt',
        roomId: 'ROOM003',
        roomName: 'Phòng họp C - Mây Bay',
        date: d(13),
        type: 'EQUIPMENT',
        severity: 'HIGH',
        status: 'OPEN',
        reportedBy: 'Bùi Thị I',
        description: 'Màn hình TV bị rạn nứt ở góc, cần thay thế ngay.',
    },
];

const mockIncidentService = {
    /**
     * Get all incidents with optional filters.
     * filters: { roomId, type, severity, status, search, dateFrom, dateTo }
     * 🔄 Replace with: return api.get('/incidents', { params: filters });
     */
    getAll: async (filters = {}) => {
        await delay();
        let result = [...mockIncidents];

        if (filters.search) {
            const s = filters.search.toLowerCase();
            result = result.filter(
                (i) =>
                    i.title.toLowerCase().includes(s) ||
                    i.roomName.toLowerCase().includes(s) ||
                    i.reportedBy.toLowerCase().includes(s) ||
                    i.description.toLowerCase().includes(s)
            );
        }
        if (filters.roomId) {
            result = result.filter((i) => i.roomId === filters.roomId);
        }
        if (filters.type) {
            result = result.filter((i) => i.type === filters.type);
        }
        if (filters.severity) {
            result = result.filter((i) => i.severity === filters.severity);
        }
        if (filters.status) {
            result = result.filter((i) => i.status === filters.status);
        }
        if (filters.dateFrom) {
            result = result.filter((i) => i.date >= filters.dateFrom);
        }
        if (filters.dateTo) {
            result = result.filter((i) => i.date <= filters.dateTo);
        }

        // Sort newest first
        result.sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);

        const total = result.length;
        const page = filters.page || 1;
        const limit = filters.limit || 10;
        const data = result.slice((page - 1) * limit, page * limit);

        return {
            success: true,
            data,
            allData: result,
            pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
        };
    },

    /**
     * Incident summary stats.
     * 🔄 Replace with: return api.get('/incidents/stats');
     */
    getStats: async () => {
        await delay(100);
        const total = mockIncidents.length;
        const open = mockIncidents.filter((i) => i.status === 'OPEN').length;
        const investigating = mockIncidents.filter((i) => i.status === 'INVESTIGATING').length;
        const resolved = mockIncidents.filter((i) => i.status === 'RESOLVED').length;
        const high = mockIncidents.filter((i) => i.severity === 'HIGH').length;
        return { success: true, data: { total, open, investigating, resolved, high } };
    },
};

export default mockIncidentService;
