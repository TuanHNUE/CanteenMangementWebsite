// mockRegistrationService.js

// ==========================================
// 1. MOCK DATA (DATA CỨNG)
// ==========================================

const CURRENT_USER_ID = "5db44530-2eba-48f3-8b23-037346aafa80"; // User: Lý Thị Lan

// Helper utilities
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));
const generateId = () => 'mock-id-' + Math.random().toString(36).substr(2, 9);

// Helper tạo mã đăng ký: REG-000001
const formatCode = (number) => `REG-${String(number).padStart(6, '0')}`;

// --- 1. DANH SÁCH MÓN ĂN (DISHES) ---
// TODO: Thêm món ăn theo format:
// { id: number, name: string, price: number, category: string, is_active: boolean, type: 'NORMAL' | 'SPECIAL' }
const MOCK_DISHES = [];

// --- 2. LỊCH MENU (MENU SCHEDULE) ---
// TODO: Thêm menu theo format:
// 'YYYY-MM-DD': [dishId1, dishId2, dishId3]
const MOCK_MENU_SCHEDULE = {};

// --- 3. DỮ LIỆU ĐĂNG KÝ (BOOKINGS) ---

let autoIncrementId = 0; // Biến đếm để sinh mã code giả lập

// Helper tạo booking nhanh
// qty = số suất (booking.quantity)
const createMockBooking = (date, dishId, qty, isGuest, status, guestInfo = {}) => {
    autoIncrementId++; // Tăng số thứ tự
    const dish = MOCK_DISHES.find(d => d.id === dishId);

    if (!dish) {
        console.warn(`Dish with id ${dishId} not found`);
        return null;
    }

    // Tính tổng tiền: giá món × 1 món × số suất
    const itemQuantity = 1; // Mỗi suất có 1 món
    const totalAmount = dish.price * itemQuantity * qty;

    return {
        id: generateId(),
        code: formatCode(autoIncrementId), // Thêm trường Code
        user_id: CURRENT_USER_ID,
        booking_date: new Date(date).toISOString(),
        is_guest_booking: isGuest,
        guest_name: guestInfo.name || null,
        guest_org: guestInfo.org || null,
        quantity: qty, // Số suất (số lượng người ăn)
        status: status,
        amount: totalAmount,
        created_at: new Date().toISOString(),
        note: guestInfo.note || '',
        items: [
            {
                id: generateId(),
                dish_id: dish.id,
                dish_name: dish.name,
                quantity: itemQuantity, // Số lượng món trong 1 suất
                unit_price: dish.price
            }
        ]
    };
};

// TODO: Thêm booking mẫu bằng cách gọi createMockBooking() hoặc tạo object trực tiếp
let MOCK_BOOKINGS = [];


// ==========================================
// 2. SERVICE IMPLEMENTATION
// ==========================================

