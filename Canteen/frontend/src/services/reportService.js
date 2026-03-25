// reportService.js
// Aggregation service for Meeting Room Reports & Statistics.
// All data comes from mockRoomsService / mockBookingsService.
// To connect to real APIs: replace the data-fetching blocks at the top of each method
// and keep the aggregation logic below unchanged.

import mockRoomsService, { mockBookingsService } from './mockRoomsService.js';

// ─── Constants ───────────────────────────────────────────────────────────────
const AVAILABLE_HOURS_PER_DAY = 10; // 08:00 – 18:00 → working-day baseline for utilization

const DEPARTMENTS = [
    'Phòng Kinh Doanh',
    'Phòng Kỹ Thuật',
    'Phòng Marketing',
    'Phòng Nhân Sự',
    'Phòng Tài Chính',
    'Ban Giám Đốc',
    'Phòng Hành Chính',
    'Phòng Pháp Chế',
];

const MEETING_TYPES = [
    'Họp nội bộ',
    'Họp khách hàng',
    'Đào tạo',
    'Workshop',
    'Phỏng vấn',
    'Hội thảo',
    'Review / 1-on-1',
];

// Seed a deterministic department and meetingType onto a booking by id
const seedExtended = (booking) => {
    const deptIdx = (booking.id * 7 + 3) % DEPARTMENTS.length;
    const typeIdx = (booking.id * 5 + 1) % MEETING_TYPES.length;
    return {
        ...booking,
        department: booking.department || DEPARTMENTS[deptIdx],
        meetingType: booking.meetingType || MEETING_TYPES[typeIdx],
    };
};

// Parse "HH:mm" → decimal hours (e.g. "09:30" → 9.5)
const toHours = (timeStr) => {
    if (!timeStr) return 0;
    const [h, m] = timeStr.split(':').map(Number);
    return h + (m || 0) / 60;
};

// Duration in hours between two "HH:mm" strings
const durationHours = (start, end) => {
    const diff = toHours(end) - toHours(start);
    return diff > 0 ? diff : 0;
};

// Count working days between two Date objects (inclusive, Mon–Fri)
const workingDaysBetween = (from, to) => {
    let count = 0;
    const cur = new Date(from);
    cur.setHours(0, 0, 0, 0);
    const end = new Date(to);
    end.setHours(23, 59, 59, 999);
    while (cur <= end) {
        const dow = cur.getDay();
        if (dow !== 0 && dow !== 6) count++;
        cur.setDate(cur.getDate() + 1);
    }
    return count || 1;
};

// Format decimal hours as "Xg Ym"
export const formatHours = (h) => {
    const hours = Math.floor(h);
    const mins = Math.round((h - hours) * 60);
    if (mins === 0) return `${hours}g`;
    return `${hours}g ${mins}m`;
};

// ─── Simulate API delay ───────────────────────────────────────────────────────
const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms));

