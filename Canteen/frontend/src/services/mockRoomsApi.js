
import { FACILITIES } from '../components/BookingRooms/constants';

const delay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms));

export const FACILITY_LABELS = FACILITIES.reduce((acc, f) => {
    acc[f.id] = f.name;
    return acc;
}, {});

export const TIME_SLOTS = (() => {
    const slots = [];
    for (let hour = 7; hour <= 20; hour++) {
        for (let minute of [0, 30]) {
            if (hour === 20 && minute === 30) break;
            const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
            slots.push(timeString);
        }
    }
    return slots;
})();

export const isTimeSlotAvailable = (roomId, date, startTime, endTime, bookings, excludeBookingId = null) => {
    return !bookings.some(b => {
        if (b.id === excludeBookingId) return false; 
        if (b.booking_room_id !== roomId) return false;
        if (b.booking_date !== date) return false;
        if (b.booking_status === 'rejected' || b.booking_status === 'cancelled') return false;

        const bookingStart = b.booking_start_time;
        const bookingEnd = b.booking_end_time;

        return (startTime < bookingEnd) && (endTime > bookingStart);
    });
};

let rooms = [
    {
        id: 'ROOM001',
        room_id: 'ROOM001',
        room_name: 'Phòng họp A',
        room_capacity: 10,
        room_location: 'Tầng 3',
        room_facilities: ['projector', 'whiteboard', 'tv', 'wifi', 'ac'],
        room_description: 'Phòng họp nhỏ, phù hợp cho cuộc họp nhóm',
        room_image: '/assets/room-a.jpg'
    },
    {
        id: 'ROOM002',
        room_id: 'ROOM002',
        room_name: 'Phòng họp B',
        room_capacity: 20,
        room_location: 'Tầng 3',
        room_facilities: ['projector', 'whiteboard', 'phone', 'wifi', 'ac', 'microphone'],
        room_description: 'Phòng họp trung bình, có điện thoại hội nghị',
        room_image: '/assets/room-b.jpg'
    },
    {
        id: 'ROOM003',
        room_id: 'ROOM003',
        room_name: 'Phòng họp C',
        room_capacity: 50,
        room_location: 'Tầng 4',
        room_facilities: ['projector', 'whiteboard', 'tv', 'phone', 'wifi', 'ac', 'microphone', 'speaker'],
        room_description: 'Hội trường lớn, phù hợp cho sự kiện và hội nghị',
        room_image: '/assets/room-c.jpg'
    },
    {
        id: 'ROOM004',
        room_id: 'ROOM004',
        room_name: 'Phòng họp D',
        room_capacity: 8,
        room_location: 'Tầng 2',
        room_facilities: ['whiteboard', 'tv', 'wifi', 'ac'],
        room_description: 'Phòng họp nhỏ gọn, thích hợp cho họp 1-1',
        room_image: '/assets/room-d.jpg'
    },
    {
        id: 'ROOM005',
        room_id: 'ROOM005',
        room_name: 'Phòng họp E',
        room_capacity: 15,
        room_location: 'Tầng 5',
        room_facilities: ['projector', 'whiteboard', 'wifi', 'ac'],
        room_description: 'Phòng họp có view đẹp, phù hợp họp khách hàng',
        room_image: '/assets/room-e.jpg'
    }
];

let bookings = [
    {
        id: 'BK001',
        booking_id: 'BK-2024-001',
        booking_room_id: 'ROOM001',
        booking_room_name: 'Phòng họp A',
        booking_user_id: 'USER001',
        booking_user_name: 'Nguyễn Văn A',
        booking_date: '2024-02-01',
        booking_start_time: '09:00',
        booking_end_time: '10:30',
        booking_purpose: 'Họp nhóm dự án X',
        booking_participants: 8,
        booking_status: 'approved',
        booking_notes: 'Cần máy chiếu',
        created_at: '2024-01-30T10:00:00'
    },
    {
        id: 'BK002',
        booking_id: 'BK-2024-002',
        booking_room_id: 'ROOM002',
        booking_room_name: 'Phòng họp B',
        booking_user_id: 'USER002',
        booking_user_name: 'Trần Thị B',
        booking_date: '2024-02-01',
        booking_start_time: '14:00',
        booking_end_time: '16:00',
        booking_purpose: 'Họp khách hàng',
        booking_participants: 15,
        booking_status: 'pending',
        booking_notes: '',
        created_at: '2024-01-30T11:00:00'
    }
];


export const mockApi = {
    async getRooms() {
        await delay(400);
        return { success: true, data: rooms };
    },

    async getBookings() {
        await delay(400);
        return { success: true, data: bookings };
    },

    async getRoom(roomId) {
        await delay(300);
        const room = rooms.find(r => r.id === roomId || r.room_id === roomId);
        if (room) {
            return { success: true, data: room };
        }
        return { success: false, error: 'Không tìm thấy phòng' };
    },

    async getRoomBookings(roomId, date = null) {
        await delay(300);
        let filtered = bookings.filter(b => b.booking_room_id === roomId);
        if (date) {
            filtered = filtered.filter(b => b.booking_date === date);
        }
        return { success: true, data: filtered };
    },

    async createBooking(bookingData) {
        await delay(600);

        const isAvailable = isTimeSlotAvailable(
            bookingData.booking_room_id,
            bookingData.booking_date,
            bookingData.booking_start_time,
            bookingData.booking_end_time,
            bookings
        );

        if (!isAvailable) {
            return {
                success: false,
                error: 'Phòng đã được đặt trong khung giờ này'
            };
        }

        const newBooking = {
            id: `BK${String(bookings.length + 1).padStart(3, '0')}`,
            booking_id: `BK-2024-${String(bookings.length + 1).padStart(3, '0')}`,
            ...bookingData,
            booking_status: 'pending',
            created_at: new Date().toISOString()
        };

        bookings.push(newBooking);
        return { success: true, data: newBooking };
    },

    async updateBooking(bookingId, updates) {
        await delay(500);

        const index = bookings.findIndex(b => b.id === bookingId);
        if (index === -1) {
            return { success: false, error: 'Không tìm thấy booking' };
        }

        if (updates.booking_start_time || updates.booking_end_time) {
            const booking = bookings[index];
            const isAvailable = isTimeSlotAvailable(
                booking.booking_room_id,
                updates.booking_date || booking.booking_date,
                updates.booking_start_time || booking.booking_start_time,
                updates.booking_end_time || booking.booking_end_time,
                bookings,
                bookingId
            );

            if (!isAvailable) {
                return {
                    success: false,
                    error: 'Phòng đã được đặt trong khung giờ này'
                };
            }
        }

        bookings[index] = { ...bookings[index], ...updates };
        return { success: true, data: bookings[index] };
    },

    async deleteBooking(bookingId) {
        await delay(400);

        const index = bookings.findIndex(b => b.id === bookingId);
        if (index === -1) {
            return { success: false, error: 'Không tìm thấy booking' };
        }

        bookings.splice(index, 1);
        return { success: true };
    },

    async approveBooking(bookingId) {
        await delay(400);
        return this.updateBooking(bookingId, { booking_status: 'approved' });
    },

    async rejectBooking(bookingId, reason = '') {
        await delay(400);
        return this.updateBooking(bookingId, {
            booking_status: 'rejected',
            booking_rejection_reason: reason
        });
    }
};
