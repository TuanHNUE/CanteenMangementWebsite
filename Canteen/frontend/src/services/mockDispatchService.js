// Mock data service for Booking Dispatch System
// Provides sample data for bookings, vehicles, drivers, and messages

// Booking status constants
export const BOOKING_STATUS = {
    PENDING: 'PENDING',
    APPROVED: 'APPROVED',
    DISPATCHED: 'DISPATCHED',
    IN_PROGRESS: 'IN_PROGRESS',
    COMPLETED: 'COMPLETED',
    CANCELLED: 'CANCELLED',
    REJECTED: 'REJECTED'
};

// Vehicle status constants
export const VEHICLE_STATUS = {
    AVAILABLE: 'AVAILABLE',
    BUSY: 'BUSY',
    MAINTENANCE: 'MAINTENANCE',
    UNAVAILABLE: 'UNAVAILABLE'
};

// Driver status constants
export const DRIVER_STATUS = {
    AVAILABLE: 'AVAILABLE',
    BUSY: 'BUSY',
    OFF_DUTY: 'OFF_DUTY'
};

// Generate sample bookings
const generateSampleBookings = () => {
    const today = new Date();
    const formatDate = (date) => date.toISOString().split('T')[0];

    const bookings = [
        {
            id: 'BK001',
            userId: 'USER001',
            userName: 'Nguyễn Văn A',
            userRank: 'Trưởng phòng',
            departmentId: 'DEPT001',
            departmentName: 'Phòng Kinh Doanh',
            purpose: 'Họp khách hàng',
            departureDate: formatDate(new Date(today.getTime() + 86400000)), // Tomorrow
            departureTime: '08:00',
            returnDate: formatDate(new Date(today.getTime() + 86400000)),
            returnTime: '17:00',
            fromLocation: 'Văn phòng chính - 123 Lê Lợi, Q1, TP.HCM',
            toLocation: 'Khách sạn Caravelle',
            stops: 'Trung tâm Hội nghị',
            numPassengers: 4,
            teamLeader: 'Nguyễn Văn A',
            notes: 'Cần xe rộng rãi, có cốp lớn',
            preferInternal: true,
            status: BOOKING_STATUS.APPROVED,
            priority: 120,
            createdAt: new Date(today.getTime() - 172800000).toISOString(), // 2 days ago
            driverId: null,
            driverName: null,
            vehicleId: null,
            vehicleName: null,
            assignedAt: null,
            assignedBy: null
        },
        {
            id: 'BK002',
            userId: 'USER002',
            userName: 'Trần Thị B',
            userRank: 'Giám đốc',
            departmentId: 'DEPT002',
            departmentName: 'Ban Giám Đốc',
            purpose: 'Công tác ngoại tỉnh',
            departureDate: formatDate(new Date(today.getTime() + 259200000)), // 3 days
            departureTime: '06:00',
            returnDate: formatDate(new Date(today.getTime() + 345600000)), // 4 days
            returnTime: '20:00',
            fromLocation: 'Văn phòng chính - 123 Lê Lợi, Q1, TP.HCM',
            toLocation: 'Chi nhánh Đà Nẵng - 789 Trần Phú, Hải Châu, ĐN',
            stops: 'Sân bay Đà Nẵng',
            numPassengers: 2,
            teamLeader: 'Trần Thị B',
            notes: 'Ưu tiên xe cao cấp',
            preferInternal: true,
            status: BOOKING_STATUS.PENDING,
            priority: 200,
            createdAt: new Date(today.getTime() - 86400000).toISOString(), // 1 day ago
            driverId: null,
            driverName: null,
            vehicleId: null,
            vehicleName: null,
            assignedAt: null,
            assignedBy: null
        },
        {
            id: 'BK003',
            userId: 'USER003',
            userName: 'Lê Văn C',
            userRank: 'Nhân viên',
            departmentId: 'DEPT003',
            departmentName: 'Phòng Kỹ Thuật',
            purpose: 'Đưa đón sân bay',
            departureDate: formatDate(today),
            departureTime: '14:00',
            returnDate: formatDate(today),
            returnTime: '16:00',
            fromLocation: 'Văn phòng chính - 123 Lê Lợi, Q1, TP.HCM',
            toLocation: 'Sân bay Tân Sơn Nhất',
            stops: '',
            numPassengers: 1,
            teamLeader: 'Lê Văn C',
            notes: '',
            preferInternal: true,
            status: BOOKING_STATUS.DISPATCHED,
            priority: 80,
            createdAt: new Date(today.getTime() - 3600000).toISOString(), // 1 hour ago
            driverId: 'DR001',
            driverName: 'Nguyễn Văn An',
            vehicleId: 'VH001',
            vehicleName: 'Toyota Camry - 51A-12345',
            assignedAt: new Date(today.getTime() - 1800000).toISOString(), // 30 min ago
            assignedBy: 'Điều phối viên'
        },
        {
            id: 'BK004',
            userId: 'USER004',
            userName: 'Phạm Thị D',
            userRank: 'Trưởng phòng',
            departmentId: 'DEPT001',
            departmentName: 'Phòng Kinh Doanh',
            purpose: 'Tham quan khảo sát',
            departureDate: formatDate(new Date(today.getTime() + 86400000)),
            departureTime: '09:00',
            returnDate: formatDate(new Date(today.getTime() + 86400000)),
            returnTime: '18:00',
            fromLocation: 'Văn phòng chính - 123 Lê Lợi, Q1, TP.HCM',
            toLocation: 'Nhà máy Long An',
            stops: 'Nhà máy Bình Dương',
            numPassengers: 8,
            teamLeader: 'Phạm Thị D',
            notes: 'Cần xe 16 chỗ',
            preferInternal: true,
            status: BOOKING_STATUS.APPROVED,
            priority: 140,
            createdAt: new Date(today.getTime() - 259200000).toISOString(), // 3 days ago
            driverId: null,
            driverName: null,
            vehicleId: null,
            vehicleName: null,
            assignedAt: null,
            assignedBy: null
        },
        {
            id: 'BK005',
            userId: 'USER005',
            userName: 'Hoàng Văn E',
            userRank: 'Phó giám đốc',
            departmentId: 'DEPT002',
            departmentName: 'Ban Giám Đốc',
            purpose: 'Sự kiện công ty',
            departureDate: formatDate(new Date(today.getTime() + 172800000)), // 2 days
            departureTime: '07:30',
            returnDate: formatDate(new Date(today.getTime() + 172800000)),
            returnTime: '22:00',
            fromLocation: 'Văn phòng chính - 123 Lê Lợi, Q1, TP.HCM',
            toLocation: 'Trung tâm Hội nghị Quốc gia',
            stops: '',
            numPassengers: 5,
            teamLeader: 'Hoàng Văn E',
            notes: 'Quan trọng, không được trễ',
            preferInternal: true,
            status: BOOKING_STATUS.APPROVED,
            priority: 180,
            createdAt: new Date(today.getTime() - 432000000).toISOString(), // 5 days ago
            driverId: null,
            driverName: null,
            vehicleId: null,
            vehicleName: null,
            assignedAt: null,
            assignedBy: null
        }
    ];

    return bookings;
};

