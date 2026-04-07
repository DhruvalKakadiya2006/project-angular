import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  FormsModule,
} from '@angular/forms';
import { CustomerService } from '../../core/services/customer.service';
import { InvoiceService } from '../../core/services/invoice.service';
import { Customer } from '../../core/models/customer.model';
import { Invoice } from '../../core/models/invoice.model';

@Component({
  selector: 'app-customers',
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  template: `
    <div class="page-header">
      <h1>Customers</h1>
      <p class="subtitle">Professional Invoice Management System</p>
    </div>

    <div class="page-content">
      <!-- Stats -->
      <div class="stats-grid">
        <div class="stat-card purple">
          <div class="stat-icon"><span class="material-icons">people</span></div>
          <div class="stat-value">{{ customers().length }}</div>
          <div class="stat-label">Total Customers</div>
          <div class="stat-sub">{{ customers().length }} active, 0 inactive</div>
        </div>
        <div class="stat-card green">
          <div class="stat-icon"><span class="material-icons">receipt_long</span></div>
          <div class="stat-value">{{ totalInvoices() }}</div>
          <div class="stat-label">Total Invoices</div>
          <div class="stat-sub">
            Avg.
            {{ customers().length ? (totalInvoices() / customers().length).toFixed(1) : 0 }} per
            customer
          </div>
        </div>
        <div class="stat-card orange">
          <div class="stat-icon"><span class="material-icons">currency_rupee</span></div>
          <div class="stat-value">₹{{ totalRevenue() | number: '1.0-0' }}</div>
          <div class="stat-label">Total Revenue</div>
          <div class="stat-sub">From all customers</div>
        </div>
        <div class="stat-card pink">
          <div class="stat-icon"><span class="material-icons">trending_up</span></div>
          <div class="stat-value">₹{{ avgPerCustomer() | number: '1.0-0' }}</div>
          <div class="stat-label">Average per Customer</div>
          <div class="stat-sub">Revenue per customer</div>
        </div>
      </div>

      <!-- Customer List -->
      <div class="card">
        <div class="card-body">
          <div class="section-header">
            <div class="section-title">
              <span class="material-icons">people</span>
              Customer Management
            </div>
            <button class="btn btn-primary" (click)="openCreateModal()">
              <span class="material-icons">person_add</span> Add New Customer
            </button>
          </div>

          <div style="margin-bottom:16px">
            <div class="search-box">
              <span class="material-icons">search</span>
              <input
                type="text"
                placeholder="Search customers..."
                [(ngModel)]="searchQuery"
                (ngModelChange)="filterCustomers()"
                [ngModelOptions]="{ standalone: true }"
              />
            </div>
          </div>

          <div class="loading-spinner" *ngIf="loading()"><div class="spinner"></div></div>

          <div class="table-container" *ngIf="!loading()">
            <table *ngIf="filteredCustomers().length > 0">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Contact</th>
                  <th>Company</th>
                  <th>Invoices</th>
                  <th>Total Amount</th>
                  <th>Last Invoice</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let c of filteredCustomers()">
                  <td>
                    <div style="display:flex;align-items:center;gap:10px">
                      <div class="avatar" [style.background]="getAvatarColor(c.name)">
                        {{ getInitials(c.name) }}
                      </div>
                      <div>
                        <div style="font-weight:600">{{ c.name }}</div>
                        <div style="font-size:12px;color:var(--primary)">{{ c.email }}</div>
                      </div>
                    </div>
                  </td>
                  <td>{{ c.phone || 'N/A' }}</td>
                  <td>{{ c.company || 'N/A' }}</td>
                  <td>{{ getCustomerInvoiceCount(c._id) }}</td>
                  <td>
                    <div style="color:var(--green);font-weight:600">
                      ₹{{ getCustomerRevenue(c._id) | number: '1.0-0' }}
                    </div>
                    <div style="font-size:11px;color:var(--text-muted)">
                      ₹{{ getCustomerRevenue(c._id) | number: '1.0-0' }} paid
                    </div>
                  </td>
                  <td>{{ getLastInvoiceDate(c._id) }}</td>
                  <td>
                    <div style="display:flex;gap:6px">
                      <button
                        class="btn-icon btn-icon-edit"
                        title="Edit"
                        (click)="openEditModal(c)"
                      >
                        <span class="material-icons">edit</span>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
            <div class="empty-state" *ngIf="filteredCustomers().length === 0">
              <span class="material-icons">people</span>
              <p>No customers found</p>
              <button class="btn btn-primary" (click)="openCreateModal()">
                <span class="material-icons">person_add</span> Add Customer
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Customer Modal -->
    <div class="modal-overlay" *ngIf="showModal()" (click)="closeModal()">
      <div class="modal" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h2>{{ editingCustomer() ? 'Edit Customer' : 'Add New Customer' }}</h2>
          <button class="modal-close" (click)="closeModal()">
            <span class="material-icons">close</span>
          </button>
        </div>
        <div class="modal-body">
          <form [formGroup]="customerForm">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Full Name <span class="required">*</span></label>
                <input
                  type="text"
                  formControlName="name"
                  class="form-control"
                  placeholder="John Doe"
                  [class.is-invalid]="
                    customerForm.get('name')?.invalid && customerForm.get('name')?.touched
                  "
                />
              </div>
              <div class="form-group">
                <label class="form-label">Email <span class="required">*</span></label>
                <input
                  type="email"
                  formControlName="email"
                  class="form-control"
                  placeholder="john@example.com"
                  [class.is-invalid]="
                    customerForm.get('email')?.invalid && customerForm.get('email')?.touched
                  "
                />
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Phone</label>
                <input
                  type="text"
                  formControlName="phone"
                  class="form-control"
                  placeholder="9876543210"
                />
              </div>
              <div class="form-group">
                <label class="form-label">Company</label>
                <input
                  type="text"
                  formControlName="company"
                  class="form-control"
                  placeholder="Company Name"
                />
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Address</label>
              <input
                type="text"
                formControlName="address"
                class="form-control"
                placeholder="Street address"
              />
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">City</label>
                <input type="text" formControlName="city" class="form-control" placeholder="City" />
              </div>
              <div class="form-group">
                <label class="form-label">GSTIN</label>
                <input
                  type="text"
                  formControlName="gstin"
                  class="form-control"
                  placeholder="GST Number"
                />
              </div>
            </div>
          </form>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" (click)="closeModal()">Cancel</button>
          <button class="btn btn-primary" (click)="saveCustomer()" [disabled]="saving()">
            {{ saving() ? 'Saving...' : editingCustomer() ? 'Update Customer' : 'Add Customer' }}
          </button>
        </div>
      </div>
    </div>
  `,
})
export class CustomersComponent implements OnInit {
  customers = signal<Customer[]>([]);
  filteredCustomers = signal<Customer[]>([]);
  invoices = signal<Invoice[]>([]);
  loading = signal(true);
  showModal = signal(false);
  saving = signal(false);
  editingCustomer = signal<Customer | null>(null);
  searchQuery = '';
  customerForm!: FormGroup;

