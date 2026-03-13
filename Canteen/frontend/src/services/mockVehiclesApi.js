const delay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms));

let bookings = [
    {
        id: 'BK001',
        booking_id: 'VH-2024-001',
        booking_user_id: 'USER001',
        booking_user_name: 'Nguyễn Văn A',
        booking_user_rank: 'Trưởng phòng',
        booking_departure_date: '2024-02-01',
        booking_departure_time: '09:00',
        booking_return_date: '2024-02-01',
        booking_return_time: '17:00',
        booking_from_location: 'Văn phòng chính - 123 Lê Lợi, Q1, TP.HCM',
        booking_to_location: 'Sân bay Tân Sơn Nhất',
        booking_stops: '',
        booking_purpose: 'Đưa đón khách hàng VIP',
        booking_num_passengers: 3,
        booking_team_leader: 'Nguyễn Văn A',
        booking_notes: 'Cần xe sang',
        booking_prefer_internal: true,
        booking_status: 'dispatched',
        booking_driver_id: 'DRV001',
        booking_driver_name: 'Trần Văn Lái',
        booking_vehicle_id: 'VH001',
        booking_vehicle_name: 'Toyota Camry - 51A-12345',
        booking_assigned_at: '2024-01-30T10:00:00',
        booking_assigned_by: 'dispatcher',
        created_at: '2024-01-30T08:00:00'
    },
    {
        id: 'BK002',
        booking_id: 'VH-2024-002',
        booking_user_id: 'USER002',
        booking_user_name: 'Lê Thị B',
        booking_user_rank: 'Nhân viên',
        booking_departure_date: '2024-02-02',
        booking_departure_time: '14:00',
        booking_return_date: '2024-02-03',
        booking_return_time: '18:00',
        booking_from_location: 'Văn phòng chính - 123 Lê Lợi, Q1, TP.HCM',
        booking_to_location: 'Nhà máy Bình Dương',
        booking_stops: 'Trạm xăng; Nhà hàng nghỉ trưa',
        booking_purpose: 'Công tác kiểm tra sản xuất',
        booking_num_passengers: 5,
        booking_team_leader: 'Lê Thị B',
        booking_notes: '',
        booking_prefer_internal: true,
        booking_status: 'pending',
        created_at: '2024-01-30T09:00:00'
    }
];

let vehicles = [
    {
        id: 'VH001',
        vehicle_id: 'VH001',
        vehicle_name: 'Toyota Camry',
        vehicle_plate: '51A-12345',
        vehicle_type: 'Sedan 5 chỗ',
        vehicle_capacity: 5,
        vehicle_status: 'busy',
        vehicle_year: 2022,
        vehicle_color: 'Đen',
        vehicle_fuel_type: 'Xăng',
        last_maintenance: '2024-01-15',
        next_maintenance: '2024-04-15'
    },
    {
        id: 'VH002',
        vehicle_id: 'VH002',
        vehicle_name: 'Honda CR-V',
        vehicle_plate: '51B-67890',
        vehicle_type: 'SUV 7 chỗ',
        vehicle_capacity: 7,
        vehicle_status: 'available',
        vehicle_year: 2023,
        vehicle_color: 'Trắng',
        vehicle_fuel_type: 'Dầu',
        last_maintenance: '2024-01-20',
        next_maintenance: '2024-04-20'
    },
    {
        id: 'VH003',
        vehicle_id: 'VH003',
        vehicle_name: 'Ford Transit',
        vehicle_plate: '51C-11111',
        vehicle_type: 'Minivan 9 chỗ',
        vehicle_capacity: 9,
        vehicle_status: 'available',
        vehicle_year: 2021,
        vehicle_color: 'Bạc',
        vehicle_fuel_type: 'Dầu',
        last_maintenance: '2024-01-10',
        next_maintenance: '2024-04-10'
    },
    {
        id: 'VH004',
        vehicle_id: 'VH004',
        vehicle_name: 'Mercedes E-Class',
        vehicle_plate: '51D-22222',
        vehicle_type: 'Sedan 5 chỗ',
        vehicle_capacity: 5,
        vehicle_status: 'maintenance',
        vehicle_year: 2023,
        vehicle_color: 'Đen',
        vehicle_fuel_type: 'Xăng',
        last_maintenance: '2024-01-25',
        next_maintenance: '2024-04-25'
    }
];

let drivers = [
    {
        id: 'DRV001',
        driver_id: 'DRV001',
        driver_name: 'Trần Văn Lái',
        driver_phone: '0901234567',
        driver_license: 'B2',
        driver_status: 'busy',
        driver_experience_years: 10,
        driver_rating: 4.8,
        joined_date: '2020-01-15'
    },
    {
        id: 'DRV002',
        driver_id: 'DRV002',
        driver_name: 'Phạm Thị Thảo',
        driver_phone: '0902345678',
        driver_license: 'B2',
        driver_status: 'available',
        driver_experience_years: 5,
        driver_rating: 4.9,
        joined_date: '2022-03-20'
    },
    {
        id: 'DRV003',
        driver_id: 'DRV003',
        driver_name: 'Hoàng Văn Tài',
        driver_phone: '0903456789',
        driver_license: 'C',
        driver_status: 'available',
        driver_experience_years: 8,
        driver_rating: 4.7,
        joined_date: '2021-06-10'
    }
];

