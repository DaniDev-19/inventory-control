import { z } from 'zod';
export declare const createProductSchema: z.ZodObject<{
    code: z.ZodString;
    name: z.ZodString;
    description: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    price: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    cost: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    offerPrice: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    stock: z.ZodDefault<z.ZodNumber>;
    minStock: z.ZodDefault<z.ZodNumber>;
    categoryId: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    supplierId: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    webView: z.ZodDefault<z.ZodBoolean>;
}, z.core.$strip>;
export declare const updateProductSchema: z.ZodObject<{
    code: z.ZodOptional<z.ZodString>;
    name: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    price: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodNumber>>>;
    cost: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodNumber>>>;
    offerPrice: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodNumber>>>;
    stock: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    minStock: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    categoryId: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodNumber>>>;
    supplierId: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodNumber>>>;
    webView: z.ZodOptional<z.ZodDefault<z.ZodBoolean>>;
}, z.core.$strip>;
export declare const addImageSchema: z.ZodObject<{
    imageUrl: z.ZodString;
    isPrimary: z.ZodDefault<z.ZodBoolean>;
}, z.core.$strip>;
export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type AddImageInput = z.infer<typeof addImageSchema>;
//# sourceMappingURL=product.schema.d.ts.map