export const mockRegistrationService = {
    // 1. Lấy lịch sử đăng ký
    getAll: async () => {
        await delay(500);
        // Không hiển thị booking đã hủy
        const activeBookings = MOCK_BOOKINGS.filter(b => b.status !== 'CANCELLED');
        return [...activeBookings].sort((a, b) => new Date(b.booking_date) - new Date(a.booking_date));
    },

    // 2. Lấy danh sách món ăn
    getDishes: async () => {
        await delay(300);
        return MOCK_DISHES.filter(d => d.is_active);
    },

    // 3. Lấy Menu theo ngày
    getMenuByDate: async (dateStr) => {
        await delay(300);
        let dishIds = MOCK_MENU_SCHEDULE[dateStr];
        if (!dishIds) {
            const shuffled = [...MOCK_DISHES].sort(() => 0.5 - Math.random());
            return shuffled.slice(0, 3);
        }
        const menuDishes = dishIds.map(id => MOCK_DISHES.find(d => d.id === id)).filter(Boolean);
        return menuDishes;
    },

    // 4. Lấy thống kê
    getStats: async () => {
        await delay(300);

        // Sử dụng ngày hiện tại (local timezone)
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const activeBookings = MOCK_BOOKINGS.filter(b => b.status !== 'CANCELLED' && b.status !== 'REJECTED');

        const total = activeBookings.length;

        // Hàm helper để lấy ngày local từ ISO string (xử lý timezone)
        const getLocalDateStr = (isoString) => {
            const date = new Date(isoString);
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        };

        // Ngày hôm nay ở local timezone (format: YYYY-MM-DD)
        const todayStr = getLocalDateStr(today.toISOString());

        // Đếm bookings hôm nay (so sánh theo local date)
        const todayCount = activeBookings.filter(b => {
            const bookingDateStr = getLocalDateStr(b.booking_date);
            return bookingDateStr === todayStr;
        }).length;

        // Đếm bookings sắp tới (sau hôm nay)
        const upcoming = activeBookings.filter(b => {
            const bookingDate = new Date(b.booking_date);
            bookingDate.setHours(0, 0, 0, 0);
            return bookingDate > today;
        }).length;

        // Tổng số suất = tổng booking.quantity (không phải item.quantity)
        const totalQuantity = activeBookings.reduce((sum, b) => sum + (b.quantity || 1), 0);

        return { total, upcoming, today: todayCount, totalQuantity };
    },

    // 5. Tạo đăng ký mới
    create: async (requestsArray) => {
        await delay(600);

        // requestsArray là mảng các object, mỗi object có: booking_date, type, quantity, guestName, guestOrg, items, note
        if (!Array.isArray(requestsArray)) {
            throw new Error('Invalid data format. Expected array of requests.');
        }

        const createdBookings = [];

        // Logic sinh mã CODE tiếp theo: Tìm mã lớn nhất hiện tại + 1
        let currentMaxCode = MOCK_BOOKINGS.reduce((max, b) => {
            const num = parseInt(b.code.split('-')[1]);
            return num > max ? num : max;
        }, 0);

        for (const request of requestsArray) {
            const { booking_date, type, quantity, guestName, guestOrg, items, note } = request;
            const isGuest = type === 'guest';
            const dateStr = booking_date;

            // Kiểm tra trùng lặp cho suất thường
            if (!isGuest) {
                const exists = MOCK_BOOKINGS.find(b =>
                    b.booking_date.startsWith(dateStr) &&
                    b.user_id === CURRENT_USER_ID &&
                    !b.is_guest_booking &&
                    b.status !== 'CANCELLED'
                );
                if (exists) {
                    console.warn(`Booking already exists for date ${dateStr}`);
                    continue;
                }
            }

            // Tính tổng tiền
            let totalAmount = 0;
            const bookingItems = items.map(i => {
                const itemTotal = i.unit_price * i.quantity;
                totalAmount += itemTotal;
                return {
                    id: generateId(),
                    dish_id: i.dish_id,
                    dish_name: i.dish_name,
                    quantity: i.quantity,
                    unit_price: i.unit_price
                };
            });

            // Nhân tổng tiền món ăn với số suất
            totalAmount = totalAmount * quantity;

            currentMaxCode++; // Tăng mã code lên 1

            const newBooking = {
                id: generateId(),
                code: formatCode(currentMaxCode),
                user_id: CURRENT_USER_ID,
                booking_date: new Date(dateStr).toISOString(),
                is_guest_booking: isGuest,
                guest_name: guestName || null,
                guest_org: guestOrg || null,
                quantity: quantity,
                status: 'CONFIRMED',
                amount: totalAmount,
                created_at: new Date().toISOString(),
                note: note || '',
                items: bookingItems
            };

            MOCK_BOOKINGS.push(newBooking);
            createdBookings.push(newBooking);
        }

        return createdBookings;
    },

    // 6. Cập nhật đăng ký
    update: async (id, requestsArray) => {
        await delay(500);
        const index = MOCK_BOOKINGS.findIndex(b => b.id === id);
        if (index === -1) throw new Error("Booking not found");

        // requestsArray là mảng, lấy phần tử đầu tiên vì khi edit chỉ có 1 ngày
        if (!Array.isArray(requestsArray) || requestsArray.length === 0) {
            throw new Error('Invalid update data format');
        }

        const data = requestsArray[0]; // Lấy request đầu tiên
        const { type, quantity, guestName, guestOrg, items, note } = data;
        const isGuest = type === 'guest';

        let totalAmount = 0;
        const bookingItems = items.map(i => {
            const itemTotal = i.unit_price * i.quantity;
            totalAmount += itemTotal;
            return {
                id: generateId(),
                dish_id: i.dish_id,
                dish_name: i.dish_name,
                quantity: i.quantity,
                unit_price: i.unit_price
            };
        });

        // Nhân tổng tiền món ăn với số suất
        totalAmount = totalAmount * quantity;

        MOCK_BOOKINGS[index] = {
            ...MOCK_BOOKINGS[index],
            is_guest_booking: isGuest,
            guest_name: guestName || null,
            guest_org: guestOrg || null,
            quantity: quantity, // Cập nhật số suất
            amount: totalAmount,
            note: note,
            items: bookingItems
        };

        return MOCK_BOOKINGS[index];
    },

    // 7. Hủy đăng ký
    cancel: async (id) => {
        await delay(400);
        const index = MOCK_BOOKINGS.findIndex(b => b.id === id);
        if (index === -1) throw new Error("Booking not found");

        const booking = MOCK_BOOKINGS[index];

        // Sử dụng ngày thực tế
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (new Date(booking.booking_date) < today) {
            throw new Error("Không thể hủy suất ăn trong quá khứ");
        }

        MOCK_BOOKINGS[index].status = 'CANCELLED';
        return { success: true, id };
    },

    resetData: async () => {
        return true;
    }
};