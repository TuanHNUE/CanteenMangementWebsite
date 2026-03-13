import axiosClient from './axiosClient';

const DEFAULT_SHIFT_ID = 1;

const transformToBackendFormat = (requestsArray) => {
    if (!Array.isArray(requestsArray) || requestsArray.length === 0) {
        throw new Error('Invalid request format');
    }

    const firstRequest = requestsArray[0];
    const isGuest = firstRequest.type === 'guest';

    const items = (firstRequest.items || []).map(item => ({
        dishId: parseInt(item.dish_id) || item.dishId || 0,
        quantity: parseInt(item.quantity) || 1,
        unitPrice: parseFloat(item.unit_price) || parseFloat(item.unitPrice) || 0
    })).filter(item => item.dishId > 0);

    const payload = {
        dates: requestsArray.map(r => r.booking_date),
        shiftId: DEFAULT_SHIFT_ID,
        isGuestBooking: isGuest
    };

    if (isGuest) {
        payload.guest = {
            name: firstRequest.guestName || 'Khách',
            type: 'visitor'
        };
        if (firstRequest.guestOrg) {
            payload.guest.org = firstRequest.guestOrg;
        }
    }

    if (items.length > 0) {
        payload.items = items;
    }

    if (firstRequest.note) {
        payload.note = firstRequest.note;
    }

    if (isGuest && firstRequest.quantity) {
        const qty = parseInt(firstRequest.quantity, 10);
        payload.totalQuantity = (!isNaN(qty) && qty > 0) ? qty : 1;
    } else if (!isGuest && firstRequest.quantity) {
        payload.totalQuantity = parseInt(firstRequest.quantity) || 1;
    }

    console.log('Transformed payload:', JSON.stringify(payload, null, 2));
    return payload;
};

const transformFromBackend = (backendData) => {
    return {
        id: backendData.id,
        booking_code: backendData.bookingCode,
        booking_date: backendData.bookingDate,
        shift_id: backendData.shiftId,
        status: backendData.status,
        is_guest_booking: backendData.isGuestBooking,
        guest_name: backendData.guest?.name || null,
        guest_org: backendData.guest?.org || null,
        guest_type: backendData.guest?.type || null,
        quantity: backendData.totalQuantity || 1,
        amount: backendData.amount,
        created_at: backendData.createdAt,
        note: backendData.note || '',
        items: backendData.items?.map(item => ({
            id: item.id,
            dish_id: item.dishId,
            dish_name: item.dishName,
            quantity: item.quantity,
            unit_price: item.unitPrice
        })) || []
    };
};