// Generate sample vehicles
const generateSampleVehicles = () => {
    return [
        {
            id: 'VH001',
            name: 'Toyota Camry',
            plate: '51A-12345',
            type: 'Sedan 5 chỗ',
            seats: 5,
            status: VEHICLE_STATUS.BUSY,
            currentLocation: 'Đang đi Sân bay Tân Sơn Nhất',
            currentLat: 10.7769,
            currentLng: 106.7009
        },
        {
            id: 'VH002',
            name: 'Ford Transit',
            plate: '51B-67890',
            type: 'Minibus 16 chỗ',
            seats: 16,
            status: VEHICLE_STATUS.AVAILABLE,
            currentLocation: 'Văn phòng chính - Q1, TP.HCM',
            currentLat: 10.7812,
            currentLng: 106.6988
        },
        {
            id: 'VH003',
            name: 'Toyota Fortuner',
            plate: '51C-11111',
            type: 'SUV 7 chỗ',
            seats: 7,
            status: VEHICLE_STATUS.AVAILABLE,
            currentLocation: 'Chi nhánh Q3, TP.HCM',
            currentLat: 10.7625,
            currentLng: 106.6828
        },
        {
            id: 'VH004',
            name: 'Honda CR-V',
            plate: '51D-22222',
            type: 'SUV 7 chỗ',
            seats: 7,
            status: VEHICLE_STATUS.AVAILABLE,
            currentLocation: 'Văn phòng chính - Q1, TP.HCM',
            currentLat: 10.7545,
            currentLng: 106.6985
        },
        {
            id: 'VH005',
            name: 'Mercedes E-Class',
            plate: '51E-33333',
            type: 'Sedan 5 chỗ',
            seats: 5,
            status: VEHICLE_STATUS.MAINTENANCE,
            currentLocation: 'Xưởng bảo trì',
            currentLat: 10.7821,
            currentLng: 106.6954
        },
        {
            id: 'VH006',
            name: 'Hyundai Solati',
            plate: '51F-44444',
            type: 'Minibus 16 chỗ',
            seats: 16,
            status: VEHICLE_STATUS.AVAILABLE,
            currentLocation: 'Văn phòng chính - Q1, TP.HCM',
            currentLat: 10.7769,
            currentLng: 106.7009
        }
    ];
};