let messages = [
    {
        id: 'MSG001',
        driver_id: 'DRV001',
        driver_name: 'Trần Văn Lái',
        message: 'Đã đến điểm đón',
        timestamp: '2024-01-30T08:45:00',
        type: 'status'
    },
    {
        id: 'MSG002',
        driver_id: 'DRV002',
        driver_name: 'Phạm Thị Thảo',
        message: 'Xe đang bảo dưỡng',
        timestamp: '2024-01-30T09:15:00',
        type: 'maintenance'
    }
];

export const calculatePriority = (rank) => {
    const priorities = {
        'Giám đốc': 1,
        'Phó giám đốc': 2,
        'Trưởng phòng': 3,
        'Phó phòng': 4,
        'Nhân viên': 5
    };
    return priorities[rank] || 5;
};


export const getAvailableVehicles = (numPassengers, departureDate, departureTime, returnDate, returnTime) => {
    return vehicles.filter(v => {

        if (v.vehicle_capacity < numPassengers) return false;


        if (v.vehicle_status === 'maintenance' || v.vehicle_status === 'unavailable') return false;


        const hasConflict = bookings.some(b => {
            if (b.booking_status === 'cancelled') return false;
            if (b.booking_vehicle_id !== v.vehicle_id) return false;

            const bookingStart = new Date(`${b.booking_departure_date} ${b.booking_departure_time}`);
            const bookingEnd = new Date(`${b.booking_return_date || b.booking_departure_date} ${b.booking_return_time || b.booking_departure_time}`);
            const requestStart = new Date(`${departureDate} ${departureTime}`);
            const requestEnd = new Date(`${returnDate} ${returnTime}`);


            return (requestStart < bookingEnd && requestEnd > bookingStart);
        });

        return !hasConflict;
    });
};


export const getAvailableDrivers = (departureDate, departureTime, returnDate, returnTime) => {
    return drivers.filter(d => {

        if (d.driver_status === 'unavailable' || d.driver_status === 'on-leave') return false;


        const hasConflict = bookings.some(b => {
            if (b.booking_status === 'cancelled') return false;
            if (b.booking_driver_id !== d.driver_id) return false;

            const bookingStart = new Date(`${b.booking_departure_date} ${b.booking_departure_time}`);
            const bookingEnd = new Date(`${b.booking_return_date || b.booking_departure_date} ${b.booking_return_time || b.booking_departure_time}`);
            const requestStart = new Date(`${departureDate} ${departureTime}`);
            const requestEnd = new Date(`${returnDate} ${returnTime}`);


            return (requestStart < bookingEnd && requestEnd > bookingStart);
        });

        return !hasConflict;
    });
};


export const mockVehiclesApi = {

    async getBookings() {
        await delay(500);
        return { success: true, data: bookings };
    },


    async getVehicles() {
        await delay(400);
        return { success: true, data: vehicles };
    },


    async getDrivers() {
        await delay(400);
        return { success: true, data: drivers };
    },


    async getMessages() {
        await delay(300);
        return { success: true, data: messages };
    },


    async createBooking(bookingData) {
        await delay(600);

        const newBooking = {
            id: `BK${String(bookings.length + 1).padStart(3, '0')}`,
            booking_id: `VH-2024-${String(bookings.length + 1).padStart(3, '0')}`,
            ...bookingData,
            booking_status: 'pending',
            created_at: new Date().toISOString()
        };

        bookings.push(newBooking);
        return { success: true, data: newBooking };
    },


    async updateBooking(id, updates) {
        await delay(500);

        const index = bookings.findIndex(b => b.id === id);
        if (index === -1) {
            return { success: false, error: 'Không tìm thấy yêu cầu' };
        }

        bookings[index] = { ...bookings[index], ...updates };
        return { success: true, data: bookings[index] };
    },


    async updateVehicle(id, updates) {
        await delay(400);

        const index = vehicles.findIndex(v => v.id === id);
        if (index === -1) {
            return { success: false, error: 'Không tìm thấy xe' };
        }

        vehicles[index] = { ...vehicles[index], ...updates };
        return { success: true, data: vehicles[index] };
    },


    async updateDriver(id, updates) {
        await delay(400);

        const index = drivers.findIndex(d => d.id === id);
        if (index === -1) {
            return { success: false, error: 'Không tìm thấy tài xế' };
        }

        drivers[index] = { ...drivers[index], ...updates };
        return { success: true, data: drivers[index] };
    },


    async sendMessage(messageData) {
        await delay(300);

        const newMessage = {
            id: `MSG${String(messages.length + 1).padStart(3, '0')}`,
            ...messageData,
            timestamp: new Date().toISOString()
        };

        messages.push(newMessage);
        return { success: true, data: newMessage };
    }
};