// ─── Main Service ─────────────────────────────────────────────────────────────
const reportService = {
    /**
     * Load all raw data (rooms + bookings) and enrich bookings with
     * department / meetingType for FE use.
     * Returns: { rooms, bookings }
     *
     * 🔄 Replace with: const rooms = await api.get('/rooms'); const bookings = await api.get('/bookings');
     */
    loadRawData: async () => {
        await delay();
        const [roomsRes, bookingsRes] = await Promise.all([
            mockRoomsService.getAll({ limit: 200 }),
            mockBookingsService.getAll({ limit: 200 }),
        ]);
        const rooms = roomsRes.data || [];
        const bookings = (bookingsRes.data || []).map(seedExtended);
        return { rooms, bookings };
    },

    /**
     * Apply frontend filters to an array of bookings.
     * filters: { dateFrom, dateTo, roomId, department, organizer, meetingType }
     */
    applyFilters: (bookings, filters = {}) => {
        let result = [...bookings];

        if (filters.dateFrom) {
            const from = new Date(filters.dateFrom);
            from.setHours(0, 0, 0, 0);
            result = result.filter((b) => new Date(b.date) >= from);
        }
        if (filters.dateTo) {
            const to = new Date(filters.dateTo);
            to.setHours(23, 59, 59, 999);
            result = result.filter((b) => new Date(b.date) <= to);
        }
        if (filters.roomId) {
            result = result.filter((b) => b.roomId === filters.roomId);
        }
        if (filters.department) {
            result = result.filter((b) =>
                b.department?.toLowerCase().includes(filters.department.toLowerCase())
            );
        }
        if (filters.organizer) {
            result = result.filter((b) =>
                b.organizer?.toLowerCase().includes(filters.organizer.toLowerCase())
            );
        }
        if (filters.meetingType) {
            result = result.filter((b) => b.meetingType === filters.meetingType);
        }

        return result;
    },

    /**
     * Compute all aggregated stats for the main report dashboard.
     * rooms: full room list; bookings: already-filtered booking list
     */
    computeStats: (rooms, bookings, filters = {}) => {
        const roomMap = Object.fromEntries(rooms.map((r) => [r.roomId, r]));

        // ── KPI Summary ──────────────────────────────────────────────
        const totalBookings = bookings.length;
        const cancelledBookings = bookings.filter(
            (b) => b.status === 'CANCELLED' || b.status === 'REJECTED'
        ).length;
        const cancellationRate =
            totalBookings > 0
                ? Math.round((cancelledBookings / totalBookings) * 100)
                : 0;
        const totalHours = bookings.reduce(
            (acc, b) => acc + durationHours(b.startTime, b.endTime),
            0
        );
        const activeRooms = rooms.filter((r) => r.isActive).length;

        // ── Top Rooms ────────────────────────────────────────────────
        const roomStats = {};
        bookings.forEach((b) => {
            if (!roomStats[b.roomId]) {
                const room = roomMap[b.roomId] || {};
                roomStats[b.roomId] = {
                    roomId: b.roomId,
                    roomName: room.name || b.roomId,
                    location: room.location || '',
                    capacity: room.capacity || 0,
                    bookingCount: 0,
                    totalHours: 0,
                };
            }
            roomStats[b.roomId].bookingCount++;
            roomStats[b.roomId].totalHours += durationHours(b.startTime, b.endTime);
        });
        const topRooms = Object.values(roomStats)
            .sort((a, b) => b.bookingCount - a.bookingCount)
            .map((r, idx) => ({ ...r, rank: idx + 1 }));

        // ── Usage Frequency (by room × iso-week label) ───────────────
        const weekLabels = new Set();
        const roomWeekMap = {};
        bookings.forEach((b) => {
            const d = new Date(b.date);
            const weekStart = new Date(d);
            weekStart.setDate(d.getDate() - d.getDay() + 1); // Mon
            const label = `T${weekStart.getDate()}/${weekStart.getMonth() + 1}`;
            weekLabels.add(label);
            const key = `${b.roomId}__${label}`;
            roomWeekMap[key] = (roomWeekMap[key] || 0) + 1;
        });
        const weekLabelsSorted = [...weekLabels].sort();

        const usageFrequency = rooms.map((room) => {
            const byCounts = {};
            weekLabelsSorted.forEach((w) => {
                byCounts[w] = roomWeekMap[`${room.roomId}__${w}`] || 0;
            });
            const total = Object.values(byCounts).reduce((s, v) => s + v, 0);
            return {
                roomId: room.roomId,
                roomName: room.name,
                byCounts,
                total,
            };
        });

        // ── Top Departments ──────────────────────────────────────────
        const deptStats = {};
        bookings.forEach((b) => {
            const dept = b.department || 'Chưa xác định';
            if (!deptStats[dept]) {
                deptStats[dept] = { department: dept, bookingCount: 0, totalHours: 0 };
            }
            deptStats[dept].bookingCount++;
            deptStats[dept].totalHours += durationHours(b.startTime, b.endTime);
        });
        const totalDeptBookings = Object.values(deptStats).reduce(
            (s, d) => s + d.bookingCount,
            0
        );
        const topDepartments = Object.values(deptStats)
            .sort((a, b) => b.bookingCount - a.bookingCount)
            .map((d, idx) => ({
                ...d,
                rank: idx + 1,
                share:
                    totalDeptBookings > 0
                        ? Math.round((d.bookingCount / totalDeptBookings) * 100)
                        : 0,
            }));

        // ── Utilization ──────────────────────────────────────────────
        let workingDays = 20; // fallback
        if (filters.dateFrom && filters.dateTo) {
            workingDays = workingDaysBetween(
                new Date(filters.dateFrom),
                new Date(filters.dateTo)
            );
        }
        const availableHoursPerRoom = workingDays * AVAILABLE_HOURS_PER_DAY;

        const utilization = rooms.map((room) => {
            const stats = roomStats[room.roomId] || { bookingCount: 0, totalHours: 0 };
            const util =
                availableHoursPerRoom > 0
                    ? Math.min(100, Math.round((stats.totalHours / availableHoursPerRoom) * 100))
                    : 0;
            return {
                roomId: room.roomId,
                roomName: room.name,
                location: room.location,
                capacity: room.capacity,
                bookingCount: stats.bookingCount,
                bookedHours: stats.totalHours,
                availableHours: availableHoursPerRoom,
                utilization: util,
            };
        });

        const topRoomForKpi = topRooms[0];

        return {
            kpi: {
                totalBookings,
                totalHours,
                cancellationRate,
                activeRooms,
                topRoomName: topRoomForKpi?.roomName || '—',
            },
            topRooms,
            usageFrequency,
            weekLabels: weekLabelsSorted,
            topDepartments,
            utilization,
        };
    },

    /** Convenience: load data + apply filters + compute stats in one call */
    getReportData: async (filters = {}) => {
        const { rooms, bookings } = await reportService.loadRawData();
        const filtered = reportService.applyFilters(bookings, filters);
        const stats = reportService.computeStats(rooms, filtered, filters);
        return { rooms, bookings: filtered, allBookings: bookings, stats };
    },

    /** Return unique room options for filter dropdown */
    getRoomOptions: async () => {
        const res = await mockRoomsService.getAll({ limit: 200 });
        return (res.data || []).map((r) => ({ value: r.roomId, label: r.name }));
    },

    /** Return unique department options */
    getDepartmentOptions: () =>
        DEPARTMENTS.map((d) => ({ value: d, label: d })),

    /** Return meeting type options */
    getMeetingTypeOptions: () =>
        MEETING_TYPES.map((t) => ({ value: t, label: t })),

    AVAILABLE_HOURS_PER_DAY,
    formatHours,
    durationHours,
};

export default reportService;
