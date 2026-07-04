"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.listProducts = listProducts;
exports.getLowStock = getLowStock;
exports.getProduct = getProduct;
exports.createProduct = createProduct;
exports.updateProduct = updateProduct;
exports.deleteProduct = deleteProduct;
exports.addImage = addImage;
exports.deleteImage = deleteImage;
exports.setPrimaryImage = setPrimaryImage;
const db_1 = __importDefault(require("../config/db"));
const response_1 = require("../utils/response");
const audit_middleware_1 = require("../middleware/audit.middleware");
const pagination_1 = require("../utils/pagination");
// ============================================================
// Products Controller
// GET    /api/products
// GET    /api/products/low-stock
// GET    /api/products/:id
// POST   /api/products
// PUT    /api/products/:id
// DELETE /api/products/:id
// POST   /api/products/:id/images
// DELETE /api/products/:id/images/:imgId
// PATCH  /api/products/:id/images/:imgId/primary
// POST   /api/products/import  (Excel)
// ============================================================
const PRODUCT_INCLUDE = {
    category: { select: { id: true, name: true } },
    supplier: { select: { id: true, name: true } },
    images: { orderBy: { isPrimary: 'desc' } },
};
async function listProducts(req, res) {
    const { page, limit, skip } = (0, pagination_1.getPaginationParams)(req.query.page, req.query.limit);
    const { search, categoryId, supplierId, webView } = req.query;
    const where = {};
    if (search) {
        where.OR = [
            { name: { contains: String(search), mode: 'insensitive' } },
            { code: { contains: String(search), mode: 'insensitive' } },
        ];
    }
    if (categoryId)
        where.categoryId = parseInt(String(categoryId), 10);
    if (supplierId)
        where.supplierId = parseInt(String(supplierId), 10);
    if (webView !== undefined)
        where.webView = webView === 'true';
    try {
        const [total, products] = await db_1.default.$transaction([
            db_1.default.product.count({ where }),
            db_1.default.product.findMany({
                where,
                include: PRODUCT_INCLUDE,
                orderBy: { name: 'asc' },
                skip,
                take: limit,
            }),
        ]);
        (0, response_1.sendPaginated)(res, products, (0, pagination_1.buildPaginationMeta)(total, page, limit));
    }
    catch (err) {
        console.error('[PRODUCTS] listProducts:', err);
        (0, response_1.sendError)(res, 'Error interno del servidor', 500);
    }
}
async function getLowStock(req, res) {
    try {
        // Prisma no soporta comparación entre columnas en el where,
        // se usa raw query con LEFT JOIN para incluir categoría y proveedor.
        const products = await db_1.default.$queryRaw `
      SELECT
        p.id, p.code, p.name, p.stock, p.min_stock AS "minStock",
        p.price, p.cost, p.web_view AS "webView",
        c.id AS "categoryId", c.name AS "categoryName",
        s.id AS "supplierId", s.name AS "supplierName"
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN suppliers s ON p.supplier_id = s.id
      WHERE p.stock <= p.min_stock
      ORDER BY p.stock ASC
    `;
        (0, response_1.sendSuccess)(res, products, `${products.length} producto(s) bajo stock mínimo`);
    }
    catch (err) {
        console.error('[PRODUCTS] getLowStock:', err);
        (0, response_1.sendError)(res, 'Error interno del servidor', 500);
    }
}
async function getProduct(req, res) {
    const id = parseInt(req.params.id, 10);
    try {
        const product = await db_1.default.product.findUnique({
            where: { id },
            include: PRODUCT_INCLUDE,
        });
        if (!product) {
            (0, response_1.sendError)(res, 'Producto no encontrado', 404);
            return;
        }
        (0, response_1.sendSuccess)(res, product);
    }
    catch (err) {
        console.error('[PRODUCTS] getProduct:', err);
        (0, response_1.sendError)(res, 'Error interno del servidor', 500);
    }
}
async function createProduct(req, res) {
    const data = req.body;
    try {
        const exists = await db_1.default.product.findUnique({ where: { code: data.code } });
        if (exists) {
            (0, response_1.sendError)(res, 'Ya existe un producto con ese código', 409);
            return;
        }
        const product = await db_1.default.product.create({
            data: {
                code: data.code,
                name: data.name,
                description: data.description ?? null,
                price: data.price ?? null,
                cost: data.cost ?? null,
                offerPrice: data.offerPrice ?? null,
                stock: data.stock,
                minStock: data.minStock,
                categoryId: data.categoryId ?? null,
                supplierId: data.supplierId ?? null,
                webView: data.webView,
            },
            include: PRODUCT_INCLUDE,
        });
        await (0, audit_middleware_1.logAudit)({
            userId: req.user?.id,
            action: 'CREATE_PRODUCT',
            tableName: 'products',
            recordId: product.id,
            description: `Producto creado: ${product.name} (${product.code})`,
            req,
        });
        (0, response_1.sendSuccess)(res, product, 'Producto creado correctamente', 201);
    }
    catch (err) {
        console.error('[PRODUCTS] createProduct:', err);
        (0, response_1.sendError)(res, 'Error interno del servidor', 500);
    }
}
async function updateProduct(req, res) {
    const id = parseInt(req.params.id, 10);
    const data = req.body;
    try {
        const exists = await db_1.default.product.findUnique({ where: { id } });
        if (!exists) {
            (0, response_1.sendError)(res, 'Producto no encontrado', 404);
            return;
        }
        if (data.code && data.code !== exists.code) {
            const codeUsed = await db_1.default.product.findUnique({ where: { code: data.code } });
            if (codeUsed) {
                (0, response_1.sendError)(res, 'Ya existe un producto con ese código', 409);
                return;
            }
        }
        const product = await db_1.default.product.update({
            where: { id },
            data: {
                ...(data.code && { code: data.code }),
                ...(data.name && { name: data.name }),
                ...(data.description !== undefined && { description: data.description }),
                ...(data.price !== undefined && { price: data.price }),
                ...(data.cost !== undefined && { cost: data.cost }),
                ...(data.offerPrice !== undefined && { offerPrice: data.offerPrice }),
                ...(data.stock !== undefined && { stock: data.stock }),
                ...(data.minStock !== undefined && { minStock: data.minStock }),
                ...(data.categoryId !== undefined && { categoryId: data.categoryId }),
                ...(data.supplierId !== undefined && { supplierId: data.supplierId }),
                ...(data.webView !== undefined && { webView: data.webView }),
            },
            include: PRODUCT_INCLUDE,
        });
        await (0, audit_middleware_1.logAudit)({
            userId: req.user?.id,
            action: 'UPDATE_PRODUCT',
            tableName: 'products',
            recordId: id,
            description: `Producto actualizado: ${product.name}`,
            req,
        });
        (0, response_1.sendSuccess)(res, product, 'Producto actualizado correctamente');
    }
    catch (err) {
        console.error('[PRODUCTS] updateProduct:', err);
        (0, response_1.sendError)(res, 'Error interno del servidor', 500);
    }
}
async function deleteProduct(req, res) {
    const id = parseInt(req.params.id, 10);
    try {
        const exists = await db_1.default.product.findUnique({ where: { id } });
        if (!exists) {
            (0, response_1.sendError)(res, 'Producto no encontrado', 404);
            return;
        }
        await db_1.default.product.delete({ where: { id } });
        await (0, audit_middleware_1.logAudit)({
            userId: req.user?.id,
            action: 'DELETE_PRODUCT',
            tableName: 'products',
            recordId: id,
            description: `Producto eliminado: ${exists.name} (${exists.code})`,
            req,
        });
        (0, response_1.sendSuccess)(res, null, 'Producto eliminado correctamente');
    }
    catch (err) {
        if (err?.code === 'P2003') {
            (0, response_1.sendError)(res, 'No se puede eliminar: el producto tiene movimientos registrados', 409);
            return;
        }
        console.error('[PRODUCTS] deleteProduct:', err);
        (0, response_1.sendError)(res, 'Error interno del servidor', 500);
    }
}
// ── Images ──────────────────────────────────────────────────
async function addImage(req, res) {
    const productId = parseInt(req.params.id, 10);
    const { imageUrl, isPrimary } = req.body;
    try {
        const product = await db_1.default.product.findUnique({ where: { id: productId } });
        if (!product) {
            (0, response_1.sendError)(res, 'Producto no encontrado', 404);
            return;
        }
        if (isPrimary) {
            // Quitar primary de las demás imágenes
            await db_1.default.productImage.updateMany({
                where: { productId },
                data: { isPrimary: false },
            });
        }
        const image = await db_1.default.productImage.create({
            data: { productId, imageUrl, isPrimary },
        });
        (0, response_1.sendSuccess)(res, image, 'Imagen agregada correctamente', 201);
    }
    catch (err) {
        console.error('[PRODUCTS] addImage:', err);
        (0, response_1.sendError)(res, 'Error interno del servidor', 500);
    }
}
async function deleteImage(req, res) {
    const imgId = parseInt(req.params.imgId, 10);
    try {
        const image = await db_1.default.productImage.findUnique({ where: { id: imgId } });
        if (!image) {
            (0, response_1.sendError)(res, 'Imagen no encontrada', 404);
            return;
        }
        await db_1.default.productImage.delete({ where: { id: imgId } });
        (0, response_1.sendSuccess)(res, null, 'Imagen eliminada correctamente');
    }
    catch (err) {
        console.error('[PRODUCTS] deleteImage:', err);
        (0, response_1.sendError)(res, 'Error interno del servidor', 500);
    }
}
async function setPrimaryImage(req, res) {
    const productId = parseInt(req.params.id, 10);
    const imgId = parseInt(req.params.imgId, 10);
    try {
        const image = await db_1.default.productImage.findUnique({ where: { id: imgId } });
        if (!image || image.productId !== productId) {
            (0, response_1.sendError)(res, 'Imagen no encontrada para este producto', 404);
            return;
        }
        await db_1.default.$transaction([
            db_1.default.productImage.updateMany({ where: { productId }, data: { isPrimary: false } }),
            db_1.default.productImage.update({ where: { id: imgId }, data: { isPrimary: true } }),
        ]);
        (0, response_1.sendSuccess)(res, null, 'Imagen principal actualizada');
    }
    catch (err) {
        console.error('[PRODUCTS] setPrimaryImage:', err);
        (0, response_1.sendError)(res, 'Error interno del servidor', 500);
    }
}
//# sourceMappingURL=products.controller.js.map