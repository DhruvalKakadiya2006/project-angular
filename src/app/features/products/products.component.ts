import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { Product } from '../../core/models/product.model';

@Component({
    selector: 'app-products',
    imports: [CommonModule, ReactiveFormsModule, FormsModule],
    template: `
    <div class="page-header">
      <h1>Products</h1>
      <p class="subtitle">Professional Invoice Management System</p>
    </div>

    <div class="page-content">
      <div class="card">
        <div class="card-body">
          <div class="section-header">
            <div class="section-title">
              <span class="material-icons">inventory_2</span>
              Product & Service Catalog
            </div>
            <button class="btn btn-primary" (click)="openCreateModal()">
              <span class="material-icons">add</span> Add Product
            </button>
          </div>

          <div style="margin-bottom:16px">
            <div class="search-box">
              <span class="material-icons">search</span>
              <input type="text" placeholder="Search products..." [(ngModel)]="searchQuery" (ngModelChange)="filterProducts()" [ngModelOptions]="{standalone: true}">
            </div>
          </div>

          <div class="loading-spinner" *ngIf="loading()"><div class="spinner"></div></div>

          <div class="table-container" *ngIf="!loading()">
            <table *ngIf="filteredProducts().length > 0">
              <thead>
                <tr>
                  <th>Product/Service</th>
                  <th>Description</th>
                  <th>Unit</th>
                  <th>Price (₹)</th>
                  <th>Tax Rate</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let p of filteredProducts()">
                  <td>
                    <div style="display:flex;align-items:center;gap:10px">
                      <div class="avatar" style="background:var(--primary);font-size:11px">
                        {{ getInitials(p.name) }}
                      </div>
                      <strong>{{ p.name }}</strong>
                    </div>
                  </td>
                  <td style="color:var(--text-secondary);max-width:200px">{{ p.description || '—' }}</td>
                  <td>{{ p.unit || 'piece' }}</td>
                  <td><strong>₹{{ p.price | number:'1.2-2' }}</strong></td>
                  <td>{{ p.taxRate || 0 }}%</td>
                  <td>
                    <div style="display:flex;gap:6px">
                      <button class="btn-icon btn-icon-edit" title="Edit" (click)="openEditModal(p)"><span class="material-icons">edit</span></button>
                      <button class="btn-icon btn-icon-delete" title="Delete" (click)="deleteProduct(p._id)"><span class="material-icons">delete</span></button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
            <div class="empty-state" *ngIf="filteredProducts().length === 0">
              <span class="material-icons">inventory_2</span>
              <p>No products found</p>
              <button class="btn btn-primary" (click)="openCreateModal()">
                <span class="material-icons">add</span> Add Product
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Product Modal -->
    <div class="modal-overlay" *ngIf="showModal()" (click)="closeModal()">
      <div class="modal" (click)="$event.stopPropagation()" style="max-width:560px">
        <div class="modal-header">
          <h2>{{ editingProduct() ? 'Edit Product' : 'Add New Product' }}</h2>
          <button class="modal-close" (click)="closeModal()"><span class="material-icons">close</span></button>
        </div>
        <div class="modal-body">
          <form [formGroup]="productForm">
            <div class="form-group">
              <label class="form-label">Product/Service Name <span class="required">*</span></label>
              <input type="text" formControlName="name" class="form-control" placeholder="e.g. Web Development"
                [class.is-invalid]="productForm.get('name')?.invalid && productForm.get('name')?.touched">
            </div>
            <div class="form-group">
              <label class="form-label">Description</label>
              <textarea formControlName="description" class="form-control" rows="2" placeholder="Brief description..."></textarea>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Price (₹) <span class="required">*</span></label>
                <input type="number" formControlName="price" min="0" class="form-control" placeholder="0.00"
                  [class.is-invalid]="productForm.get('price')?.invalid && productForm.get('price')?.touched">
              </div>
              <div class="form-group">
                <label class="form-label">Unit</label>
                <select formControlName="unit" class="form-control">
                  <option value="piece">Piece</option>
                  <option value="hour">Hour</option>
                  <option value="day">Day</option>
                  <option value="month">Month</option>
                  <option value="kg">Kg</option>
                  <option value="liter">Liter</option>
                  <option value="service">Service</option>
                </select>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Tax Rate (%)</label>
                <input type="number" formControlName="taxRate" min="0" max="100" class="form-control" placeholder="18">
              </div>
              <div class="form-group">
                <label class="form-label">HSN/SAC Code</label>
                <input type="text" formControlName="hsnCode" class="form-control" placeholder="998314">
              </div>
            </div>
          </form>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" (click)="closeModal()">Cancel</button>
          <button class="btn btn-primary" (click)="saveProduct()" [disabled]="saving()">
            {{ saving() ? 'Saving...' : (editingProduct() ? 'Update Product' : 'Add Product') }}
          </button>
        </div>
      </div>
    </div>
  `
})
export class ProductsComponent implements OnInit {
    products = signal<Product[]>([]);
    filteredProducts = signal<Product[]>([]);
    loading = signal(true);
    showModal = signal(false);
    saving = signal(false);
    editingProduct = signal<Product | null>(null);
    searchQuery = '';
    productForm!: FormGroup;

    constructor(private fb: FormBuilder, private productService: ProductService) { }

    ngOnInit(): void {
        this.initForm();
        this.productService.getAll().subscribe({
            next: (data) => { this.products.set(data); this.filteredProducts.set(data); this.loading.set(false); },
            error: () => this.loading.set(false)
        });
    }

    initForm(p?: Product): void {
        this.productForm = this.fb.group({
            name: [p?.name || '', Validators.required],
            description: [p?.description || ''],
            price: [p?.price || 0, [Validators.required, Validators.min(0)]],
            unit: [p?.unit || 'piece'],
            taxRate: [p?.taxRate || 0],
            hsnCode: [p?.hsnCode || ''],
        });
    }

    filterProducts(): void {
        if (!this.searchQuery) { this.filteredProducts.set(this.products()); return; }
        const q = this.searchQuery.toLowerCase();
        this.filteredProducts.set(this.products().filter(p => p.name.toLowerCase().includes(q) || (p.description || '').toLowerCase().includes(q)));
    }

    openCreateModal(): void { this.editingProduct.set(null); this.initForm(); this.showModal.set(true); }
    openEditModal(p: Product): void { this.editingProduct.set(p); this.initForm(p); this.showModal.set(true); }
    closeModal(): void { this.showModal.set(false); this.editingProduct.set(null); }

    saveProduct(): void {
        if (this.productForm.invalid) { this.productForm.markAllAsTouched(); return; }
        this.saving.set(true);
        const obs = this.editingProduct()
            ? this.productService.update(this.editingProduct()!._id, this.productForm.value)
            : this.productService.create(this.productForm.value);
        obs.subscribe({
            next: (saved) => {
                if (this.editingProduct()) {
                    this.products.update(list => list.map(p => p._id === saved._id ? saved : p));
                } else {
                    this.products.update(list => [saved, ...list]);
                }
                this.filterProducts();
                this.closeModal();
                this.saving.set(false);
            },
            error: () => this.saving.set(false)
        });
    }

    deleteProduct(id: string): void {
        if (!confirm('Delete this product?')) return;
        this.productService.delete(id).subscribe(() => {
            this.products.update(list => list.filter(p => p._id !== id));
            this.filterProducts();
        });
    }

    getInitials(name: string): string {
        return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    }
}
