import axiosClient from './axiosClient';
import { vehicleService } from './vehicleService';
import driverServiceModule from './driverService';

const ENDPOINT = '/car-bookings';

export const BOOKING_STATUS = {
    PENDING: 'PENDING',
    APPROVED: 'APPROVED',
    ASSIGNED: 'ASSIGNED',
    ON_TRIP: 'ON_TRIP',
    COMPLETED: 'COMPLETED',
    CANCELLED: 'CANCELLED',
    REJECTED: 'REJECTED'
};

export const VEHICLE_STATUS = {
    AVAILABLE: 'AVAILABLE',
    BUSY: 'ON_TRIP',         // xe đang chạy
    MAINTENANCE: 'MAINTENANCE',
    UNAVAILABLE: 'UNAVAILABLE'
};

export const PRIORITY_LABEL = {
    NORMAL: 'Thấp',
    HIGH: 'Cao',
    URGENT: 'Khẩn cấp'
};

const dispatchService = {
    createBooking: (bookingData) => {
        return axiosClient.post(ENDPOINT, bookingData);
    },

    getMyBookings: async () => {
        try {
            const response = await axiosClient.get(`${ENDPOINT}/my`);
            return response.data || response;
        } catch (error) {
            console.warn('Lỗi lấy dữ liệu cá nhân:', error);
            return [];
        }
    },

    getAllBookings: async () => {
        try {
            const response = await axiosClient.get(ENDPOINT);
            return response.data || response;
        } catch (error) {
            console.warn('Lỗi lấy tất cả dữ liệu:', error);
            return [];
        }
    },

    updateBooking: (data) => {
        const { id, ...updateData } = data;
        return axiosClient.patch(`${ENDPOINT}/${id}`, updateData);
    },

    cancelBooking: (id) => axiosClient.patch(`${ENDPOINT}/${id}/cancel`),

    completeBooking: (id) => axiosClient.patch(`${ENDPOINT}/${id}/complete`),

    approveBooking: (id) => axiosClient.patch(`${ENDPOINT}/${id}/approve`),

    rejectBooking: (id, reason) => axiosClient.patch(`${ENDPOINT}/${id}/reject`, { reason: reason || '' }),

    assignVehicleAndDriver: (id, vehicleId, driverId) => {
        return axiosClient.patch(`${ENDPOINT}/${id}/assign`, { vehicleId, driverId });
    },

    getAvailableResources: async (startTime, endTime, excludeId) => {
        try {
            const params = new URLSearchParams({
                startTime: new Date(startTime).toISOString(),
                endTime: new Date(endTime).toISOString(),
            });
            if (excludeId) params.append('excludeId', excludeId);

            const res = await axiosClient.get(`${ENDPOINT}/available-resources?${params.toString()}`);
            const data = res.data || res;
            return {
                busyVehicleIds: data.busyVehicleIds || [],
                busyDriverIds: data.busyDriverIds || []
            };
        } catch (e) {
            console.warn('Lỗi lấy available resources:', e);
            return { busyVehicleIds: [], busyDriverIds: [] };
        }
    },

    getAllVehicles: async () => {
        try {
            const result = await vehicleService.getVehicles({ limit: 100 });
            if (result.success) return result.data || [];
            console.warn('Lỗi lấy danh sách xe:', result.error);
            return [];
        } catch (e) {
            console.warn('Lỗi lấy danh sách xe:', e);
            return [];
        }
    },

    getAllDrivers: async () => {
        try {
            const res = await driverServiceModule.getAll({ limit: 200 });
            if (Array.isArray(res)) return res;
            if (Array.isArray(res?.data)) return res.data;
            return [];
        } catch (e) {
            console.warn('Lỗi lấy danh sách tài xế:', e);
            return [];
        }
    },

    exportMyHistory: (fromDate, toDate) => {
        let url = `${ENDPOINT}/my/export`;
        if (fromDate && toDate) {
            url += `?from=${fromDate}&to=${toDate}`;
        }
        return axiosClient.get(url, { responseType: 'blob' });
    },

    getKPIData: async () => {
        try {
            const todayStart = new Date();
            todayStart.setHours(0, 0, 0, 0);
            const todayEnd = new Date();
            todayEnd.setHours(23, 59, 59, 999);

            const [todaySummaryRes, allTimeSummaryRes, vehiclesResult, driversRaw] = await Promise.all([
                axiosClient.get(`${ENDPOINT}/reports/summary?from=${todayStart.toISOString()}&to=${todayEnd.toISOString()}`).catch(() => null),
                axiosClient.get(`${ENDPOINT}/reports/summary`).catch(() => null),
                vehicleService.getVehicles({ limit: 200 }).catch(() => ({ success: false, data: [] })),
                driverServiceModule.getAll({ limit: 200 }).catch(() => [])
            ]);

            const todaySummary = todaySummaryRes ? (todaySummaryRes.data || todaySummaryRes) : {};
            const tripsPerDay = todaySummary.totalTrips || 0;

            const allTimeSummary = allTimeSummaryRes ? (allTimeSummaryRes.data || allTimeSummaryRes) : {};
            const byStatus = allTimeSummary.byStatus || [];
            const totalBookings = allTimeSummary.totalTrips || 0;
            const completedBookings = byStatus.find(s => s.status === 'COMPLETED')?._count?.id || 0;

            const vehicles = vehiclesResult.success ? (vehiclesResult.data || []) : [];
            const totalVehicles = vehicles.length;
            const inUseVehicles = vehicles.filter(v => v.status === 'ON_TRIP' || v.status === 'ASSIGNED').length;
            const vehicleUtilizationRate = totalVehicles > 0
                ? parseFloat((inUseVehicles / totalVehicles * 100).toFixed(1))
                : 0;

            // topVehicles đã được backend enrich sẵn plateNumber, name, completedTrips
            const vehicleStats = allTimeSummary.topVehicles || [];

            const drivers = Array.isArray(driversRaw) ? driversRaw
                : Array.isArray(driversRaw?.data) ? driversRaw.data : [];
            const ratedDrivers = drivers.filter(d => Number(d.rating) > 0);
            const avgRating = ratedDrivers.length > 0
                ? parseFloat((ratedDrivers.reduce((sum, d) => sum + Number(d.rating), 0) / ratedDrivers.length).toFixed(1))
                : 0;

            // Xây dựng driverStats cho danh sách tài xế
            const driverStats = drivers.map(d => ({
                id: d.id,
                fullName: d.user?.fullName || d.fullName || `Tài xế #${d.id}`,
                rating: Number(d.rating) || 0
            })).sort((a, b) => b.rating - a.rating);

            return {
                vehicleUtilizationRate,
                vehicleStats,
                driverStats,
                tripsPerDay,
                averageRating: avgRating,
                totalBookings,
                completedBookings
            };
        } catch (error) {
            console.error('Lỗi tải KPI data:', error);
            return {
                vehicleUtilizationRate: 0,
                vehicleStats: [],
                driverStats: [],
                tripsPerDay: 0,
                averageRating: 0,
                totalBookings: 0,
                completedBookings: 0
            };
        }
    },


    getStatistics: async () => {
        try {
            const todayStart = new Date();
            todayStart.setHours(0, 0, 0, 0);
            const todayEnd = new Date();
            todayEnd.setHours(23, 59, 59, 999);

            const [statsRes, vehiclesResult, driversRes] = await Promise.all([
                axiosClient.get(
                    `${ENDPOINT}/reports/summary?from=${todayStart.toISOString()}&to=${todayEnd.toISOString()}`
                ),
                vehicleService.getVehicles({ limit: 100 }).catch(() => ({ success: false, data: [] })),
                driverServiceModule.getAll({ limit: 200 }).catch(() => ({ data: [] }))
            ]);

            const statsData = statsRes.data || statsRes;
            const vehicles = vehiclesResult.success ? (vehiclesResult.data || []) : [];
            const driversRaw = driversRes;
            const drivers = Array.isArray(driversRaw) ? driversRaw
                : Array.isArray(driversRaw?.data) ? driversRaw.data : [];

            const availableVehiclesCount = vehicles.filter(v => v.status === 'AVAILABLE').length;
            const onDutyDriversCount = drivers.filter(d => d.status === 'ON_DUTY' || d.status === 'AVAILABLE').length;

            return {
                pendingCount: statsData.byStatus?.find(s => s.status === 'PENDING')?._count?.id || 0,
                inProgressCount: statsData.byStatus?.find(s => s.status === 'ON_TRIP')?._count?.id || 0,
                todayBookingsCount: statsData.totalTrips || 0,
                availableVehiclesCount,
                onDutyDriversCount
            };
        } catch (error) {
            return { pendingCount: 0, inProgressCount: 0, todayBookingsCount: 0, availableVehiclesCount: 0, onDutyDriversCount: 0 };
        }
    }
};

export default dispatchService;
