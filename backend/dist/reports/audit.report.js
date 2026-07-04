"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateAuditExcel = generateAuditExcel;
const exceljs_1 = __importDefault(require("exceljs"));
// ============================================================
// Reporte de Auditoría — Excel
// ============================================================
const HEADER_FILL = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF4A1942' }, // morado oscuro para diferenciar de kardex
};
const HEADER_FONT = {
    bold: true,
    color: { argb: 'FFFFFFFF' },
    size: 11,
};
async function generateAuditExcel(logs) {
    const workbook = new exceljs_1.default.Workbook();
    workbook.creator = 'Sistema de Inventario';
    workbook.created = new Date();
    const sheet = workbook.addWorksheet('Auditoría', {
        pageSetup: { orientation: 'landscape', fitToPage: true },
    });
    // ── Cabecera del documento ──────────────────────────────────
    sheet.mergeCells('A1:G1');
    const titleCell = sheet.getCell('A1');
    titleCell.value = 'REPORTE DE AUDITORÍA — BITÁCORA DE SEGURIDAD';
    titleCell.font = { bold: true, size: 14, color: { argb: 'FF4A1942' } };
    titleCell.alignment = { horizontal: 'center', vertical: 'middle' };
    sheet.getRow(1).height = 30;
    sheet.mergeCells('A2:G2');
    sheet.getCell('A2').value = `Generado: ${new Date().toLocaleString('es-VE')}   Total registros: ${logs.length}`;
    sheet.getCell('A2').alignment = { horizontal: 'center' };
    sheet.addRow([]);
    // ── Encabezados ───────────────────────────────────────────
    const headerRow = sheet.addRow([
        'Fecha', 'Usuario', 'Acción', 'Tabla', 'ID Registro', 'Descripción', 'IP',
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
    for (const log of logs) {
        const row = sheet.addRow([
            new Date(log.createdAt).toLocaleString('es-VE'),
            log.user?.name ?? log.user?.username ?? 'Sistema',
            log.action,
            log.tableName ?? '—',
            log.recordId ?? '—',
            log.description,
            log.ipAddress ?? '—',
        ]);
        const bgColor = sheet.getRow(sheet.rowCount).number % 2 === 0 ? 'FFF5F0F5' : 'FFFFFFFF';
        row.eachCell((cell) => {
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bgColor } };
            cell.alignment = { vertical: 'middle', wrapText: true };
        });
    }
    sheet.columns = [
        { key: 'fecha', width: 20 },
        { key: 'usuario', width: 18 },
        { key: 'accion', width: 22 },
        { key: 'tabla', width: 16 },
        { key: 'record_id', width: 12 },
        { key: 'descripcion', width: 50 },
        { key: 'ip', width: 16 },
    ];
    sheet.autoFilter = { from: 'A4', to: 'G4' };
    const buffer = await workbook.xlsx.writeBuffer();
    return Buffer.from(buffer);
}
//# sourceMappingURL=audit.report.js.map