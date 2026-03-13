// Form validation utilities

/**
 * Validate ingredient code
 * @param {string} code - Code to validate
 * @param {Array} existingCodes - Array of existing codes
 * @param {string} currentId - Current ingredient ID (for edit mode)
 * @returns {string|null} Error message or null if valid
 */
export const validateIngredientCode = (code, existingCodes = [], currentId = null) => {
    if (!code || !code.trim()) {
        return 'Mã là bắt buộc';
    }

    const trimmedCode = code.trim();

    if (trimmedCode.length < 2) {
        return 'Mã phải có ít nhất 2 ký tự';
    }

    if (trimmedCode.length > 20) {
        return 'Mã không được vượt quá 20 ký tự';
    }

    // Check uniqueness
    const isDuplicate = existingCodes.some(existing =>
        existing.code.toUpperCase() === trimmedCode.toUpperCase() &&
        existing.id !== currentId
    );

    if (isDuplicate) {
        return 'Mã đã tồn tại';
    }

    return null;
};

/**
 * Validate ingredient name
 * @param {string} name - Name to validate
 * @returns {string|null} Error message or null if valid
 */
export const validateIngredientName = (name) => {
    if (!name || !name.trim()) {
        return 'Tên là bắt buộc';
    }

    const trimmedName = name.trim();

    if (trimmedName.length < 2) {
        return 'Tên phải có ít nhất 2 ký tự';
    }

    if (trimmedName.length > 100) {
        return 'Tên không được vượt quá 100 ký tự';
    }

    return null;
};

/**
 * Validate price
 * @param {number|string} price - Price to validate
 * @returns {string|null} Error message or null if valid
 */
export const validatePrice = (price) => {
    if (price === null || price === undefined || price === '') {
        return 'Giá là bắt buộc';
    }

    const numPrice = typeof price === 'string' ? parseFloat(price) : price;

    if (isNaN(numPrice)) {
        return 'Giá phải là số hợp lệ';
    }

    if (numPrice < 0) {
        return 'Giá phải lớn hơn hoặc bằng 0';
    }

    return null;
};

/**
 * Validate UOM selection
 * @param {string} uomId - UOM ID to validate
 * @returns {string|null} Error message or null if valid
 */
export const validateUomId = (uomId) => {
    if (uomId === null || uomId === undefined || uomId === '') {
        return 'Đơn vị tính là bắt buộc';
    }

    // Convert to string to safely check if it's just whitespace
    if (String(uomId).trim() === '') {
        return 'Đơn vị tính là bắt buộc';
    }

    return null;
};

/**
 * Validate UOM code
 * @param {string} code - UOM code to validate
 * @param {Array} existingCodes - Array of existing UOM codes
 * @param {string} currentId - Current UOM ID (for edit mode)
 * @returns {string|null} Error message or null if valid
 */
export const validateUomCode = (code, existingCodes = [], currentId = null) => {
    if (!code || !code.trim()) {
        return 'Mã là bắt buộc';
    }

    const trimmedCode = code.trim();

    if (trimmedCode.length < 1) {
        return 'Mã phải có ít nhất 1 ký tự';
    }

    if (trimmedCode.length > 10) {
        return 'Mã không được vượt quá 10 ký tự';
    }

    // Check uniqueness
    const isDuplicate = existingCodes.some(existing =>
        existing.code.toUpperCase() === trimmedCode.toUpperCase() &&
        existing.id !== currentId
    );

    if (isDuplicate) {
        return 'Mã đã tồn tại';
    }

    return null;
};

/**
 * Validate UOM name
 * @param {string} name - UOM name to validate
 * @returns {string|null} Error message or null if valid
 */
export const validateUomName = (name) => {
    if (!name || !name.trim()) {
        return 'Tên là bắt buộc';
    }

    const trimmedName = name.trim();

    if (trimmedName.length < 2) {
        return 'Tên phải có ít nhất 2 ký tự';
    }

    if (trimmedName.length > 50) {
        return 'Tên không được vượt quá 50 ký tự';
    }

    return null;
};
