export interface Product {
    _id: string;
    name: string;
    description?: string;
    price: number;
    unit?: string;
    hsnCode?: string;
    taxRate?: number;
    isActive?: boolean;
    createdAt?: string;
}
