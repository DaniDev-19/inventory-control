import { Request, Response } from 'express';
type CatalogDelegate = 'category' | 'supplier' | 'department';
export declare function makeCatalogController(model: CatalogDelegate, tableName: string, label: string): {
    list(req: Request, res: Response): Promise<void>;
    getOne(req: Request, res: Response): Promise<void>;
    create(req: Request, res: Response): Promise<void>;
    update(req: Request, res: Response): Promise<void>;
    remove(req: Request, res: Response): Promise<void>;
};
export {};
//# sourceMappingURL=catalog.controller.d.ts.map