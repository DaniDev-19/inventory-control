"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const audit_controller_1 = require("../controllers/audit.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const router = (0, express_1.Router)();
// Solo ADMIN puede ver la bitácora de auditoría
router.use(auth_middleware_1.verifyToken, (0, auth_middleware_1.requireRole)('ADMIN'));
router.get('/', audit_controller_1.listAuditLogs);
router.get('/export', audit_controller_1.exportAuditExcel);
exports.default = router;
//# sourceMappingURL=audit.routes.js.map