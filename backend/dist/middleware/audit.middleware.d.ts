import { Request } from 'express';
interface AuditOptions {
    userId?: number;
    action: string;
    tableName?: string;
    recordId?: string | number;
    description: string;
    req?: Request;
}
export declare function logAudit(options: AuditOptions): Promise<void>;
export {};
//# sourceMappingURL=audit.middleware.d.ts.map