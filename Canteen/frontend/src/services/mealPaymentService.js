// Meal Payment Service
// Handles API calls for meal payment features
// Uses BE-first approach with automatic fallback to mock data

import axiosClient from './axiosClient.js';

const API_BASE_URL = '/payments';

/**
 * Validate if backend response is valid
 * @param {Object} response - API response
 * @param {boolean} requireData - Whether to require non-empty data
 * @returns {boolean} True if response is valid
 */
const validateBeResponse = (response, requireData = true) => {
    if (!response) return false;
    if (response.success === false) return false;

    if (requireData) {
        if (response.data !== undefined && response.data !== null) {
            if (Array.isArray(response.data)) {
                return response.data.length > 0;
            }
            return true;
        }
        return false;
    }

    return true;
};

/**
 * Adapter to map BE bookings to UI meal structure
 * @param {Array} bookings - Backend bookings array
 * @returns {Array} UI-compatible meals array
 */
const adaptBookingsToMeals = (bookings) => {
    if (!Array.isArray(bookings)) return [];

    return bookings.map(booking => {
        // Calculate quantity from booking_items or default to 1
        let quantity = 1;
        if (booking.booking_items && Array.isArray(booking.booking_items)) {
            quantity = booking.booking_items.reduce((sum, item) => sum + (item.quantity || 0), 0);
            if (quantity === 0) quantity = 1;
        }

        // Extract dish names from booking_items
        let dishNames = '';
        if (booking.booking_items && Array.isArray(booking.booking_items)) {
            dishNames = booking.booking_items
                .map(item => item.dishes?.name || 'Món ăn')
                .filter(name => name)
                .join(', ');
        }
        if (!dishNames) dishNames = 'Món ăn';

        // Get shift information
        const shiftName = booking.shifts?.name || 'N/A';
        // Format shift time from start_time and end_time
        let shiftTime = null;
        if (booking.shifts?.start_time && booking.shifts?.end_time) {
            // Extract time portion from datetime strings (format: HH:MM)
            const startTime = booking.shifts.start_time.substring(11, 16);
            const endTime = booking.shifts.end_time.substring(11, 16);
            shiftTime = `${startTime} - ${endTime}`;
        }

        // Get total price from booking.amount or calculate from items
        // IMPORTANT: Parse as Number to prevent string concatenation
        let totalPrice = Number(booking.amount) || 0;
        if (totalPrice === 0 && booking.booking_items && Array.isArray(booking.booking_items)) {
            totalPrice = booking.booking_items.reduce((sum, item) => {
                return sum + (Number(item.unit_price || item.price || 0) * Number(item.quantity || 0));
            }, 0);
        }

        const unitPrice = quantity > 0 ? Math.round(totalPrice / quantity) : 0;

        return {
            id: booking.id || booking._id || `BOOKING_${Date.now()}`,
            dishNames: dishNames,
            shiftName: shiftName,
            shiftTime: shiftTime,
            bookingDate: booking.booking_date || booking.date || new Date().toISOString(),
            // Keep legacy fields for backward compatibility
            mealName: dishNames,
            quantity: quantity,
            unitPrice: unitPrice,
            totalPrice: totalPrice,
            date: booking.booking_date || booking.date || booking.createdAt || new Date().toISOString(),
            status: booking.status || 'UNPAID',
            registrationDate: booking.created_at || booking.createdAt || booking.registration_date || new Date().toISOString(),
        };
    });
};

