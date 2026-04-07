import { Component, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-register',
    imports: [ReactiveFormsModule, CommonModule, RouterLink],
    template: `
    <div class="auth-page">
      <div class="auth-card">
        <div class="auth-logo">
          <div class="logo-title">InvoicePro</div>
          <div class="logo-sub">Professional Invoicing</div>
        </div>
        <h2 class="auth-title">Create your account</h2>
        <p class="auth-subtitle">Start managing invoices professionally</p>

        <div *ngIf="error()" class="alert alert-error">
          <span class="material-icons" style="font-size:18px">error_outline</span>
          {{ error() }}
        </div>

        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label class="form-label">Full Name</label>
            <input type="text" formControlName="name" class="form-control"
              [class.is-invalid]="form.get('name')?.invalid && form.get('name')?.touched"
              placeholder="John Doe">
            <div class="form-error" *ngIf="form.get('name')?.invalid && form.get('name')?.touched">Name is required</div>
          </div>
          <div class="form-group">
            <label class="form-label">Email Address</label>
            <input type="email" formControlName="email" class="form-control"
              [class.is-invalid]="form.get('email')?.invalid && form.get('email')?.touched"
              placeholder="you@example.com">
            <div class="form-error" *ngIf="form.get('email')?.invalid && form.get('email')?.touched">Valid email is required</div>
          </div>
          <div class="form-group">
            <label class="form-label">Password</label>
            <input type="password" formControlName="password" class="form-control"
              [class.is-invalid]="form.get('password')?.invalid && form.get('password')?.touched"
              placeholder="Min. 6 characters">
            <div class="form-error" *ngIf="form.get('password')?.invalid && form.get('password')?.touched">Password must be at least 6 characters</div>
          </div>
          <button type="submit" class="btn btn-primary w-full" style="justify-content:center;padding:12px"
            [disabled]="loading()">
            <span class="material-icons" *ngIf="!loading()">person_add</span>
            <span *ngIf="loading()">Creating account...</span>
            <span *ngIf="!loading()">Create Account</span>
          </button>
        </form>

        <div class="auth-link">
          Already have an account? <a routerLink="/auth/login">Sign in</a>
        </div>
      </div>
    </div>
  `
})
export class RegisterComponent {
    form: FormGroup;
    loading = signal(false);
    error = signal('');

    constructor(private fb: FormBuilder, private authService: AuthService, private router: Router) {
        this.form = this.fb.group({
            name: ['', Validators.required],
            email: ['', [Validators.required, Validators.email]],
            password: ['', [Validators.required, Validators.minLength(6)]],
        });
    }

    onSubmit(): void {
        if (this.form.invalid) { this.form.markAllAsTouched(); return; }
        this.loading.set(true);
        this.error.set('');

        this.authService.register(this.form.value).subscribe({
            next: () => this.router.navigate(['/dashboard']),
            error: (err) => {
                this.error.set(err.error?.message || 'Registration failed. Please try again.');
                this.loading.set(false);
            }
        });
    }
}
