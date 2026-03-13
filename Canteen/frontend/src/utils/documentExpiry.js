// Document expiry utility functions for vehicle management

/**
 * Configurable threshold for document expiry warnings (in days)
 * Documents expiring within this period will show warning status
 */
export const EXPIRE_WARNING_DAYS = 30;

/**
 * Critical document types that require expiry tracking
 */
export const CRITICAL_DOC_TYPES = ['Đăng kiểm', 'Bảo hiểm', 'Đăng ký xe'];

/**
 * Normalize and validate date string
 * @param {string|Date} dateStr - Date string or Date object
 * @returns {Date|null} - Parsed Date object or null if invalid
 */
export const normalizeDate = (dateStr) => {
    if (!dateStr) return null;

    try {
        const date = new Date(dateStr);
        // Check if date is valid
        if (isNaN(date.getTime())) return null;
        return date;
    } catch {
        return null;
    }
};

/**
 * Check if a date is valid
 * @param {string|Date} dateStr - Date to validate
 * @returns {boolean} - True if date is valid
 */
export const isValidDate = (dateStr) => {
    return normalizeDate(dateStr) !== null;
};

/**
 * Calculate days until a given date (rounded to whole days)
 * Positive = future, Negative = past, 0 = today
 * @param {string|Date} dateStr - Target date
 * @returns {number|null} - Days until date, or null if invalid
 */
export const daysUntil = (dateStr) => {
    const date = normalizeDate(dateStr);
    if (!date) return null;

    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset to start of day

    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0); // Reset to start of day

    const diffTime = targetDate - today;
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

    return diffDays;
};

/**
 * Determine expiry level based on expiry date
 * @param {string|Date} expiresAt - Expiry date
 * @returns {'ok' | 'warning' | 'expired' | 'missing'} - Expiry level
 */
export const getExpiryLevel = (expiresAt) => {
    if (!expiresAt) return 'missing';

    const days = daysUntil(expiresAt);
    if (days === null) return 'missing';

    if (days < 0) return 'expired'; // Past expiry date
    if (days <= EXPIRE_WARNING_DAYS) return 'warning'; // Within warning threshold
    return 'ok'; // All good
};

/**
 * Get badge properties for a given expiry level
 * @param {'ok' | 'warning' | 'expired' | 'missing'} level - Expiry level
 * @returns {{text: string, colorClass: string, icon: string}} - Badge properties
 */
export const getExpiryBadgeProps = (level) => {
    const badges = {
        ok: {
            text: 'OK',
            colorClass: 'vm-badge-success',
            icon: 'ri-checkbox-circle-line'
        },
        warning: {
            text: 'Sắp hết hạn',
            colorClass: 'vm-badge-warning',
            icon: 'ri-error-warning-line'
        },
        expired: {
            text: 'Hết hạn',
            colorClass: 'vm-badge-danger',
            icon: 'ri-close-circle-line'
        },
        missing: {
            text: 'Thiếu TT',
            colorClass: 'vm-badge-secondary',
            icon: 'ri-information-line'
        }
    };

    return badges[level] || badges.missing;
};

/**
 * Format days remaining into readable text
 * @param {number} days - Days until expiry
 * @returns {string} - Formatted text
 */
export const formatDaysRemaining = (days) => {
    if (days === null || days === undefined) return 'Không rõ';

    if (days < 0) {
        const absDays = Math.abs(days);
        return `hết hạn ${absDays} ngày`;
    }

    if (days === 0) return 'hết hạn hôm nay';
    if (days === 1) return 'còn 1 ngày';

    return `còn ${days} ngày`;
};

/**
 * Get aggregate expiry status for a vehicle based on its documents
 * Returns the worst status found among critical documents
 * @param {Array} documents - Array of vehicle documents
 * @returns {{level: string, details: Array, minDays: number|null}} - Aggregate status
 */
export const getVehicleExpiryStatus = (documents = []) => {
    if (!documents || documents.length === 0) {
        return {
            level: 'missing',
            details: [],
            minDays: null
        };
    }

    // Filter to critical documents only
    const criticalDocs = documents.filter(doc =>
        CRITICAL_DOC_TYPES.includes(doc.docType)
    );

    if (criticalDocs.length === 0) {
        return {
            level: 'missing',
            details: ['Thiếu giấy tờ chính'],
            minDays: null
        };
    }

    let worstLevel = 'ok';
    const details = [];
    let minDays = Infinity;

    // Priority: expired > warning > missing > ok
    const levelPriority = { expired: 4, warning: 3, missing: 2, ok: 1 };

    criticalDocs.forEach(doc => {
        const level = getExpiryLevel(doc.expiryDate);
        const days = daysUntil(doc.expiryDate);

        // Track worst level
        if (levelPriority[level] > levelPriority[worstLevel]) {
            worstLevel = level;
        }

        // Track minimum days
        if (days !== null && days < minDays) {
            minDays = days;
        }

        // Add detail if not ok
        if (level !== 'ok') {
            details.push({
                type: doc.docType,
                level,
                days,
                text: `${doc.docType}: ${formatDaysRemaining(days)}`
            });
        }
    });

    return {
        level: worstLevel,
        details,
        minDays: minDays === Infinity ? null : minDays
    };
};

/**
 * Get sorted list of vehicles by expiry urgency
 * Expired first, then by days remaining (ascending)
 * @param {Array} vehicles - Array of vehicles
 * @param {Object} documentsMap - Map of vehicleId -> documents array
 * @param {number} limit - Maximum number of vehicles to return
 * @returns {Array} - Sorted vehicles with expiry info
 */
export const getVehiclesByExpiryUrgency = (vehicles = [], documentsMap = {}, limit = 5) => {
    const vehiclesWithExpiry = vehicles.map(vehicle => {
        const docs = documentsMap[vehicle.id] || [];
        const expiryStatus = getVehicleExpiryStatus(docs);

        return {
            ...vehicle,
            expiryStatus
        };
    });

    // Filter to only vehicles with warnings or expired docs
    const urgentVehicles = vehiclesWithExpiry.filter(v =>
        v.expiryStatus.level === 'expired' || v.expiryStatus.level === 'warning'
    );

    // Sort: expired first, then by minDays ascending
    urgentVehicles.sort((a, b) => {
        // Expired vehicles first
        if (a.expiryStatus.level === 'expired' && b.expiryStatus.level !== 'expired') return -1;
        if (a.expiryStatus.level !== 'expired' && b.expiryStatus.level === 'expired') return 1;

        // Then sort by days remaining
        const aDays = a.expiryStatus.minDays ?? Infinity;
        const bDays = b.expiryStatus.minDays ?? Infinity;
        return aDays - bDays;
    });

    return urgentVehicles.slice(0, limit);
};
