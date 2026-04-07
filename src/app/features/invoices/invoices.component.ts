import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { InvoiceService } from '../../core/services/invoice.service';
import { CustomerService } from '../../core/services/customer.service';
import { ProductService } from '../../core/services/product.service';
import { Invoice } from '../../core/models/invoice.model';
import { Customer } from '../../core/models/customer.model';
import { Product } from '../../core/models/product.model';

@Component({
  selector: 'app-invoices',
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  template: `
    <div class="page-header">
      <h1>Invoices</h1>
      <p class="subtitle">Professional Invoice Management System</p>
    </div>

    <div class="page-content">
      <!-- Stats -->
      <div class="stats-grid">
        <div class="stat-card green">
          <div class="stat-icon"><span class="material-icons">currency_rupee</span></div>
          <div class="stat-value">₹{{ totalPaid() | number:'1.0-0' }}</div>
          <div class="stat-label">Total Paid</div>
          <div class="stat-sub">{{ paidInvoices().length }} invoices</div>
        </div>
        <div class="stat-card orange">
          <div class="stat-icon"><span class="material-icons">schedule</span></div>
          <div class="stat-value">₹{{ totalPending() | number:'1.0-0' }}</div>
          <div class="stat-label">Total Pending</div>
          <div class="stat-sub">{{ pendingInvoices().length }} invoices</div>
        </div>
        <div class="stat-card pink">
          <div class="stat-icon"><span class="material-icons">warning_amber</span></div>
          <div class="stat-value">₹{{ totalOverdue() | number:'1.0-0' }}</div>
          <div class="stat-label">Total Overdue</div>
          <div class="stat-sub">{{ overdueInvoices().length }} invoices</div>
        </div>
        <div class="stat-card purple">
          <div class="stat-icon"><span class="material-icons">receipt_long</span></div>
          <div class="stat-value">{{ invoices().length }}</div>
          <div class="stat-label">Total Invoices</div>
          <div class="stat-sub">Avg. ₹{{ avgInvoice() | number:'1.0-0' }}</div>
        </div>
      </div>

      <!-- Invoice List -->
      <div class="card">
        <div class="card-body">
          <div class="section-header">
            <div class="section-title">
              <span class="material-icons">receipt</span>
              All Invoices
            </div>
            <div style="display:flex;gap:10px">
              <button class="btn btn-secondary" (click)="exportCsv()">
                <span class="material-icons">download</span> Export CSV
              </button>
              <button class="btn btn-primary" (click)="openCreateModal()">
                <span class="material-icons">add</span> Create New Invoice
              </button>
            </div>
          </div>

          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;flex-wrap:wrap;gap:12px">
            <div class="search-box">
              <span class="material-icons">search</span>
              <input type="text" placeholder="Search invoices or clients..." [(ngModel)]="searchQuery" (ngModelChange)="filterInvoices()" [ngModelOptions]="{standalone: true}">
            </div>
            <div class="filter-tabs">
              <button class="filter-tab" [class.active]="activeFilter() === 'all'" (click)="setFilter('all')">All ({{ invoices().length }})</button>
              <button class="filter-tab" [class.active]="activeFilter() === 'paid'" (click)="setFilter('paid')">Paid ({{ paidInvoices().length }})</button>
              <button class="filter-tab" [class.active]="activeFilter() === 'pending'" (click)="setFilter('pending')">Pending ({{ pendingInvoices().length }})</button>
              <button class="filter-tab" [class.active]="activeFilter() === 'overdue'" (click)="setFilter('overdue')">Overdue ({{ overdueInvoices().length }})</button>
            </div>
          </div>

          <div class="loading-spinner" *ngIf="loading()"><div class="spinner"></div></div>

          <div class="table-container" *ngIf="!loading()">
            <table *ngIf="filteredInvoices().length > 0">
              <thead>
                <tr>
                  <th>Invoice #</th>
                  <th>Client</th>
                  <th>Issue Date</th>
                  <th>Due Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let inv of filteredInvoices()">
                  <td><strong style="color:var(--primary)">{{ inv.invoiceNumber }}</strong></td>
                  <td>{{ getCustomerName(inv) }}</td>
                  <td style="color:var(--primary)">{{ inv.invoiceDate | date:'M/d/yyyy' }}</td>
                  <td style="color:var(--primary)">{{ inv.dueDate | date:'M/d/yyyy' }}</td>
                  <td><strong>₹{{ inv.total | number:'1.0-0' }}</strong></td>
                  <td><span class="badge" [ngClass]="'badge-' + inv.status">{{ inv.status | uppercase }}</span></td>
                  <td>
                    <div style="display:flex;gap:6px">
                      <button class="btn-icon btn-icon-edit" title="Edit" (click)="openEditModal(inv)"><span class="material-icons">edit</span></button>
                      <button class="btn-icon btn-icon-download" title="Download PDF" (click)="download(inv)"><span class="material-icons">picture_as_pdf</span></button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
            <div class="empty-state" *ngIf="filteredInvoices().length === 0">
              <span class="material-icons">receipt_long</span>
              <p>No invoices found</p>
              <button class="btn btn-primary" (click)="openCreateModal()">
                <span class="material-icons">add</span> Create Invoice
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Invoice Modal -->
    <div class="modal-overlay" *ngIf="showModal()" (click)="closeModal()">
      <div class="modal" (click)="$event.stopPropagation()" style="max-width:800px">
        <div class="modal-header">
          <h2>{{ editingInvoice() ? 'Edit Invoice' : 'Create New Invoice' }}</h2>
          <button class="modal-close" (click)="closeModal()">
            <span class="material-icons">close</span>
          </button>
        </div>
        <div class="modal-body" style="max-height:75vh;overflow-y:auto">
          <form [formGroup]="invoiceForm">
            <!-- Invoice Details -->
            <div class="invoice-section">
              <div class="invoice-section-title">Invoice Details</div>
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">Client <span class="required">*</span></label>
                  <select formControlName="customer" class="form-control" [class.is-invalid]="invoiceForm.get('customer')?.invalid && invoiceForm.get('customer')?.touched">
                    <option value="">Select Client</option>
                    <option *ngFor="let c of customers()" [value]="c._id">{{ c.name }}</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">Invoice Date <span class="required">*</span></label>
                  <input type="date" formControlName="invoiceDate" class="form-control">
                </div>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">Due Date <span class="required">*</span></label>
                  <input type="date" formControlName="dueDate" class="form-control">
                </div>
                <div class="form-group">
                  <label class="form-label">Status</label>
                  <select formControlName="status" class="form-control">
                    <option value="pending">Pending</option>
                    <option value="paid">Paid</option>
                    <option value="overdue">Overdue</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>
            </div>

            <!-- Invoice Items -->
            <div class="invoice-section">
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px">
                <div class="invoice-section-title" style="margin-bottom:0">Invoice Items</div>
                <button type="button" class="btn btn-secondary" (click)="addItem()" style="font-size:13px;padding:7px 14px">
                  <span class="material-icons" style="font-size:16px">add</span> Add Item
                </button>
              </div>
              <div class="table-container">
                <table class="items-table">
                  <thead>
                    <tr>
                      <th style="width:180px">Item/Service</th>
                      <th>Description <span style="color:var(--red)">*</span></th>
                      <th style="width:70px">Qty</th>
                      <th style="width:100px">Rate (₹)</th>
                      <th style="width:70px">Tax (%)</th>
                      <th style="width:100px">Amount (₹)</th>
                      <th style="width:50px">Action</th>
                    </tr>
                  </thead>
                  <tbody formArrayName="items">
                    <tr *ngFor="let item of itemsArray.controls; let i = index" [formGroupName]="i">
                      <td>
                        <select formControlName="product" class="form-control" style="font-size:13px" (change)="onProductChange(i)">
                          <option value="">Select Item</option>
                          <option *ngFor="let p of products()" [value]="p._id">{{ p.name }}</option>
                        </select>
                      </td>
                      <td><input type="text" formControlName="description" placeholder="Item description" class="form-control" style="font-size:13px"></td>
                      <td><input type="number" formControlName="quantity" min="1" class="form-control" style="font-size:13px" (input)="calcAmount(i)"></td>
                      <td><input type="number" formControlName="rate" min="0" class="form-control" style="font-size:13px" (input)="calcAmount(i)"></td>
                      <td><span style="font-weight:600;font-size:13px">{{ item.get('taxRate')?.value || 0 }}%</span></td>
                      <td><span style="font-weight:600">₹{{ item.get('amount')?.value | number:'1.2-2' }}</span></td>
                      <td>
                        <button type="button" class="btn-icon btn-icon-delete" (click)="removeItem(i)" [disabled]="itemsArray.length === 1">
                          <span class="material-icons">delete</span>
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <!-- Totals -->
              <div class="totals-section">
                <div class="total-row"><span>Subtotal:</span><span>₹{{ subtotal() | number:'1.2-2' }}</span></div>
                <div class="total-row"><span>Tax:</span><span>₹{{ taxAmount() | number:'1.2-2' }}</span></div>
                <div class="total-row" *ngIf="invoiceForm.get('discount')?.value > 0">
                  <span>Discount:</span><span>-₹{{ invoiceForm.get('discount')?.value | number:'1.2-2' }}</span>
                </div>
                <div class="total-row grand-total"><span>Total:</span><span>₹{{ grandTotal() | number:'1.2-2' }}</span></div>
              </div>
            </div>

            <!-- Notes & Discount -->
            <div class="invoice-section">
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">Discount (₹)</label>
                  <input type="number" formControlName="discount" min="0" class="form-control">
                </div>
                <div class="form-group">
                  <label class="form-label">Notes</label>
                  <textarea formControlName="notes" class="form-control" rows="2" placeholder="Additional notes..."></textarea>
                </div>
              </div>
            </div>
          </form>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" (click)="closeModal()">Cancel</button>
          <button class="btn btn-primary" (click)="saveInvoice()" [disabled]="saving()">
            <span *ngIf="saving()">Saving...</span>
            <span *ngIf="!saving()">{{ editingInvoice() ? 'Update Invoice' : 'Create Invoice' }}</span>
          </button>
        </div>
      </div>
    </div>
  `
})
export class InvoicesComponent implements OnInit {
  invoices = signal<Invoice[]>([]);
  filteredInvoices = signal<Invoice[]>([]);
  customers = signal<Customer[]>([]);
  products = signal<Product[]>([]);
  loading = signal(true);
  showModal = signal(false);
  saving = signal(false);
  editingInvoice = signal<Invoice | null>(null);
  activeFilter = signal('all');
  searchQuery = '';

