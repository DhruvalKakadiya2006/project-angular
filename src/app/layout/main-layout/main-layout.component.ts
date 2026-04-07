import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-main-layout',
    imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
    template: `
    <div class="app-layout">
      <!-- Sidebar -->
      <aside class="sidebar">
        <div class="sidebar-logo">
          <div class="logo-title">InvoicePro</div>
          <div class="logo-subtitle">Professional Invoicing</div>
        </div>
        <nav class="sidebar-nav">
          <a routerLink="/dashboard" routerLinkActive="active" class="nav-item">
            <span class="material-icons">dashboard</span>
            Dashboard
          </a>
          <a routerLink="/invoices" routerLinkActive="active" class="nav-item">
            <span class="material-icons">receipt_long</span>
            Invoices
          </a>
          <a routerLink="/customers" routerLinkActive="active" class="nav-item">
            <span class="material-icons">people</span>
            Customers
          </a>
          <a routerLink="/products" routerLinkActive="active" class="nav-item">
            <span class="material-icons">inventory_2</span>
            Products
          </a>
          <a routerLink="/analytics" routerLinkActive="active" class="nav-item">
            <span class="material-icons">bar_chart</span>
            Analytics
          </a>
          <a routerLink="/settings" routerLinkActive="active" class="nav-item">
            <span class="material-icons">settings</span>
            Settings
          </a>
        </nav>
        <div class="sidebar-bottom">
          <button class="nav-item logout w-full" (click)="logout()" style="border:none;background:transparent;width:100%;text-align:left">
            <span class="material-icons">logout</span>
            Logout
          </button>
        </div>
      </aside>

      <!-- Main Content -->
      <main class="main-content">
        <router-outlet />
      </main>
    </div>
  `
})
export class MainLayoutComponent {
    constructor(private authService: AuthService) { }

    logout(): void {
        this.authService.logout();
    }
}
