import { Component, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-login',
    imports: [ReactiveFormsModule, CommonModule, RouterLink],
    template: `
    <div class="auth-page">
      <div class="auth-card">
        <div class="auth-logo">
          <div class="logo-title">InvoicePro</div>
          <div class="logo-sub">Professional Invoicing</div>
        </div>
        <h2 class="auth-title">Welcome back</h2>
        <p class="auth-subtitle">Sign in to your account to continue</p>

        <div *ngIf="error()" class="alert alert-error">
          <span class="material-icons" style="font-size:18px">error_outline</span>
          {{ error() }}
        </div>

        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label class="form-label">Email Address</label>
            <input type="email" formControlName="email" class="form-control"
              [class.is-invalid]="form.get('email')?.invalid && form.get('email')?.touched"
              placeholder="you@example.com">
            <div class="form-error" *ngIf="form.get('email')?.invalid && form.get('email')?.touched">
              Valid email is required
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Password</label>
            <input type="password" formControlName="password" class="form-control"
              [class.is-invalid]="form.get('password')?.invalid && form.get('password')?.touched"
              placeholder="••••••••">
            <div class="form-error" *ngIf="form.get('password')?.invalid && form.get('password')?.touched">
              Password is required
            </div>
          </div>
          <button type="submit" class="btn btn-primary w-full" style="justify-content:center;padding:12px"
            [disabled]="loading()">
            <span class="material-icons" *ngIf="!loading()">login</span>
            <span *ngIf="loading()">Signing in...</span>
            <span *ngIf="!loading()">Sign In</span>
          </button>
        </form>

        <div class="auth-link">
          Don't have an account? <a routerLink="/auth/register">Create one</a>
        </div>
      </div>
    </div>
  `
})
export class LoginComponent {
    form: FormGroup;
    loading = signal(false);
    error = signal('');

    constructor(private fb: FormBuilder, private authService: AuthService, private router: Router) {
        this.form = this.fb.group({
            email: ['', [Validators.required, Validators.email]],
            password: ['', Validators.required],
        });
    }

    onSubmit(): void {
        if (this.form.invalid) { this.form.markAllAsTouched(); return; }
        this.loading.set(true);
        this.error.set('');

        this.authService.login(this.form.value).subscribe({
            next: () => this.router.navigate(['/dashboard']),
            error: (err) => {
                this.error.set(err.error?.message || 'Login failed. Please try again.');
                this.loading.set(false);
            }
        });
    }
}