  constructor(
    private fb: FormBuilder,
    private customerService: CustomerService,
    private invoiceService: InvoiceService,
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.customerService.getAll().subscribe({
      next: (data) => {
        this.customers.set(data);
        this.filteredCustomers.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
    this.invoiceService.getAll().subscribe((data) => this.invoices.set(data));
  }

  initForm(c?: Customer): void {
    this.customerForm = this.fb.group({
      name: [c?.name || '', Validators.required],
      email: [c?.email || '', [Validators.required, Validators.email]],
      phone: [c?.phone || ''],
      company: [c?.company || ''],
      address: [c?.address || ''],
      city: [c?.city || ''],
      gstin: [c?.gstin || ''],
    });
  }

  filterCustomers(): void {
    if (!this.searchQuery) {
      this.filteredCustomers.set(this.customers());
      return;
    }
    const q = this.searchQuery.toLowerCase();
    this.filteredCustomers.set(
      this.customers().filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          (c.company || '').toLowerCase().includes(q),
      ),
    );
  }

  openCreateModal(): void {
    this.editingCustomer.set(null);
    this.initForm();
    this.showModal.set(true);
  }

  openEditModal(c: Customer): void {
    this.editingCustomer.set(c);
    this.initForm(c);
    this.showModal.set(true);
  }

  closeModal(): void {
    this.showModal.set(false);
    this.editingCustomer.set(null);
  }

  saveCustomer(): void {
    if (this.customerForm.invalid) {
      this.customerForm.markAllAsTouched();
      return;
    }
    this.saving.set(true);

    const obs = this.editingCustomer()
      ? this.customerService.update(this.editingCustomer()!._id, this.customerForm.value)
      : this.customerService.create(this.customerForm.value);

    obs.subscribe({
      next: (saved) => {
        if (this.editingCustomer()) {
          this.customers.update((list) => list.map((c) => (c._id === saved._id ? saved : c)));
        } else {
          this.customers.update((list) => [saved, ...list]);
        }
        this.filterCustomers();
        this.closeModal();
        this.saving.set(false);
      },
      error: () => this.saving.set(false),
    });
  }

  getCustomerInvoiceCount(id: string): number {
    return this.invoices().filter((inv) => {
      const cust = inv.customer as any;
      return (cust?._id || cust) === id;
    }).length;
  }

  getCustomerRevenue(id: string): number {
    return this.invoices()
      .filter((inv) => {
        const cust = inv.customer as any;
        return (cust?._id || cust) === id && inv.status === 'paid';
      })
      .reduce((sum, inv) => sum + inv.total, 0);
  }

  getLastInvoiceDate(id: string): string {
    const invs = this.invoices().filter((inv) => {
      const cust = inv.customer as any;
      return (cust?._id || cust) === id;
    });
    if (!invs.length) return 'N/A';
    const latest = invs.sort(
      (a, b) => new Date(b.invoiceDate).getTime() - new Date(a.invoiceDate).getTime(),
    )[0];
    return new Date(latest.invoiceDate).toLocaleDateString('en-IN', {
      month: 'numeric',
      day: 'numeric',
      year: 'numeric',
    });
  }

  totalInvoices(): number {
    return this.invoices().length;
  }
  totalRevenue(): number {
    return this.invoices()
      .filter((i) => i.status === 'paid')
      .reduce((s, i) => s + i.total, 0);
  }
  avgPerCustomer(): number {
    return this.customers().length ? this.totalRevenue() / this.customers().length : 0;
  }

  getInitials(name: string): string {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  }

  getAvatarColor(name: string): string {
    const colors = ['#1A3263', '#547792', '#FAB95B', '#E8E2DB'];
    return colors[name.charCodeAt(0) % colors.length];
  }
}