// Generate sample drivers
const generateSampleDrivers = () => {
    return [
        {
            id: 'DR001',
            name: 'Nguyễn Văn An',
            phone: '0901234567',
            status: DRIVER_STATUS.BUSY,
            onDuty: true,
            completedTrips: 245,
            rating: 4.8
        },
        {
            id: 'DR002',
            name: 'Trần Minh Tuấn',
            phone: '0912345678',
            status: DRIVER_STATUS.AVAILABLE,
            onDuty: true,
            completedTrips: 189,
            rating: 4.7
        },
        {
            id: 'DR003',
            name: 'Lê Hoàng Nam',
            phone: '0923456789',
            status: DRIVER_STATUS.AVAILABLE,
            onDuty: true,
            completedTrips: 312,
            rating: 4.9
        },
        {
            id: 'DR004',
            name: 'Phạm Văn Hùng',
            phone: '0934567890',
            status: DRIVER_STATUS.AVAILABLE,
            onDuty: true,
            completedTrips: 156,
            rating: 4.6
        },
        {
            id: 'DR005',
            name: 'Võ Thanh Tùng',
            phone: '0945678901',
            status: DRIVER_STATUS.OFF_DUTY,
            onDuty: false,
            completedTrips: 278,
            rating: 4.8
        }
    ];
};

// Generate sample messages
const generateSampleMessages = () => {
    const today = new Date();

    return [
        {
            id: 'MSG001',
            from: 'dispatcher',
            to: 'DR001',
            content: 'Anh nhớ đến đúng giờ nhé!',
            timestamp: new Date(today.getTime() - 3600000).toISOString(),
            read: true
        },
        {
            id: 'MSG002',
            from: 'DR001',
            to: 'dispatcher',
            content: 'Dạ, em đã đến rồi ạ',
            timestamp: new Date(today.getTime() - 3000000).toISOString(),
            read: true
        }
    ];
};

// Initialize data
let bookings = generateSampleBookings();
let vehicles = generateSampleVehicles();
let drivers = generateSampleDrivers();
let messages = generateSampleMessages();

