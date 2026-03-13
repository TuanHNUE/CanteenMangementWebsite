// Formatting utilities

/**
 * Format number as Vietnamese Dong currency
 * @param {number} amount - The amount to format
 * @returns {string} Formatted currency string (e.g., "12,000 ₫")
 */
export const formatCurrency = (amount) => {
    if (amount === null || amount === undefined || isNaN(amount)) {
        return '0 ₫';
    }

    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount);
};

/**
 * Format number with thousand separators
 * @param {number} num - The number to format
 * @returns {string} Formatted number string
 */
export const formatNumber = (num) => {
    if (num === null || num === undefined || isNaN(num)) {
        return '0';
    }

    return new Intl.NumberFormat('vi-VN').format(num);
};

/**
 * Format UOM display as "CODE — Name"
 * @param {object} uom - UOM object with code and name
 * @returns {string} Formatted UOM string
 */
export const formatUOM = (uom) => {
    if (!uom || !uom.code || !uom.name) {
        return 'N/A';
    }

    return `${uom.code} — ${uom.name}`;
};

/**
 * Format transaction type code to Vietnamese label
 * @param {string} type - Transaction type code
 * @returns {string} Vietnamese label
 */
export const formatTransactionType = (type) => {
    const typeMap = {
        DEPOSIT: 'Nạp tiền',
        ORDER: 'Thanh toán',
        PAYMENT: 'Thanh toán',
        REFUND: 'Hoàn tiền',
        ADJUST: 'Điều chỉnh',
    };

    return typeMap[type] || type;
};

/**
 * Format transaction status to badge variant and label
 * @param {string} status - Transaction status code
 * @returns {object} Object with variant and label
 */
export const formatTransactionStatus = (status) => {
    const statusMap = {
        PENDING: { variant: 'warning', label: 'Chờ duyệt' },
        SUCCESS: { variant: 'success', label: 'Thành công' },
        FAILED: { variant: 'danger', label: 'Từ chối' },
        APPROVED: { variant: 'success', label: 'Đã duyệt' },
        REJECTED: { variant: 'danger', label: 'Từ chối' },
        COMPLETED: { variant: 'success', label: 'Hoàn thành' },
        CANCELLED: { variant: 'secondary', label: 'Đã hủy' },
    };

    return statusMap[status] || { variant: 'secondary', label: status };
};


