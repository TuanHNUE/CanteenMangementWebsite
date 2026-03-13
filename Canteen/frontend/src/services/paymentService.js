// Payment Service
// Handles API calls for wallet, transactions, and deposit features
// Uses BE-first approach with automatic fallback to mock data

import axiosClient from './axiosClient.js';

const API_BASE_URL = '/payments';

// Bank information constants
const PAYMENT_BANK_INFO = {
    bankName: 'Vietcombank',
    accountNo: '0123456789',
    accountName: 'CANTEEN COMPANY',
    bankCode: '970436'
};

// Mock data generator
const mockData = {
    wallet: {
        balance: 150000,
        debtAmount: 0,
        maxDebtLimit: 500000,
        isLocked: false,
        recentTransactions: [
            {
                id: 'TXN001',
                transaction_type: 'DEPOSIT',
                amount: 200000,
                status: 'APPROVED',
                description: 'Nạp tiền vào ví',
                createdAt: '2026-02-03T14:30:00',
            },
            {
                id: 'TXN002',
                transaction_type: 'ORDER',
                amount: -50000,
                status: 'COMPLETED',
                description: 'Thanh toán đơn hàng #ORD123',
                createdAt: '2026-02-03T12:15:00',
            },
            {
                id: 'TXN003',
                transaction_type: 'DEPOSIT',
                amount: 100000,
                status: 'PENDING',
                description: 'Nạp tiền qua chuyển khoản',
                createdAt: '2026-02-02T16:20:00',
            },
            {
                id: 'TXN004',
                transaction_type: 'REFUND',
                amount: 30000,
                status: 'APPROVED',
                description: 'Hoàn tiền đơn hàng #ORD120',
                createdAt: '2026-02-01T10:00:00',
            },
            {
                id: 'TXN005',
                transaction_type: 'ORDER',
                amount: -80000,
                status: 'COMPLETED',
                description: 'Thanh toán đơn hàng #ORD118',
                createdAt: '2026-01-31T11:30:00',
            },
        ]
    },

    // Mock transaction history (more items for pagination demo)
    generateTransactions: (page = 1, limit = 10, type = '') => {
        const allTypes = ['DEPOSIT', 'ORDER', 'REFUND', 'ADJUST'];
        const statuses = ['PENDING', 'APPROVED', 'REJECTED', 'COMPLETED'];
        const descriptions = {
            DEPOSIT: 'Nạp tiền vào ví',
            ORDER: 'Thanh toán đơn hàng',
            REFUND: 'Hoàn tiền đơn hàng',
            ADJUST: 'Điều chỉnh số dư',
        };

        // Generate 50 mock transactions
        const allTransactions = Array.from({ length: 50 }, (_, i) => {
            const txnType = allTypes[i % allTypes.length];
            const isDebitType = txnType === 'ORDER' || txnType === 'ADJUST';

            return {
                id: `TXN${String(i + 1).padStart(4, '0')}`,
                transaction_type: txnType,
                amount: isDebitType
                    ? -(Math.floor(Math.random() * 100000) + 10000)
                    : (Math.floor(Math.random() * 200000) + 50000),
                status: statuses[i % statuses.length],
                description: `${descriptions[txnType]} #${String(i + 100).padStart(3, '0')}`,
                createdAt: new Date(Date.now() - i * 3600000).toISOString(),
            };
        });

        // Filter by type if specified
        const filtered = type ? allTransactions.filter(t => t.transaction_type === type) : allTransactions;

        // Paginate
        const start = (page - 1) * limit;
        const end = start + limit;
        const paginatedData = filtered.slice(start, end);

        return {
            data: paginatedData,
            pagination: {
                total: filtered.length,
                page: page,
                limit: limit,
                totalPages: Math.ceil(filtered.length / limit),
            }
        };
    },

    // Mock deposit response with QR
    createDepositResponse: (amount) => {
        const employeeCode = 'NV001'; // Should come from auth context in real app
        const addInfo = `DU AN NUOI ANH THUC ${employeeCode}`;

        return {
            id: `DEP${Date.now()}`,
            amount: amount,
            status: 'PENDING',
            qrUrl: `https://img.vietqr.io/image/${PAYMENT_BANK_INFO.bankCode}-${PAYMENT_BANK_INFO.accountNo}-compact.png?amount=${amount}&addInfo=${encodeURIComponent(addInfo)}`,
            addInfo: addInfo,
            bankName: PAYMENT_BANK_INFO.bankName,
            accountNo: PAYMENT_BANK_INFO.accountNo,
            accountName: PAYMENT_BANK_INFO.accountName,
            createdAt: new Date().toISOString(),
        };
    }
};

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
        // For object responses, check if data is not null
        if (response.data !== undefined && response.data !== null) {
            // If data is an array, check it has items (for demo purposes)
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
 * Adapter to map BE deposit response to UI structure
 * @param {Object} beResponse - Backend response
 * @returns {Object} UI-compatible response
 */
const adaptDepositResponse = (beResponse) => {
    const { qrUrl, transferContent, transaction } = beResponse;

    return {
        id: transaction?.id || `DEP${Date.now()}`,
        amount: transaction?.amount || 0,
        status: transaction?.status || 'PENDING',
        qrUrl: qrUrl || '',
        addInfo: transferContent || '',
        bankName: PAYMENT_BANK_INFO.bankName,
        accountNo: PAYMENT_BANK_INFO.accountNo,
        accountName: PAYMENT_BANK_INFO.accountName,
        createdAt: transaction?.createdAt || new Date().toISOString(),
    };
};

const paymentService = {
    /**
     * Get wallet information
     * @returns {Promise<Object>} Wallet data with balance, debt, limit, lock status, and recent transactions
     */
    getWallet: async () => {
        // Check if mock mode is explicitly enabled
        const useMock = import.meta.env.VITE_USE_MOCK === 'true';

        if (useMock) {
            console.log('[PaymentService] Using mock data (VITE_USE_MOCK=true)');
            await new Promise(resolve => setTimeout(resolve, 300));
            return {
                source: 'mock',
                success: true,
                data: mockData.wallet
            };
        }

        try {
            const response = await axiosClient.get(`${API_BASE_URL}/wallet`);

            // axiosClient interceptor returns response.data directly
            if (!response || !response.success) {
                throw new Error('Invalid response from server');
            }

            console.log('[PaymentService] Using backend data for wallet');
            return {
                source: 'be',
                success: true,
                data: response.data || response
            };
        } catch (error) {
            console.error('[PaymentService] Error fetching wallet:', error);
            throw new Error(error.response?.data?.message || error.message || 'Không thể tải thông tin ví');
        }
    },

    /**
     * Get transaction history with pagination and filters
     * @param {Object} params - Query parameters
     * @param {number} params.page - Page number
     * @param {number} params.limit - Items per page
     * @param {string} params.type - Transaction type filter (optional)
     * @param {string} params.status - Transaction status filter (optional)
     * @returns {Promise<Object>} Transaction list with pagination info
     */
    getMyTransactions: async (params = {}) => {
        const { page = 1, limit = 10 } = params;

        // Check if mock mode is explicitly enabled
        const useMock = import.meta.env.VITE_USE_MOCK === 'true';

        if (useMock) {
            console.log('[PaymentService] Using mock data (VITE_USE_MOCK=true)');
            await new Promise(resolve => setTimeout(resolve, 300));
            return {
                source: 'mock',
                success: true,
                ...mockData.generateTransactions(page, limit, params.type || '')
            };
        }

        try {
            const response = await axiosClient.get(`${API_BASE_URL}/my-transactions`, { params });

            // axiosClient interceptor returns response.data directly
            if (!response || !response.success) {
                throw new Error('Invalid response from server');
            }

            console.log('[PaymentService] Using backend data for transactions');
            return {
                source: 'be',
                success: true,
                data: response.data || [],
                pagination: response.pagination || {
                    total: 0,
                    page: page,
                    limit: limit,
                    totalPages: 0
                }
            };
        } catch (error) {
            console.error('[PaymentService] Error fetching transactions:', error);
            throw new Error(error.response?.data?.message || error.message || 'Không thể tải lịch sử giao dịch');
        }
    },

    /**
     * Create deposit request
     * @param {number} amount - Amount to deposit
     * @returns {Promise<Object>} Deposit request with QR code URL
     */
    createDepositRequest: async (amount) => {
        // Validation
        if (!amount || amount <= 0) {
            throw new Error('Số tiền không hợp lệ');
        }

        // Check if mock mode is explicitly enabled
        const useMock = import.meta.env.VITE_USE_MOCK === 'true';

        if (useMock) {
            console.log('[PaymentService] Using mock data (VITE_USE_MOCK=true)');
            await new Promise(resolve => setTimeout(resolve, 400));
            return {
                source: 'mock',
                success: true,
                data: mockData.createDepositResponse(amount)
            };
        }

        try {
            const response = await axiosClient.post(`${API_BASE_URL}/deposit`, { amount });

            // axiosClient interceptor returns response.data directly
            if (!response || !response.success) {
                throw new Error(response?.message || 'Invalid response from server');
            }

            const transaction = response.data;
            console.log('[PaymentService] Using backend data for deposit');

            // Adapt BE response to UI structure
            const adaptedData = adaptDepositResponse(transaction);

            return {
                source: 'be',
                success: true,
                data: adaptedData
            };
        } catch (error) {
            console.error('[PaymentService] Error creating deposit:', error);
            throw new Error(error.response?.data?.message || error.message || 'Không thể tạo yêu cầu nạp tiền');
        }
    },

    /**
     * Create meal payment request with QR code
     * @param {Array<string>} bookingIds - Array of booking IDs to pay for
     * @returns {Promise<Object>} Payment request with QR code
     */
    createMealPaymentRequest: async (bookingIds) => {
        // Validation
        if (!bookingIds || !Array.isArray(bookingIds) || bookingIds.length === 0) {
            throw new Error('Danh sách suất ăn không hợp lệ');
        }

        try {
            const response = await axiosClient.post(`${API_BASE_URL}/create-request`, { bookingIds });

            // axiosClient interceptor returns response.data directly
            if (!response || !response.success) {
                throw new Error(response?.message || 'Invalid response from server');
            }

            console.log('[PaymentService] Meal payment request created successfully');

            return {
                source: 'be',
                success: true,
                data: {
                    transactionId: response.data.transactionId,
                    amount: response.data.amount,
                    bookingCount: response.data.bookingCount,
                    content: response.data.content,
                    qrImage: response.data.qrImage,
                    qrLink: response.data.qrLink
                }
            };
        } catch (error) {
            console.error('[PaymentService] Error creating meal payment request:', error);
            throw new Error(error.response?.data?.message || error.message || 'Không thể tạo yêu cầu thanh toán');
        }
    }
};

export default paymentService;
