// Mock Payment Service
// This service provides payment status information
// In production, replace with real API calls

const mockPaymentService = {
    /**
     * Get current user's payment status
     * @returns {Promise<Object>} Payment status object
     */
    getPaymentStatus: async () => {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 300));

        // Mock data - same structure as in CanteenPayment
        return {
            balance: 120000,
            debt: 35000,
            isAllowedBooking: false, // Set to false to simulate locked account
            dueDate: "2026-02-05"
        };
    }
};

export { mockPaymentService };
