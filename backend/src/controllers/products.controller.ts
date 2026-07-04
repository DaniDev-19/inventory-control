import { Request, Response } from 'express';
import prisma from '../config/db';
import { sendSuccess, sendError, sendPaginated } from '../utils/response';
import { logAudit } from '../middleware/audit.middleware';
import { getPaginationParams, buildPaginationMeta } from '../utils/pagination';
import { CreateProductInput, UpdateProductInput, AddImageInput } from '../schemas/product.schema';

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
  images: { orderBy: { isPrimary: 'desc' as const } },
};

export async function listProducts(req: Request, res: Response): Promise<void> {
  const { page, limit, skip } = getPaginationParams(
    req.query.page as string,
    req.query.limit as string
  );
  const { search, categoryId, supplierId, webView } = req.query;

  const where: Record<string, unknown> = {};
  if (search) {
    where.OR = [
      { name: { contains: String(search), mode: 'insensitive' } },
      { code: { contains: String(search), mode: 'insensitive' } },
    ];
  }
  if (categoryId) where.categoryId = parseInt(String(categoryId), 10);
  if (supplierId) where.supplierId = parseInt(String(supplierId), 10);
  if (webView !== undefined) where.webView = webView === 'true';

  try {
    const [total, products] = await prisma.$transaction([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        include: PRODUCT_INCLUDE,
        orderBy: { name: 'asc' },
        skip,
        take: limit,
      }),
    ]);

    sendPaginated(res, products, buildPaginationMeta(total, page, limit));
  } catch (err) {
    console.error('[PRODUCTS] listProducts:', err);
    sendError(res, 'Error interno del servidor', 500);
  }
}

export async function getLowStock(req: Request, res: Response): Promise<void> {
  try {
    // Prisma no soporta comparación entre columnas en el where,
    // se usa raw query con LEFT JOIN para incluir categoría y proveedor.
    const products = await prisma.$queryRaw<any[]>`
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
    sendSuccess(res, products, `${products.length} producto(s) bajo stock mínimo`);
  } catch (err) {
    console.error('[PRODUCTS] getLowStock:', err);
    sendError(res, 'Error interno del servidor', 500);
  }
}

export async function getProduct(req: Request, res: Response): Promise<void> {
  const id = parseInt(req.params.id as string, 10);
  try {
    const product = await prisma.product.findUnique({
      where: { id },
      include: PRODUCT_INCLUDE,
    });
    if (!product) { sendError(res, 'Producto no encontrado', 404); return; }
    sendSuccess(res, product);
  } catch (err) {
    console.error('[PRODUCTS] getProduct:', err);
    sendError(res, 'Error interno del servidor', 500);
  }
}

export async function createProduct(req: Request, res: Response): Promise<void> {
  const data = req.body as CreateProductInput;
  try {
    const exists = await prisma.product.findUnique({ where: { code: data.code } });
    if (exists) { sendError(res, 'Ya existe un producto con ese código', 409); return; }

    const product = await prisma.product.create({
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

    await logAudit({
      userId: req.user?.id,
      action: 'CREATE_PRODUCT',
      tableName: 'products',
      recordId: product.id,
      description: `Producto creado: ${product.name} (${product.code})`,
      req,
    });

    sendSuccess(res, product, 'Producto creado correctamente', 201);
  } catch (err) {
    console.error('[PRODUCTS] createProduct:', err);
    sendError(res, 'Error interno del servidor', 500);
  }
}

export async function updateProduct(req: Request, res: Response): Promise<void> {
  const id = parseInt(req.params.id as string, 10);
  const data = req.body as UpdateProductInput;

  try {
    const exists = await prisma.product.findUnique({ where: { id } });
    if (!exists) { sendError(res, 'Producto no encontrado', 404); return; }

    if (data.code && data.code !== exists.code) {
      const codeUsed = await prisma.product.findUnique({ where: { code: data.code } });
      if (codeUsed) { sendError(res, 'Ya existe un producto con ese código', 409); return; }
    }

    const product = await prisma.product.update({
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

    await logAudit({
      userId: req.user?.id,
      action: 'UPDATE_PRODUCT',
      tableName: 'products',
      recordId: id,
      description: `Producto actualizado: ${product.name}`,
      req,
    });

    sendSuccess(res, product, 'Producto actualizado correctamente');
  } catch (err) {
    console.error('[PRODUCTS] updateProduct:', err);
    sendError(res, 'Error interno del servidor', 500);
  }
}

export async function deleteProduct(req: Request, res: Response): Promise<void> {
  const id = parseInt(req.params.id as string, 10);
  try {
    const exists = await prisma.product.findUnique({ where: { id } });
    if (!exists) { sendError(res, 'Producto no encontrado', 404); return; }

    await prisma.product.delete({ where: { id } });

    await logAudit({
      userId: req.user?.id,
      action: 'DELETE_PRODUCT',
      tableName: 'products',
      recordId: id,
      description: `Producto eliminado: ${exists.name} (${exists.code})`,
      req,
    });

    sendSuccess(res, null, 'Producto eliminado correctamente');
  } catch (err: any) {
    if (err?.code === 'P2003') {
      sendError(res, 'No se puede eliminar: el producto tiene movimientos registrados', 409);
      return;
    }
    console.error('[PRODUCTS] deleteProduct:', err);
    sendError(res, 'Error interno del servidor', 500);
  }
}

// ── Images ──────────────────────────────────────────────────

export async function addImage(req: Request, res: Response): Promise<void> {
  const productId = parseInt(req.params.id as string, 10);
  const { imageUrl, isPrimary } = req.body as AddImageInput;

  try {
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) { sendError(res, 'Producto no encontrado', 404); return; }

    if (isPrimary) {
      // Quitar primary de las demás imágenes
      await prisma.productImage.updateMany({
        where: { productId },
        data: { isPrimary: false },
      });
    }

    const image = await prisma.productImage.create({
      data: { productId, imageUrl, isPrimary },
    });

    sendSuccess(res, image, 'Imagen agregada correctamente', 201);
  } catch (err) {
    console.error('[PRODUCTS] addImage:', err);
    sendError(res, 'Error interno del servidor', 500);
  }
}

export async function deleteImage(req: Request, res: Response): Promise<void> {
  const imgId = parseInt(req.params.imgId as string, 10);
  try {
    const image = await prisma.productImage.findUnique({ where: { id: imgId } });
    if (!image) { sendError(res, 'Imagen no encontrada', 404); return; }

    await prisma.productImage.delete({ where: { id: imgId } });
    sendSuccess(res, null, 'Imagen eliminada correctamente');
  } catch (err) {
    console.error('[PRODUCTS] deleteImage:', err);
    sendError(res, 'Error interno del servidor', 500);
  }
}

export async function setPrimaryImage(req: Request, res: Response): Promise<void> {
  const productId = parseInt(req.params.id as string, 10);
  const imgId = parseInt(req.params.imgId as string, 10);

  try {
    const image = await prisma.productImage.findUnique({ where: { id: imgId } });
    if (!image || image.productId !== productId) {
      sendError(res, 'Imagen no encontrada para este producto', 404);
      return;
    }

    await prisma.$transaction([
      prisma.productImage.updateMany({ where: { productId }, data: { isPrimary: false } }),
      prisma.productImage.update({ where: { id: imgId }, data: { isPrimary: true } }),
    ]);

    sendSuccess(res, null, 'Imagen principal actualizada');
  } catch (err) {
    console.error('[PRODUCTS] setPrimaryImage:', err);
    sendError(res, 'Error interno del servidor', 500);
  }
}
