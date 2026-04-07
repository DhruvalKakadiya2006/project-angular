import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Invoice } from '../models/invoice.model';

@Injectable({ providedIn: 'root' })
export class InvoiceService {
  private readonly API = 'http://localhost:5000/api/invoices';

  constructor(private http: HttpClient) {}

  getAll(status?: string, search?: string): Observable<Invoice[]> {
    let params = new HttpParams();
    if (status && status !== 'all') params = params.set('status', status);
    if (search) params = params.set('search', search);
    return this.http.get<Invoice[]>(this.API, { params });
  }

  getById(id: string): Observable<Invoice> {
    return this.http.get<Invoice>(`${this.API}/${id}`);
  }

  create(data: Partial<Invoice>): Observable<Invoice> {
    return this.http.post<Invoice>(this.API, data);
  }

  update(id: string, data: Partial<Invoice>): Observable<Invoice> {
    return this.http.put<Invoice>(`${this.API}/${id}`, data);
  }

  delete(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.API}/${id}`);
  }

  downloadPdf(invoice: Invoice): void {
    const content = this.generateInvoiceHtml(invoice);
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);
    const doc = iframe.contentWindow!.document;
    doc.open();
    doc.write(content);
    doc.close();
    iframe.contentWindow!.focus();
    setTimeout(() => {
      iframe.contentWindow!.print();
      setTimeout(() => document.body.removeChild(iframe), 1000);
    }, 500);
  }

  private generateInvoiceHtml(invoice: Invoice): string {
    const customer = invoice.customer as any;
    const items = invoice.items
      .map(
        (item) => {
          const taxRate = (item as any).taxRate || 0;
          const taxAmt = item.amount * taxRate / 100;
          return `
      <tr>
        <td>${item.description}</td>
        <td style="text-align:center">${item.quantity}</td>
        <td style="text-align:right">₹${item.rate.toLocaleString('en-IN')}</td>
        <td style="text-align:center">${taxRate}%</td>
        <td style="text-align:right">₹${(item.amount + taxAmt).toLocaleString('en-IN')}</td>
      </tr>
    `;
        }
      )
      .join('');

    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${invoice.invoiceNumber}</title>
  <style>
    body { font-family: Arial, sans-serif; max-width: 800px; margin: 40px auto; color: #333; }
    .header { background: #1A3263; color: white; padding: 30px; border-radius: 12px; margin-bottom: 30px; }
    .header h1 { font-size: 28px; margin: 0 0 5px; }
    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 30px; }
    .info-box { background: #f9fafb; padding: 20px; border-radius: 8px; }
    .info-box h3 { margin: 0 0 10px; color: #1A3263; font-size: 13px; text-transform: uppercase; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
    th { background: #547792; color: white; padding: 12px; text-align: left; }
    td { padding: 12px; border-bottom: 1px solid #e5e7eb; }
    .totals { text-align: right; }
    .total-row { display: flex; justify-content: space-between; padding: 6px 0; }
    .grand-total { font-size: 20px; font-weight: bold; color: #1A3263; border-top: 2px solid #1A3263; padding-top: 10px; margin-top: 10px; }
    .status { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: bold; background: #E8E2DB; color: #1A3263; }
  </style>
</head>
<body>
  <div class="header">
    <h1>InvoicePro</h1>
    <p>Professional Invoice Management</p>
  </div>
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px">
    <h2 style="font-size:24px;color:#1A3263">${invoice.invoiceNumber}</h2>
    <span class="status">${invoice.status.toUpperCase()}</span>
  </div>
  <div class="info-grid">
    <div class="info-box">
      <h3>Bill To</h3>
      <strong>${customer?.name || ''}</strong><br>
      ${customer?.email || ''}<br>
      ${customer?.phone || ''}<br>
      ${customer?.company || ''}
    </div>
    <div class="info-box">
      <h3>Invoice Details</h3>
      <strong>Invoice Date:</strong> ${new Date(invoice.invoiceDate).toLocaleDateString()}<br>
      <strong>Due Date:</strong> ${new Date(invoice.dueDate).toLocaleDateString()}
    </div>
  </div>
  <table>
    <thead><tr><th>Description</th><th style="text-align:center">Qty</th><th style="text-align:right">Rate</th><th style="text-align:center">Tax</th><th style="text-align:right">Amount</th></tr></thead>
    <tbody>${items}</tbody>
  </table>
  <div class="totals">
    <div class="total-row"><span>Subtotal:</span><span>₹${invoice.subtotal.toLocaleString('en-IN')}</span></div>
    ${invoice.discount ? `<div class="total-row"><span>Discount:</span><span>-₹${invoice.discount.toLocaleString('en-IN')}</span></div>` : ''}
    <div class="total-row grand-total"><span>Total:</span><span>₹${invoice.total.toLocaleString('en-IN')}</span></div>
  </div>
  ${invoice.notes ? `<div style="margin-top:20px;padding:16px;background:#f9fafb;border-radius:8px"><strong>Notes:</strong><br>${invoice.notes}</div>` : ''}
</body>
</html>`;
  }
}
