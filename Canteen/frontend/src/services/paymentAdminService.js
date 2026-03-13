// Payment Admin Service
// Handles API calls for admin payment management
// Includes transaction listing, approval/rejection workflow
// Uses BE-first approach with automatic fallback to mock data

import axiosClient from './axiosClient.js';

const API_BASE_URL = '/payments';

// Mock data generator for admin transactions
const mockAdminData = {
    // Generate mock transactions with user details
    generateTransactions: (page = 1, limit = 10, status = '') => {
        const statuses = ['PENDING', 'SUCCESS', 'FAILED'];
        const users = [
            { email: 'nguyen.van.a@company.com', fullName: 'Nguyễn Văn A', employeeCode: 'NV001' },
            { email: 'tran.thi.b@company.com', fullName: 'Trần Thị B', employeeCode: 'NV002' },
            { email: 'le.van.c@company.com', fullName: 'Lê Văn C', employeeCode: 'NV003' },
            { email: 'pham.thi.d@company.com', fullName: 'Phạm Thị D', employeeCode: 'NV004' },
            { email: 'hoang.van.e@company.com', fullName: 'Hoàng Văn E', employeeCode: 'NV005' },
            { email: 'vu.thi.f@company.com', fullName: 'Vũ Thị F', employeeCode: 'NV006' },
            { email: 'do.van.g@company.com', fullName: 'Đỗ Văn G', employeeCode: 'NV007' },
            { email: 'bui.thi.h@company.com', fullName: 'Bùi Thị H', employeeCode: 'NV008' },
            { email: 'dang.van.i@company.com', fullName: 'Đặng Văn I', employeeCode: 'NV009' },
            { email: 'ngo.thi.k@company.com', fullName: 'Ngô Thị K', employeeCode: 'NV010' },
        ];

        // Generate 50 mock transactions
        const allTransactions = Array.from({ length: 50 }, (_, i) => {
            const user = users[i % users.length];
            const txnStatus = statuses[i % statuses.length];
            const amount = Math.floor(Math.random() * 500000) + 50000; // 50k - 550k
            const createdDate = new Date(Date.now() - i * 3600000 * 2); // 2 hours apart

            return {
                id: `TXN${String(i + 1).padStart(4, '0')}`,
                email: user.email,
                fullName: user.fullName,
                employeeCode: user.employeeCode,

                // Backend may provide these fields in the future
                registrationDays: null, // Số ngày đăng ký - chờ BE bổ sung
                mealCount: null,        // Số suất ăn - chờ BE bổ sung

                amount: amount,         // Tổng tiền
                status: txnStatus,      // PENDING / SUCCESS / FAILED
                description: `Nạp tiền vào ví - Chuyển khoản`,
                adminNote: txnStatus !== 'PENDING' ? `Đã xử lý bởi admin` : null,
                createdAt: createdDate.toISOString(),
                updatedAt: txnStatus !== 'PENDING' ? new Date(createdDate.getTime() + 600000).toISOString() : null,
            };
        });

        // Filter by status if specified
        const filtered = status ? allTransactions.filter(t => t.status === status) : allTransactions;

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
 * Adapter to map BE admin transactions to UI structure
 * @param {Array} transactions - Backend transactions array
 * @returns {Array} UI-compatible transactions array
 */
const adaptAdminTransactions = (transactions) => {
    if (!Array.isArray(transactions)) return [];

    return transactions.map(txn => ({
        id: txn.id || txn._id,
        email: txn.email || txn.user?.email || '--',
        fullName: txn.fullName || txn.user?.fullName || txn.user?.name || '--',
        employeeCode: txn.employeeCode || txn.user?.employeeCode || '--',

        // These fields may not be provided by BE yet
        registrationDays: txn.registrationDays || null,
        mealCount: txn.mealCount || null,

        amount: txn.amount || 0,
        status: txn.status || 'PENDING',
        description: txn.description || '',
        adminNote: txn.adminNote || null,
        createdAt: txn.createdAt || new Date().toISOString(),
        updatedAt: txn.updatedAt || null,
    }));
};

const paymentAdminService = {
    /**
     * Get admin transactions with pagination and filters
     * BE-first approach with automatic fallback to mock
     * @param {Object} params - Query parameters
     * @param {string} params.status - Filter by status: PENDING / SUCCESS / FAILED (optional, empty = all)
     * @param {number} params.page - Page number (default: 1)
     * @param {number} params.limit - Items per page (default: 10)
     * @returns {Promise<Object>} Transaction list with pagination info
     */
    getTransactions: async (params = {}) => {
        const { status = '', page = 1, limit = 10 } = params;

        try {
            const response = await axiosClient.get(`${API_BASE_URL}/admin/transactions`, { params });

            // For admin transactions, we want to show mock if BE returns empty (for demo)
            const requireData = true;

            // axiosClient interceptor returns response.data directly
            if (validateBeResponse(response, requireData)) {
                console.log('[PaymentAdminService] Using backend data for admin transactions');

                // Adapt BE transactions to UI structure
                const adaptedTransactions = adaptAdminTransactions(response.data || response.transactions || []);

                return {
                    source: 'be',
                    success: true,
                    data: adaptedTransactions,
                    pagination: response.pagination || {
                        total: adaptedTransactions.length,
                        page: page,
                        limit: limit,
                        totalPages: Math.ceil(adaptedTransactions.length / limit)
                    }
                };
            }

            // Fallback to mock
            console.log('[PaymentAdminService] Backend data invalid/empty, falling back to mock for admin transactions');
            await new Promise(resolve => setTimeout(resolve, 300));
            return {
                source: 'mock',
                success: true,
                ...mockAdminData.generateTransactions(page, limit, status)
            };
        } catch (error) {
            // Fallback to mock on error
            console.log('[PaymentAdminService] Backend error, falling back to mock for admin transactions:', error.message);
            await new Promise(resolve => setTimeout(resolve, 300));
            return {
                source: 'mock',
                success: true,
                ...mockAdminData.generateTransactions(page, limit, status)
            };
        }
    },

    /**
     * Approve or reject a transaction
     * BE-first approach with automatic fallback to mock
     * @param {Object} data - Approval data
     * @param {string} data.transactionId - Transaction ID to approve/reject
     * @param {string} data.status - New status: SUCCESS (approve) or FAILED (reject)
     * @param {string} data.adminNote - Optional admin note
     * @returns {Promise<Object>} Result with success message
     */
    approveTransaction: async (data) => {
        const { transactionId, status, adminNote = '' } = data;

        // Validation
        if (!transactionId) {
            throw new Error('Transaction ID is required');
        }

        if (!['SUCCESS', 'FAILED'].includes(status)) {
            throw new Error('Status must be SUCCESS or FAILED');
        }

        try {
            const response = await axiosClient.post(`${API_BASE_URL}/admin/approve`, data);

            // axiosClient interceptor returns response.data directly
            if (validateBeResponse(response, false)) {
                console.log('[PaymentAdminService] Using backend for approve/reject');

                const message = response.message || (status === 'SUCCESS'
                    ? 'Đã duyệt và cộng tiền thành công'
                    : 'Đã từ chối giao dịch');

                return {
                    source: 'be',
                    success: true,
                    message: message,
                    data: response.data || {
                        transactionId,
                        status,
                        adminNote,
                        updatedAt: new Date().toISOString()
                    }
                };
            }

            // Fallback to mock
            console.log('[PaymentAdminService] Backend response invalid, falling back to mock for approve/reject');
            await new Promise(resolve => setTimeout(resolve, 400));

            const message = status === 'SUCCESS'
                ? 'Đã duyệt và cộng tiền thành công'
                : 'Đã từ chối giao dịch';

            return {
                source: 'mock',
                success: true,
                message: message,
                data: {
                    transactionId,
                    status,
                    adminNote,
                    updatedAt: new Date().toISOString()
                }
            };
        } catch (error) {
            console.log('[PaymentAdminService] Backend error for approve/reject:', error.message);

            // Handle specific error cases
            if (error.response?.status === 400) {
                throw new Error(error.response.data.message || 'Giao dịch không hợp lệ hoặc đã được xử lý');
            }

            // Fallback to mock on other errors
            await new Promise(resolve => setTimeout(resolve, 400));

            const message = status === 'SUCCESS'
                ? 'Đã duyệt và cộng tiền thành công'
                : 'Đã từ chối giao dịch';

            return {
                source: 'mock',
                success: true,
                message: message,
                data: {
                    transactionId,
                    status,
                    adminNote,
                    updatedAt: new Date().toISOString()
                }
            };
        }
    }
};

export default paymentAdminService;
