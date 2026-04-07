export interface User {
    _id: string;
    name: string;
    email: string;
    businessName?: string;
    businessAddress?: string;
    businessPhone?: string;
    businessEmail?: string;
    invoicePrefix?: string;
    taxRate?: number;
    currency?: string;
    token?: string;
}

export interface AuthResponse {
    _id: string;
    name: string;
    email: string;
    businessName?: string;
    token: string;
}