export const registrationService = {
    getAll: async () => {
        try {
            const data = await axiosClient.get('/bookings/history', {
                params: { page: 1, limit: 100 }
            });

            const bookings = data.data || [];
            return bookings.map(transformFromBackend);
        } catch (error) {
            console.error('getAll error:', error);
            throw new Error(error.response?.data?.message || 'Không thể tải danh sách đăng ký');
        }
    },

    getHistory: async (params) => {
        try {
            const response = await axiosClient.get('/bookings/history', {
                params: {
                    page: 1,
                    limit: 10,
                    ...params
                }
            });

            return {
                ...response,
                data: (response.data || []).map(transformFromBackend)
            };
        } catch (error) {
            console.error('getHistory error:', error);
            throw new Error(error.response?.data?.message || 'Không thể tải lịch sử đăng ký');
        }
    },

    getDishes: async () => {
        try {
            const data = await axiosClient.get('/dishes');
            const dishes = data.data || [];

            return dishes.map(dish => ({
                id: dish.id,
                name: dish.name,
                price: dish.price,
                type: dish.type,
                category: dish.category,
                is_active: dish.isActive ?? dish.is_active,
                image_url: dish.image || dish.image_url
            }));
        } catch (error) {
            console.error('getDishes error:', error);
            throw new Error(error.response?.data?.message || 'Không thể tải danh sách món ăn');
        }
    },

    getStats: async () => {
        try {
            const data = await axiosClient.get('/bookings/history', {
                params: { page: 1, limit: 1000 }
            });

            const bookings = (data.data || []).filter(b =>
                b.status !== 'CANCELLED' && b.status !== 'REJECTED'
            );

            const now = new Date();
            const vnOffset = 7 * 60; // VN là UTC+7
            const vnTime = new Date(now.getTime() + vnOffset * 60 * 1000);
            const todayStr = vnTime.toISOString().split('T')[0];

            const todayCount = bookings.filter(b => {
                const bookingDate = b.bookingDate || b.booking_date;
                return bookingDate === todayStr;
            }).length;

            const upcoming = bookings.filter(b => {
                const bookingDate = b.bookingDate || b.booking_date;
                return bookingDate > todayStr;
            }).length;

            const total = bookings.length;
            const totalQuantity = bookings.reduce((sum, b) => sum + (b.totalQuantity || 1), 0);

            return { total, today: todayCount, upcoming, totalQuantity };
        } catch (error) {
            console.error('getStats error:', error);
            return { total: 0, today: 0, upcoming: 0, totalQuantity: 0 };
        }
    },

    create: async (requestsArray) => {
        try {
            console.log('=== CREATE DEBUG ===');
            console.log('1. Input:', requestsArray);

            const firstItems = JSON.stringify((requestsArray[0]?.items || []).map(i => i.dish_id).sort());
            const canUseBulk = requestsArray.every(req => {
                const reqItems = JSON.stringify((req.items || []).map(i => i.dish_id).sort());
                return reqItems === firstItems;
            });

            let createdBookings = [];

            if (canUseBulk && requestsArray.length > 1) {
                console.log('Using bulk API (same menu for all dates)');
                const backendPayload = transformToBackendFormat(requestsArray);
                console.log('2. Sending to backend:', backendPayload);

                const data = await axiosClient.post('/bookings/bulk', backendPayload);
                console.log('3. Backend response:', data);
                createdBookings = data.data || [];
            } else {
                console.log('Using individual requests (different menus per date)');

                const results = [];
                for (const request of requestsArray) {
                    const backendPayload = transformToBackendFormat([request]);
                    console.log('2. Sending request for', request.booking_date, ':', backendPayload);

                    const data = await axiosClient.post('/bookings/bulk', backendPayload);
                    console.log('3. Response for', request.booking_date, ':', data);

                    const bookings = data.data || [];
                    results.push(...bookings);
                }
                createdBookings = results;
            }

            const result = createdBookings.map(transformFromBackend);
            console.log('4. Final result:', result);

            return result;
        } catch (error) {
            console.error('=== CREATE ERROR ===');
            console.error('Full error:', error);
            console.error('Response:', error.response);
            console.error('Response data:', error.response?.data);

            const errorData = error.response?.data;

            if (errorData?.code === 'CONFLICT') {
                throw new Error('Đã có đăng ký cho ngày này rồi');
            } else if (errorData?.code === 'DEADLINE_PASSED') {
                const invalidDates = errorData?.invalidDates || [];
                if (invalidDates.length > 0) {
                    const dateList = invalidDates.map(d => d.date).join(', ');
                    throw new Error(`Bạn đã quá hạn đăng ký cho các ngày: ${dateList}`);
                }
                throw new Error('Bạn đã quá hạn đăng ký');
            } else if (errorData?.code === 'FORBIDDEN') {
                throw new Error(errorData.message || 'Bạn không có quyền thực hiện thao tác này');
            } else if (errorData?.code === 'VALIDATION_ERROR') {
                const msg = errorData.errors?.[0]?.message || 'Dữ liệu không hợp lệ';
                throw new Error(msg);
            }

            throw new Error(errorData?.message || 'Đã quá hạn để đăng ký');
        }
    },

    update: async (id, requestsArray) => {
        try {
            if (!Array.isArray(requestsArray) || requestsArray.length === 0) {
                throw new Error('Invalid update data');
            }

            const request = requestsArray[0];
            const isGuest = request.type === 'guest';

            const updatePayload = {
                shiftId: DEFAULT_SHIFT_ID,
                items: request.items?.map(item => ({
                    dishId: parseInt(item.dish_id) || item.dishId,
                    quantity: parseInt(item.quantity) || 1,
                    unitPrice: parseFloat(item.unit_price) || 0
                })) || []
            };

            if (isGuest) {
                updatePayload.guest = {
                    name: request.guestName || 'Khách',
                    type: 'visitor'
                };
                if (request.guestOrg) {
                    updatePayload.guest.org = request.guestOrg;
                }
            }

            if (request.note !== undefined) {
                updatePayload.note = request.note;
            }

            if (isGuest && request.quantity) {
                const qty = parseInt(request.quantity, 10);
                updatePayload.totalQuantity = (!isNaN(qty) && qty > 0) ? qty : 1;
            }

            const data = await axiosClient.patch(`/bookings/${id}`, updatePayload);

            return transformFromBackend(data);
        } catch (error) {
            console.error('update error:', error);
            const errorData = error.response?.data;

            if (errorData?.code === 'NOT_FOUND') {
                throw new Error('Không tìm thấy đăng ký');
            } else if (errorData?.code === 'DEADLINE_PASSED') {
                throw new Error('Bạn đã quá hạn chỉnh sửa đăng ký này');
            } else if (errorData?.code === 'FORBIDDEN') {
                throw new Error('Bạn không có quyền sửa đăng ký này');
            }

            throw new Error(errorData?.message || 'Đã quá hạn để cập nhật đăng ký');
        }
    },

    cancel: async (id) => {
        try {
            const data = await axiosClient.patch(`/bookings/${id}/cancel`);

            return {
                success: true,
                id: data.id || id
            };
        } catch (error) {
            console.error('cancel error:', error);
            const errorData = error.response?.data;

            if (errorData?.code === 'NOT_FOUND') {
                throw new Error('Không tìm thấy đăng ký');
            } else if (errorData?.code === 'DEADLINE_PASSED') {
                throw new Error('Bạn đã quá hạn hủy đăng ký này');
            } else if (errorData?.code === 'FORBIDDEN') {
                throw new Error('Bạn không có quyền hủy đăng ký này');
            }

            throw new Error(errorData?.message || 'Không thể hủy đăng ký');
        }
    }
};
