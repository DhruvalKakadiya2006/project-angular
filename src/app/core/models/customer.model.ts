export interface Customer {
    _id: string;
    name: string;
    email: string;
    phone?: string;
    company?: string;
    address?: string;
    city?: string;
    state?: string;
    pincode?: string;
    gstin?: string;
    isActive?: boolean;
    createdAt?: string;
}
