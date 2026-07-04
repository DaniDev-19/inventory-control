"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendSuccess = sendSuccess;
exports.sendPaginated = sendPaginated;
exports.sendError = sendError;
/** 200 / 201 */
function sendSuccess(res, data, message = 'OK', statusCode = 200) {
    return res.status(statusCode).json({ success: true, message, data });
}
/** 200 con paginación */
function sendPaginated(res, data, meta, message = 'OK') {
    return res.status(200).json({ success: true, message, data, meta });
}
/** 400 / 401 / 403 / 404 / 409 / 500 */
function sendError(res, message, statusCode = 500, details) {
    return res
        .status(statusCode)
        .json({ success: false, message, ...(details ? { details } : {}) });
}
//# sourceMappingURL=response.js.map