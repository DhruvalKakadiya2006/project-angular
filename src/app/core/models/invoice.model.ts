import { Customer } from './customer.model';
import { Product } from './product.model';

export interface InvoiceItem {
    product?: string | Product;
    description: string;
    quantity: number;
    rate: number;
    taxRate: number;
    amount: number;
}

export interface Invoice {
    _id: string;
    invoiceNumber: string;
    customer: string | Customer;
    invoiceDate: string;
    dueDate: string;
    items: InvoiceItem[];
    subtotal: number;
    taxRate: number;
    taxAmount: number;
    discount: number;
    total: number;
    status: 'draft' | 'pending' | 'paid' | 'overdue' | 'cancelled';
    notes?: string;
    terms?: string;
    createdAt?: string;
}
