"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateMovementsExcel = generateMovementsExcel;
const exceljs_1 = __importDefault(require("exceljs"));
// ============================================================
// Reporte de Movimientos (Kardex) — Excel
// ============================================================
const HEADER_FILL = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF1E3A5F' },
};
const HEADER_FONT = {
    bold: true,
    color: { argb: 'FFFFFFFF' },
    size: 11,
};
async function generateMovementsExcel(movements) {
    const workbook = new exceljs_1.default.Workbook();
    workbook.creator = 'Sistema de Inventario';
    workbook.created = new Date();
    const sheet = workbook.addWorksheet('Kardex', {
        pageSetup: { orientation: 'landscape', fitToPage: true },
    });
    // ── Cabecera del documento ──────────────────────────────────
    sheet.mergeCells('A1:J1');
    const titleCell = sheet.getCell('A1');
    titleCell.value = 'REPORTE DE MOVIMIENTOS DE INVENTARIO (KARDEX)';
    titleCell.font = { bold: true, size: 14, color: { argb: 'FF1E3A5F' } };
    titleCell.alignment = { horizontal: 'center', vertical: 'middle' };
    sheet.getRow(1).height = 30;
    sheet.mergeCells('A2:J2');
    sheet.getCell('A2').value = `Generado: ${new Date().toLocaleString('es-VE')}   Total registros: ${movements.length}`;
    sheet.getCell('A2').alignment = { horizontal: 'center' };
    sheet.addRow([]);
    // ── Encabezados de columna ────────────────────────────────
    const headerRow = sheet.addRow([
        'Fecha', 'Producto', 'Código', 'Tipo', 'Cantidad',
        'Stock Anterior', 'Stock Nuevo', 'Concepto', 'Referencia',
        'Departamento', 'Usuario', 'Orden',
    ]);
    headerRow.height = 20;
    headerRow.eachCell((cell) => {
        cell.fill = HEADER_FILL;
        cell.font = HEADER_FONT;
        cell.alignment = { horizontal: 'center', vertical: 'middle' };
        cell.border = {
            top: { style: 'thin', color: { argb: 'FF000000' } },
            bottom: { style: 'thin', color: { argb: 'FF000000' } },
        };
    });
    // ── Datos ────────────────────────────────────────────────
    for (const m of movements) {
        const row = sheet.addRow([
            new Date(m.createdAt).toLocaleString('es-VE'),
            m.product?.name ?? '—',
            m.product?.code ?? '—',
            m.type,
            m.quantity,
            m.prevStock,
            m.newStock,
            m.concept,
            m.reference ?? '—',
            m.department?.name ?? '—',
            m.user?.name ?? m.user?.username ?? '—',
            m.order?.orderNumber ?? '—',
        ]);
        // Color por tipo de movimiento
        const typeCell = row.getCell(4);
        if (m.type === 'ENTRADA') {
            typeCell.font = { color: { argb: 'FF16A34A' }, bold: true };
        }
        else if (m.type === 'SALIDA') {
            typeCell.font = { color: { argb: 'FFDC2626' }, bold: true };
        }
        else {
            typeCell.font = { color: { argb: 'FFD97706' }, bold: true };
        }
        // Alternar color de filas
        const bgColor = sheet.getRow(sheet.rowCount).number % 2 === 0 ? 'FFF1F5F9' : 'FFFFFFFF';
        row.eachCell((cell, colNumber) => {
            if (colNumber !== 4) { // ya tiene color el tipo
                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bgColor } };
            }
            cell.alignment = { vertical: 'middle', wrapText: false };
        });
    }
    // ── Anchos de columna ─────────────────────────────────────
    sheet.columns = [
        { key: 'fecha', width: 20 },
        { key: 'producto', width: 30 },
        { key: 'codigo', width: 14 },
        { key: 'tipo', width: 10 },
        { key: 'cantidad', width: 10 },
        { key: 'prevStock', width: 14 },
        { key: 'newStock', width: 14 },
        { key: 'concepto', width: 35 },
        { key: 'referencia', width: 16 },
        { key: 'depto', width: 20 },
        { key: 'usuario', width: 18 },
        { key: 'orden', width: 18 },
    ];
    // Auto-filter en la cabecera
    sheet.autoFilter = { from: 'A4', to: 'L4' };
    const buffer = await workbook.xlsx.writeBuffer();
    return Buffer.from(buffer);
}
//# sourceMappingURL=movements.report.js.map