  invoiceForm!: FormGroup;

  constructor(
    private fb: FormBuilder,
    private invoiceService: InvoiceService,
    private customerService: CustomerService,
    private productService: ProductService,
  ) { }

  ngOnInit(): void {
    this.initForm();
    this.loadData();
  }

  initForm(): void {
    this.invoiceForm = this.fb.group({
      customer: ['', Validators.required],
      invoiceDate: [new Date().toISOString().split('T')[0], Validators.required],
      dueDate: ['', Validators.required],
      status: ['pending'],
      discount: [0],
      notes: [''],
      items: this.fb.array([this.createItem()])
    });
  }

  createItem() {
    return this.fb.group({
      product: [''],
      description: ['', Validators.required],
      quantity: [1, [Validators.required, Validators.min(1)]],
      rate: [0, [Validators.required, Validators.min(0)]],
      taxRate: [0],
      amount: [0]
    });
  }

  get itemsArray(): FormArray {
    return this.invoiceForm.get('items') as FormArray;
  }

  loadData(): void {
    this.invoiceService.getAll().subscribe({
      next: (data) => {
        this.invoices.set(data);
        this.filteredInvoices.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
    this.customerService.getAll().subscribe(data => this.customers.set(data));
    this.productService.getAll().subscribe(data => this.products.set(data));
  }

  filterInvoices(): void {
    let result = this.invoices();
    if (this.activeFilter() !== 'all') {
      result = result.filter(inv => inv.status === this.activeFilter());
    }
    if (this.searchQuery) {
      const q = this.searchQuery.toLowerCase();
      result = result.filter(inv =>
        inv.invoiceNumber.toLowerCase().includes(q) ||
        this.getCustomerName(inv).toLowerCase().includes(q)
      );
    }
    this.filteredInvoices.set(result);
  }

  setFilter(filter: string): void {
    this.activeFilter.set(filter);
    this.filterInvoices();
  }

  addItem(): void {
    this.itemsArray.push(this.createItem());
  }

  removeItem(i: number): void {
    if (this.itemsArray.length > 1) this.itemsArray.removeAt(i);
  }

  calcAmount(i: number): void {
    const item = this.itemsArray.at(i);
    const qty = item.get('quantity')?.value || 0;
    const rate = item.get('rate')?.value || 0;
    item.get('amount')?.setValue(qty * rate, { emitEvent: false });
  }

  onProductChange(i: number): void {
    const item = this.itemsArray.at(i);
    const productId = item.get('product')?.value;
    const product = this.products().find(p => p._id === productId);
    if (product) {
      item.get('description')?.setValue(product.description || product.name);
      item.get('rate')?.setValue(product.price);
      item.get('taxRate')?.setValue(product.taxRate || 0);
      this.calcAmount(i);
    }
  }

  subtotal(): number {
    return this.itemsArray.controls.reduce((sum, item) => sum + (item.get('amount')?.value || 0), 0);
  }

  taxAmount(): number {
    return this.itemsArray.controls.reduce((sum, item) => {
      const amount = item.get('amount')?.value || 0;
      const taxRate = item.get('taxRate')?.value || 0;
      return sum + (amount * taxRate / 100);
    }, 0);
  }

  grandTotal(): number {
    const discount = this.invoiceForm.get('discount')?.value || 0;
    return this.subtotal() + this.taxAmount() - discount;
  }

  openCreateModal(): void {
    this.editingInvoice.set(null);
    this.initForm();
    this.showModal.set(true);
  }

  openEditModal(inv: Invoice): void {
    this.editingInvoice.set(inv);
    this.invoiceForm = this.fb.group({
      customer: [(inv.customer as any)?._id || inv.customer, Validators.required],
      invoiceDate: [new Date(inv.invoiceDate).toISOString().split('T')[0], Validators.required],
      dueDate: [new Date(inv.dueDate).toISOString().split('T')[0], Validators.required],
      status: [inv.status],
      discount: [inv.discount],
      notes: [inv.notes || ''],
      items: this.fb.array(inv.items.map(item => this.fb.group({
        product: [(item.product as any)?._id || item.product || ''],
        description: [item.description, Validators.required],
        quantity: [item.quantity],
        rate: [item.rate],
        taxRate: [item.taxRate || 0],
        amount: [item.amount]
      })))
    });
    this.showModal.set(true);
  }

  closeModal(): void {
    this.showModal.set(false);
    this.editingInvoice.set(null);
  }

  saveInvoice(): void {
    if (this.invoiceForm.invalid) { this.invoiceForm.markAllAsTouched(); return; }
    this.saving.set(true);

    const data = {
      ...this.invoiceForm.value,
      taxRate: 0,
      items: this.invoiceForm.value.items.map((item: any) => ({
        ...item,
        product: item.product || null
      })),
      subtotal: this.subtotal(),
      taxAmount: this.taxAmount(),
      total: this.grandTotal(),
    };

    const obs = this.editingInvoice()
      ? this.invoiceService.update(this.editingInvoice()!._id, data)
      : this.invoiceService.create(data);

    obs.subscribe({
      next: (saved) => {
        if (this.editingInvoice()) {
          this.invoices.update(list => list.map(inv => inv._id === saved._id ? saved : inv));
        } else {
          this.invoices.update(list => [saved, ...list]);
        }
        this.filterInvoices();
        this.closeModal();
        this.saving.set(false);
      },
      error: () => this.saving.set(false)
    });
  }

  download(inv: Invoice): void {
    this.invoiceService.downloadPdf(inv);
  }

  exportCsv(): void {
    const rows = [['Invoice #', 'Client', 'Date', 'Due Date', 'Amount', 'Status']];
    this.filteredInvoices().forEach(inv => {
      rows.push([inv.invoiceNumber, this.getCustomerName(inv), inv.invoiceDate, inv.dueDate, inv.total.toString(), inv.status]);
    });
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'invoices.csv'; a.click();
    URL.revokeObjectURL(url);
  }

  getCustomerName(inv: Invoice): string {
    return typeof inv.customer === 'object' ? (inv.customer as any).name : '';
  }

  get paidInvoices() { return signal(this.invoices().filter(i => i.status === 'paid')); }
  get pendingInvoices() { return signal(this.invoices().filter(i => i.status === 'pending')); }
  get overdueInvoices() { return signal(this.invoices().filter(i => i.status === 'overdue')); }
  get totalPaid() { return signal(this.invoices().filter(i => i.status === 'paid').reduce((s, i) => s + i.total, 0)); }
  get totalPending() { return signal(this.invoices().filter(i => i.status === 'pending').reduce((s, i) => s + i.total, 0)); }
  get totalOverdue() { return signal(this.invoices().filter(i => i.status === 'overdue').reduce((s, i) => s + i.total, 0)); }
  get avgInvoice() { return signal(this.invoices().length ? this.invoices().reduce((s, i) => s + i.total, 0) / this.invoices().length : 0); }
}