const mealPaymentService = {
    /**
     * Get unpaid bookings/meals with filters
     * BE-first approach with automatic fallback to mock
     * @param {Object} params - Query parameters
     * @param {string} params.mode - Filter mode: 'day' | 'month' | 'year'
     * @param {string} params.date - Date for day mode (YYYY-MM-DD)
     * @param {number} params.month - Month for month mode (1-12)
     * @param {number} params.year - Year for month/year mode
     * @param {number} params.page - Page number (default: 1)
     * @param {number} params.limit - Items per page (default: 10)
     * @returns {Promise<Object>} Meals list with pagination info
     */
    getMeals: async (params = {}) => {
        const { mode = 'day', date = null, month = null, year = null, page = 1, limit = 10 } = params;

        try {
            // Call BE endpoint for unpaid bookings
            const response = await axiosClient.get(`${API_BASE_URL}/unpaid-bookings`, { params });

            console.log('[MealPaymentService] Backend response:', response);

            // axiosClient interceptor returns response.data directly
            // Check if we have a valid response with data field
            if (response && (response.success === true || response.data !== undefined)) {
                console.log('[MealPaymentService] Using backend data for meals');

                // Adapt bookings to meal structure
                const meals = adaptBookingsToMeals(response.data || []);

                return {
                    source: 'be',
                    success: true,
                    data: meals,
                    pagination: response.pagination || {
                        total: meals.length,
                        page: page,
                        limit: limit,
                        totalPages: Math.ceil(meals.length / limit)
                    },
                    debtInfo: response.debtInfo || null
                };
            }

            // Only fail if response explicitly indicates failure
            throw new Error(response?.message || 'Backend returned invalid response');
        } catch (error) {
            console.error('[MealPaymentService] Backend error:', error.message);
            throw error;
        }
    },

    /**
     * Pay for a single meal
     * BE-first approach with automatic fallback to mock
     * @param {Object} data - Payment data
     * @param {string} data.mealId - Meal ID to pay for (bookingId)
     * @param {string} data.note - Optional payment note
     * @returns {Promise<Object>} Payment result
     */
    payMeal: async (data) => {
        const { mealId, note = '' } = data;

        // Validation
        if (!mealId) {
            throw new Error('Meal ID is required');
        }

        try {
            // Call BE endpoint - use bookingIds array format
            const response = await axiosClient.post(`${API_BASE_URL}/pay`, {
                bookingIds: [mealId],
                note
            });

            // axiosClient interceptor returns response.data directly
            if (validateBeResponse(response, false)) {
                console.log('[MealPaymentService] Using backend for single meal payment');
                return {
                    source: 'be',
                    success: true,
                    message: response.message || 'Thanh toán suất ăn thành công',
                    data: response.data || {
                        mealId,
                        note,
                        paidAt: new Date().toISOString()
                    }
                };
            }

            throw new Error(response?.message || 'Backend payment failed');
        } catch (error) {
            console.error('[MealPaymentService] Payment error:', error.message);

            // Re-throw error with proper message
            if (error.response?.data?.message) {
                throw new Error(error.response.data.message);
            }
            throw error;
        }
    },

    /**
     * Pay for multiple meals
     * BE-first approach with automatic fallback to mock
     * @param {Object} data - Payment data
     * @param {Array<string>} data.mealIds - Array of meal IDs to pay for (bookingIds)
     * @param {string} data.note - Optional payment note
     * @returns {Promise<Object>} Payment result
     */
    payMeals: async (data) => {
        const { mealIds, note = '' } = data;

        // Validation
        if (!mealIds || mealIds.length === 0) {
            throw new Error('Meal IDs are required');
        }

        try {
            // Call BE endpoint - bookingIds instead of mealIds
            const response = await axiosClient.post(`${API_BASE_URL}/pay`, {
                bookingIds: mealIds,
                note
            });

            // axiosClient interceptor returns response.data directly
            if (validateBeResponse(response, false)) {
                console.log('[MealPaymentService] Using backend for multiple meal payment');
                return {
                    source: 'be',
                    success: true,
                    message: response.message || `Thanh toán ${mealIds.length} suất ăn thành công`,
                    data: response.data || {
                        mealIds,
                        note,
                        paidAt: new Date().toISOString(),
                        count: mealIds.length
                    }
                };
            }

            throw new Error(response?.message || 'Backend payment failed');
        } catch (error) {
            console.error('[MealPaymentService] Payment error:', error.message);

            // Re-throw error with proper message
            if (error.response?.data?.message) {
                throw new Error(error.response.data.message);
            }
            throw error;
        }
    }
};

export default mealPaymentService;
