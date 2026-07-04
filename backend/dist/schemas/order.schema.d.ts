import { z } from 'zod';
export declare const createOrderSchema: z.ZodObject<{
    type: z.ZodEnum<{
        ENTRADA: "ENTRADA";
        SALIDA: "SALIDA";
    }>;
    departmentId: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    supplierId: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    items: z.ZodArray<z.ZodObject<{
        productId: z.ZodNumber;
        quantity: z.ZodNumber;
        price: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    }, z.core.$strip>>;
}, z.core.$strip>;
export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export declare const adjustStockSchema: z.ZodObject<{
    productId: z.ZodNumber;
    quantity: z.ZodNumber;
    type: z.ZodEnum<{
        ENTRADA: "ENTRADA";
        SALIDA: "SALIDA";
        AJUSTE: "AJUSTE";
    }>;
    concept: z.ZodString;
    reference: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    departmentId: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
}, z.core.$strip>;
export type AdjustStockInput = z.infer<typeof adjustStockSchema>;
//# sourceMappingURL=order.schema.d.ts.map