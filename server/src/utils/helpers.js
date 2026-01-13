/**
 * Utility Helper Functions
 */

/**
 * Async handler wrapper to avoid try-catch in every controller
 * @param {Function} fn - Controller function
 */
exports.asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};

/**
 * Generate a random alphanumeric string
 * @param {number} length - Length of string
 */
exports.generateRandomString = (length = 6) => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
};

/**
 * Format date for display
 * @param {Date} date - Date to format
 */
exports.formatDate = (date) => {
    return new Date(date).toLocaleString();
};
