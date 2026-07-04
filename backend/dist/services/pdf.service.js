"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateOrderPdf = generateOrderPdf;
const pdfkit_1 = __importDefault(require("pdfkit"));
// ============================================================
// PDF Service — Generación de documentos de órdenes
// ============================================================
const COLORS = {
    primary: '#1E3A5F',
    secondary: '#64748B',
    accent: '#3B82F6',
    success: '#16A34A',
    danger: '#DC2626',
    light: '#F1F5F9',
    border: '#CBD5E1',
    text: '#1E293B',
};
async function generateOrderPdf(order) {
    return new Promise((resolve, reject) => {
        const doc = new pdfkit_1.default({ margin: 50, size: 'A4' });
        const chunks = [];
        doc.on('data', (chunk) => chunks.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(chunks)));
        doc.on('error', reject);
        const pageWidth = doc.page.width - 100; // margen izquierdo + derecho
        // ── ENCABEZADO ──────────────────────────────────────────
        doc.rect(50, 40, pageWidth, 70).fill(COLORS.primary);
        doc
            .fillColor('#FFFFFF')
            .font('Helvetica-Bold')
            .fontSize(18)
            .text('CONTROL DE INVENTARIO', 60, 55);
        doc
            .fillColor('#93C5FD')
            .font('Helvetica')
            .fontSize(11)
            .text(order.type === 'ENTRADA'
            ? 'Orden de Ingreso / Compra'
            : 'Orden de Salida / Despacho', 60, 78);
        // Número de orden al lado derecho del header
        const numX = doc.page.width - 200;
        doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(14).text(order.orderNumber, numX, 55, { width: 140, align: 'right' });
        doc.fillColor('#93C5FD').font('Helvetica').fontSize(9).text(`Estado: ${order.status}`, numX, 78, { width: 140, align: 'right' });
        doc.moveDown(3);
        // ── INFORMACIÓN DE LA ORDEN ──────────────────────────────
        doc.fillColor(COLORS.text).font('Helvetica-Bold').fontSize(10).text('INFORMACIÓN DE LA ORDEN', 50, doc.y);
        doc.moveTo(50, doc.y + 2).lineTo(50 + pageWidth, doc.y + 2).stroke(COLORS.border);
        doc.moveDown(0.5);
        const infoY = doc.y;
        const col1X = 50;
        const col2X = 310;
        const addInfoRow = (label, value, x, y) => {
            doc.fillColor(COLORS.secondary).font('Helvetica').fontSize(9).text(label, x, y);
            doc.fillColor(COLORS.text).font('Helvetica-Bold').fontSize(9).text(value, x, y + 12);
        };
        addInfoRow('Tipo', order.type, col1X, infoY);
        addInfoRow('Estado', order.status, col2X, infoY);
        addInfoRow('Creado por', order.user?.name ?? order.user?.username ?? '—', col1X, infoY + 35);
        addInfoRow('Fecha', new Date(order.createdAt).toLocaleString('es-VE'), col2X, infoY + 35);
        if (order.supplier) {
            addInfoRow('Proveedor', order.supplier.name, col1X, infoY + 70);
        }
        if (order.department) {
            addInfoRow('Departamento / Sede', order.department.name, order.supplier ? col2X : col1X, infoY + 70);
        }
        doc.moveDown(5);
        // ── TABLA DE ARTÍCULOS ───────────────────────────────────
        doc.fillColor(COLORS.text).font('Helvetica-Bold').fontSize(10).text('ARTÍCULOS DE LA ORDEN', 50, doc.y);
        doc.moveTo(50, doc.y + 2).lineTo(50 + pageWidth, doc.y + 2).stroke(COLORS.border);
        doc.moveDown(0.5);
        const tableTop = doc.y;
        const colWidths = [40, 80, 220, 80, 80];
        const colXs = [50, 90, 170, 390, 470];
        const headers = ['#', 'Código', 'Producto', 'Cantidad', 'Precio U.'];
        // Cabecera de tabla
        doc.rect(50, tableTop, pageWidth, 20).fill(COLORS.light);
        headers.forEach((h, i) => {
            doc
                .fillColor(COLORS.primary)
                .font('Helvetica-Bold')
                .fontSize(9)
                .text(h, colXs[i], tableTop + 5, { width: colWidths[i], align: i > 2 ? 'right' : 'left' });
        });
        let rowY = tableTop + 22;
        let totalQty = 0;
        for (let idx = 0; idx < order.items.length; idx++) {
            const item = order.items[idx];
            const rowHeight = 18;
            if (idx % 2 === 0) {
                doc.rect(50, rowY - 2, pageWidth, rowHeight).fill('#F8FAFC');
            }
            const rowData = [
                String(idx + 1),
                item.product?.code ?? '—',
                item.product?.name ?? '—',
                String(item.quantity),
                item.price ? `${Number(item.price).toFixed(2)}` : '—',
            ];
            rowData.forEach((val, i) => {
                doc
                    .fillColor(COLORS.text)
                    .font('Helvetica')
                    .fontSize(9)
                    .text(val, colXs[i], rowY, { width: colWidths[i], align: i > 2 ? 'right' : 'left' });
            });
            totalQty += item.quantity;
            rowY += rowHeight;
        }
        // Línea inferior de la tabla
        doc.moveTo(50, rowY).lineTo(50 + pageWidth, rowY).stroke(COLORS.border);
        rowY += 6;
        // Totales
        doc
            .fillColor(COLORS.primary)
            .font('Helvetica-Bold')
            .fontSize(10)
            .text(`Total artículos: ${order.items.length} línea(s)   —   Total unidades: ${totalQty}`, 50, rowY, { align: 'right', width: pageWidth });
        // ── PIE DE PÁGINA ─────────────────────────────────────────
        const pageHeight = doc.page.height;
        doc.moveTo(50, pageHeight - 70).lineTo(50 + pageWidth, pageHeight - 70).stroke(COLORS.border);
        doc
            .fillColor(COLORS.secondary)
            .font('Helvetica')
            .fontSize(8)
            .text(`Documento generado automáticamente por el Sistema de Control de Inventario. ${new Date().toLocaleString('es-VE')}`, 50, pageHeight - 60, { align: 'center', width: pageWidth });
        doc.end();
    });
}
//# sourceMappingURL=pdf.service.js.map