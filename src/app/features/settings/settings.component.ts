import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';

@Component({
    selector: 'app-settings',
    imports: [CommonModule, ReactiveFormsModule],
    template: `
    <div class="page-header">
      <h1>Settings</h1>
      <p class="subtitle">Professional Invoice Management System</p>
    </div>

    <div class="page-content">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px">
        <!-- Business Profile -->
        <div class="card">
          <div class="card-body">
            <div class="section-title" style="margin-bottom:24px">
              <span class="material-icons">business</span>
              Business Profile
            </div>
            <div *ngIf="successMsg()" class="alert alert-success">
              <span class="material-icons" style="font-size:18px">check_circle</span>
              {{ successMsg() }}
            </div>
            <form [formGroup]="profileForm" (ngSubmit)="saveProfile()">
              <div class="form-group">
                <label class="form-label">Your Name</label>
                <input type="text" formControlName="name" class="form-control" placeholder="Your full name">
              </div>
              <div class="form-group">
                <label class="form-label">Business Name</label>
                <input type="text" formControlName="businessName" class="form-control" placeholder="Your Business Name">
              </div>
              <div class="form-group">
                <label class="form-label">Business Email</label>
                <input type="email" formControlName="businessEmail" class="form-control" placeholder="business@example.com">
              </div>
              <div class="form-group">
                <label class="form-label">Business Phone</label>
                <input type="text" formControlName="businessPhone" class="form-control" placeholder="9876543210">
              </div>
              <div class="form-group">
                <label class="form-label">Business Address</label>
                <textarea formControlName="businessAddress" class="form-control" rows="3" placeholder="Full business address..."></textarea>
              </div>
              <button type="submit" class="btn btn-primary" [disabled]="saving()">
                <span class="material-icons">save</span>
                {{ saving() ? 'Saving...' : 'Save Profile' }}
              </button>
            </form>
          </div>
        </div>

        <!-- Invoice Settings -->
        <div class="card">
          <div class="card-body">
            <div class="section-title" style="margin-bottom:24px">
              <span class="material-icons">receipt_long</span>
              Invoice Settings
            </div>
            <form [formGroup]="invoiceSettingsForm" (ngSubmit)="saveInvoiceSettings()">
              <div class="form-group">
                <label class="form-label">Invoice Number Prefix</label>
                <input type="text" formControlName="invoicePrefix" class="form-control" placeholder="INV">
                <div style="font-size:12px;color:var(--text-muted);margin-top:4px">
                  Preview: {{ invoiceSettingsForm.get('invoicePrefix')?.value || 'INV' }}-0001
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">Currency</label>
                <select formControlName="currency" class="form-control">
                  <option value="INR">INR - Indian Rupee (₹)</option>
                  <option value="USD">USD - US Dollar ($)</option>
                  <option value="EUR">EUR - Euro (€)</option>
                  <option value="GBP">GBP - British Pound (£)</option>
                </select>
              </div>
              <button type="submit" class="btn btn-primary" [disabled]="saving()">
                <span class="material-icons">save</span>
                {{ saving() ? 'Saving...' : 'Save Settings' }}
              </button>
            </form>
          </div>
        </div>
      </div>

      <!-- Account Info -->
      <div class="card mt-24">
        <div class="card-body">
          <div class="section-title" style="margin-bottom:20px">
            <span class="material-icons">account_circle</span>
            Account Information
          </div>
          <div style="display:flex;align-items:center;gap:20px">
            <div class="avatar" style="width:64px;height:64px;font-size:22px;background:var(--gradient)">
              {{ getInitials(authService.currentUser()?.name || '') }}
            </div>
            <div>
              <div style="font-size:18px;font-weight:700">{{ authService.currentUser()?.name }}</div>
              <div style="color:var(--text-secondary)">{{ authService.currentUser()?.email }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class SettingsComponent implements OnInit {
    profileForm!: FormGroup;
    invoiceSettingsForm!: FormGroup;
    saving = signal(false);
    successMsg = signal('');

    constructor(public authService: AuthService, private fb: FormBuilder) { }

    ngOnInit(): void {
        this.authService.getProfile().subscribe({
            next: (user) => {
                this.profileForm = this.fb.group({
                    name: [user.name || ''],
                    businessName: [user.businessName || ''],
                    businessEmail: [user.businessEmail || ''],
                    businessPhone: [user.businessPhone || ''],
                    businessAddress: [user.businessAddress || ''],
                });
                this.invoiceSettingsForm = this.fb.group({
                    invoicePrefix: [user.invoicePrefix || 'INV'],
                    currency: [user.currency || 'INR'],
                });
            },
            error: () => {
                const user = this.authService.currentUser();
                this.profileForm = this.fb.group({ name: [user?.name || ''], businessName: [''], businessEmail: [''], businessPhone: [''], businessAddress: [''] });
                this.invoiceSettingsForm = this.fb.group({ invoicePrefix: ['INV'], currency: ['INR'] });
            }
        });
    }

    saveProfile(): void {
        this.saving.set(true);
        this.authService.updateProfile(this.profileForm.value).subscribe({
            next: () => { this.successMsg.set('Profile saved successfully!'); this.saving.set(false); setTimeout(() => this.successMsg.set(''), 3000); },
            error: () => this.saving.set(false)
        });
    }

    saveInvoiceSettings(): void {
        this.saving.set(true);
        this.authService.updateProfile(this.invoiceSettingsForm.value).subscribe({
            next: () => { this.successMsg.set('Invoice settings saved!'); this.saving.set(false); setTimeout(() => this.successMsg.set(''), 3000); },
            error: () => this.saving.set(false)
        });
    }

    getInitials(name: string): string {
        return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    }
}
