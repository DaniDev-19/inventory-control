"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateCatalogSchema = exports.createCatalogSchema = void 0;
const zod_1 = require("zod");
// Shared for categories, suppliers, and departments
const catalogBase = {
    name: zod_1.z.string().min(1).max(250).trim(),
    description: zod_1.z.string().max(1000).optional().nullable(),
};
exports.createCatalogSchema = zod_1.z.object(catalogBase);
exports.updateCatalogSchema = zod_1.z.object(catalogBase).partial();
//# sourceMappingURL=catalog.schema.js.map