// Service functions
export const mockDispatchService = {
    // Bookings
    getAllBookings: () => Promise.resolve([...bookings]),

    getBookingById: (id) => Promise.resolve(bookings.find(b => b.id === id)),

    getBookingsByStatus: (status) =>
        Promise.resolve(bookings.filter(b => b.status === status)),

    getBookingsByDateRange: (startDate, endDate) =>
        Promise.resolve(bookings.filter(b =>
            b.departureDate >= startDate && b.departureDate <= endDate
        )),

    getPendingAndApprovedBookings: () =>
        Promise.resolve(bookings.filter(b =>
            b.status === BOOKING_STATUS.PENDING || b.status === BOOKING_STATUS.APPROVED
        )),

    updateBookingStatus: (id, status) => {
        const booking = bookings.find(b => b.id === id);
        if (booking) {
            booking.status = status;
            return Promise.resolve(booking);
        }
        return Promise.reject(new Error('Booking not found'));
    },

    createBooking: (bookingData) => {
        const newBooking = {
            ...bookingData,
            id: `BK${Date.now()}`, // Simple ID generation
            status: BOOKING_STATUS.PENDING,
            createdAt: new Date().toISOString(),
            userId: 'USER001', // Mock user
            userName: 'Nguyễn Văn A',
            departmentName: 'Phòng Kinh Doanh',
            driverId: null,
            vehicleId: null
        };
        bookings.unshift(newBooking); // Add to beginning of list
        return Promise.resolve(newBooking);
    },

    updateBooking: (bookingData) => {
        const index = bookings.findIndex(b => b.id === bookingData.id);
        if (index !== -1) {
            bookings[index] = {
                ...bookings[index],
                ...bookingData,
                // Ensure specific fields are updated if present
                teamLeader: bookingData.leader || bookingData.teamLeader,
                // Don't overwrite metadata unless necessary
            };
            return Promise.resolve(bookings[index]);
        }
        return Promise.reject(new Error('Booking not found'));
    },

    assignVehicleAndDriver: (bookingId, vehicleId, driverId) => {
        const booking = bookings.find(b => b.id === bookingId);
        const vehicle = vehicles.find(v => v.id === vehicleId);
        const driver = drivers.find(d => d.id === driverId);

        if (booking && vehicle && driver) {
            booking.vehicleId = vehicleId;
            booking.vehicleName = `${vehicle.name} - ${vehicle.plate}`;
            booking.driverId = driverId;
            booking.driverName = driver.name;
            booking.status = BOOKING_STATUS.DISPATCHED;
            booking.assignedAt = new Date().toISOString();
            booking.assignedBy = 'Điều phối viên';

            // Update vehicle and driver status
            vehicle.status = VEHICLE_STATUS.BUSY;
            driver.status = DRIVER_STATUS.BUSY;

            return Promise.resolve(booking);
        }
        return Promise.reject(new Error('Booking, vehicle, or driver not found'));
    },

    // Vehicles
    getAllVehicles: () => Promise.resolve([...vehicles]),

    getAvailableVehicles: () =>
        Promise.resolve(vehicles.filter(v => v.status === VEHICLE_STATUS.AVAILABLE)),

    getVehicleById: (id) => Promise.resolve(vehicles.find(v => v.id === id)),

    // Drivers
    getAllDrivers: () => Promise.resolve([...drivers]),

    getAvailableDrivers: () =>
        Promise.resolve(drivers.filter(d =>
            d.status === DRIVER_STATUS.AVAILABLE && d.onDuty
        )),

    getDriverById: (id) => Promise.resolve(drivers.find(d => d.id === id)),

    // Messages
    getAllMessages: () => Promise.resolve([...messages]),

    getMessagesByDriver: (driverId) =>
        Promise.resolve(messages.filter(m => m.from === driverId || m.to === driverId)),

    sendMessage: (from, to, content) => {
        const message = {
            id: `MSG${Date.now()}`,
            from,
            to,
            content,
            timestamp: new Date().toISOString(),
            read: false
        };
        messages.push(message);
        return Promise.resolve(message);
    },

    // Statistics
    getStatistics: () => {
        const today = new Date().toISOString().split('T')[0];

        return Promise.resolve({
            pendingCount: bookings.filter(b =>
                b.status === BOOKING_STATUS.APPROVED && !b.driverId
            ).length,
            inProgressCount: bookings.filter(b =>
                b.status === BOOKING_STATUS.IN_PROGRESS
            ).length,
            availableVehiclesCount: vehicles.filter(v =>
                v.status === VEHICLE_STATUS.AVAILABLE
            ).length,
            onDutyDriversCount: drivers.filter(d => d.onDuty).length,
            todayBookingsCount: bookings.filter(b => b.departureDate === today).length
        });
    },

    // KPI Data
    getKPIData: () => {
        const totalVehicles = vehicles.length;
        const busyVehicles = vehicles.filter(v => v.status === VEHICLE_STATUS.BUSY).length;
        const utilizationRate = totalVehicles > 0 ? (busyVehicles / totalVehicles * 100).toFixed(1) : 0;

        const completedTrips = bookings.filter(b => b.status === BOOKING_STATUS.COMPLETED).length;
        const totalDrivers = drivers.length;
        const avgTripsPerDriver = totalDrivers > 0 ? (completedTrips / totalDrivers).toFixed(1) : 0;

        const avgRating = drivers.reduce((sum, d) => sum + d.rating, 0) / drivers.length;

        return Promise.resolve({
            vehicleUtilizationRate: utilizationRate,
            tripsPerDay: avgTripsPerDriver,
            averageRating: avgRating.toFixed(1),
            totalBookings: bookings.length,
            completedBookings: completedTrips
        });
    }
};

export default mockDispatchService;
