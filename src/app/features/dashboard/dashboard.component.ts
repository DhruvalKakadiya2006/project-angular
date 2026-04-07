import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AnalyticsService } from '../../core/services/analytics.service';
import { InvoiceService } from '../../core/services/invoice.service';
import { AnalyticsSummary } from '../../core/models/analytics.model';
import { Invoice } from '../../core/models/invoice.model';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, RouterLink],
  template: `
    <div class="page-header">
      <h1>Dashboard</h1>
      <p class="subtitle">Professional Invoice Management System</p>
    </div>

    <div class="page-content">
      <!-- Welcome Banner -->
      <div class="welcome-banner">
        <h2>Welcome to Your Dashboard</h2>
        <p>Here's an overview of your business performance and key metrics</p>
      </div>

      <!-- Stats Grid -->
      <div class="stats-grid" *ngIf="!loading()">
        <div class="stat-card purple">
          <div class="stat-icon"><span class="material-icons">receipt_long</span></div>
          <div class="stat-value">{{ stats()?.totalInvoices || 0 }}</div>
          <div class="stat-label">Total Invoices</div>
          <div class="stat-sub">↑ All time</div>
        </div>
        <div class="stat-card green">
          <div class="stat-icon"><span class="material-icons">trending_up</span></div>
          <div class="stat-value">₹{{ stats()?.totalRevenue || 0 | number: '1.0-0' }}</div>
          <div class="stat-label">Total Revenue</div>
          <div class="stat-sub">All-time revenue</div>
        </div>
        <div class="stat-card orange">
          <div class="stat-icon"><span class="material-icons">warning_amber</span></div>
          <div class="stat-value">₹{{ stats()?.totalOverdue || 0 | number: '1.0-0' }}</div>
          <div class="stat-label">Total Overdue</div>
          <div class="stat-sub">{{ stats()?.overdueCount || 0 }} invoices</div>
        </div>
        <div class="stat-card pink">
          <div class="stat-icon"><span class="material-icons">people</span></div>
          <div class="stat-value">{{ stats()?.totalCustomers || 0 }}</div>
          <div class="stat-label">Total Customers</div>
          <div class="stat-sub">{{ stats()?.totalCustomers || 0 }} active clients</div>
        </div>
      </div>

      <!-- Loading -->
      <div class="loading-spinner" *ngIf="loading()">
        <div class="spinner"></div>
      </div>

      <!-- Recent Invoices -->
      <div class="card" *ngIf="!loading()">
        <div class="card-body">
          <div class="section-header">
            <div class="section-title">
              <span class="material-icons">receipt</span>
              Recent Invoices
            </div>
            <a
              routerLink="/invoices"
              class="btn btn-secondary"
              style="font-size:13px;padding:7px 14px"
            >
              View All
            </a>
          </div>

          <div class="table-container">
            <table *ngIf="recentInvoices().length > 0">
              <thead>
                <tr>
                  <th>Invoice #</th>
                  <th>Client</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let inv of recentInvoices()">
                  <td>
                    <strong style="color:var(--primary)">{{ inv.invoiceNumber }}</strong>
                  </td>
                  <td>
                    <div style="display:flex;align-items:center;gap:10px">
                      <div class="avatar" [style.background]="getAvatarColor(getCustomerName(inv))">
                        {{ getInitials(getCustomerName(inv)) }}
                      </div>
                      {{ getCustomerName(inv) }}
                    </div>
                  </td>
                  <td>
                    <div>{{ inv.invoiceDate | date: 'M/d/yyyy' }}</div>
                    <div style="font-size:11px;color:var(--text-muted)">
                      {{ getTimeAgo(inv.invoiceDate) }}
                    </div>
                  </td>
                  <td>
                    <strong>₹{{ inv.total | number: '1.0-0' }}</strong>
                  </td>
                  <td>
                    <span class="badge" [ngClass]="'badge-' + inv.status">{{
                      inv.status | uppercase
                    }}</span>
                  </td>
                  <td>
                    <div style="display:flex;gap:6px">
                      <button
                        class="btn-icon btn-icon-download"
                        title="Download PDF"
                        (click)="download(inv)"
                      >
                        <span class="material-icons">picture_as_pdf</span>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
            <div class="empty-state" *ngIf="recentInvoices().length === 0">
              <span class="material-icons">receipt_long</span>
              <p>
                No invoices yet.
                <a routerLink="/invoices" style="color:var(--primary)">Create your first invoice</a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class DashboardComponent implements OnInit {
  stats = signal<AnalyticsSummary | null>(null);
  recentInvoices = signal<Invoice[]>([]);
  loading = signal(true);

  constructor(
    private analyticsService: AnalyticsService,
    private invoiceService: InvoiceService,
  ) {}

  ngOnInit(): void {
    this.analyticsService.getSummary().subscribe({
      next: (data) => this.stats.set(data),
      error: () => {},
    });

    this.invoiceService.getAll().subscribe({
      next: (invoices) => {
        this.recentInvoices.set(invoices.slice(0, 5));
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  getCustomerName(inv: Invoice): string {
    return typeof inv.customer === 'object' ? (inv.customer as any).name : '';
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
    const idx = name.charCodeAt(0) % colors.length;
    return colors[idx];
  }

  getTimeAgo(date: string): string {
    const diff = Date.now() - new Date(date).getTime();
    const days = Math.floor(diff / 86400000);
    if (days === 0) return 'Today';
    if (days === 1) return '1 day ago';
    if (days < 7) return `${days} days ago`;
    const weeks = Math.floor(days / 7);
    return `${weeks} week${weeks > 1 ? 's' : ''} ago`;
  }

  download(inv: Invoice): void {
    this.invoiceService.downloadPdf(inv);
  }
}
