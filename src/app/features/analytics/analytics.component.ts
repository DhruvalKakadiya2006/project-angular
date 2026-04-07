import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AnalyticsService } from '../../core/services/analytics.service';
import { AnalyticsSummary } from '../../core/models/analytics.model';

@Component({
  selector: 'app-analytics',
  imports: [CommonModule],
  template: `
    <div class="page-header">
      <h1>Analytics</h1>
      <p class="subtitle">Professional Invoice Management System</p>
    </div>

    <div class="page-content">
      <div class="loading-spinner" *ngIf="loading()"><div class="spinner"></div></div>

      <ng-container *ngIf="!loading() && stats()">
        <!-- Overview Stats -->
        <div class="stats-grid">
          <div class="stat-card green">
            <div class="stat-icon"><span class="material-icons">payments</span></div>
            <div class="stat-value">₹{{ stats()!.totalRevenue | number: '1.0-0' }}</div>
            <div class="stat-label">Total Revenue</div>
            <div class="stat-sub">{{ stats()!.paidCount }} paid invoices</div>
          </div>
          <div class="stat-card orange">
            <div class="stat-icon"><span class="material-icons">pending_actions</span></div>
            <div class="stat-value">₹{{ stats()!.totalPending | number: '1.0-0' }}</div>
            <div class="stat-label">Pending Amount</div>
            <div class="stat-sub">{{ stats()!.pendingCount }} invoices</div>
          </div>
          <div class="stat-card pink">
            <div class="stat-icon"><span class="material-icons">warning_amber</span></div>
            <div class="stat-value">₹{{ stats()!.totalOverdue | number: '1.0-0' }}</div>
            <div class="stat-label">Overdue Amount</div>
            <div class="stat-sub">{{ stats()!.overdueCount }} invoices</div>
          </div>
          <div class="stat-card purple">
            <div class="stat-icon"><span class="material-icons">people</span></div>
            <div class="stat-value">{{ stats()!.totalCustomers }}</div>
            <div class="stat-label">Total Customers</div>
            <div class="stat-sub">Active clients</div>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:2fr 1fr;gap:20px">
          <!-- Monthly Revenue Chart -->
          <div class="card">
            <div class="card-body">
              <div class="section-title" style="margin-bottom:24px">
                <span class="material-icons">bar_chart</span>
                Monthly Revenue (Last 6 Months)
              </div>
              <div
                style="display:flex;align-items:flex-end;gap:12px;height:200px;padding-bottom:8px"
              >
                <ng-container *ngFor="let m of stats()!.monthlyRevenue">
                  <div
                    style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;height:100%"
                  >
                    <div style="flex:1;display:flex;align-items:flex-end;width:100%">
                      <div
                        [style.height.%]="getBarHeight(m.revenue)"
                        style="width:100%;background:var(--gradient);border-radius:6px 6px 0 0;min-height:4px;transition:height 0.5s ease"
                      ></div>
                    </div>
                    <div style="font-size:11px;color:var(--text-muted);font-weight:500">
                      {{ m.month }}
                    </div>
                    <div style="font-size:10px;color:var(--primary);font-weight:600">
                      ₹{{ m.revenue | number: '1.0-0' }}
                    </div>
                  </div>
                </ng-container>
              </div>
            </div>
          </div>

          <!-- Invoice Status Breakdown -->
          <div class="card">
            <div class="card-body">
              <div class="section-title" style="margin-bottom:24px">
                <span class="material-icons">pie_chart</span>
                Invoice Status
              </div>
              <div style="display:flex;flex-direction:column;gap:16px">
                <div>
                  <div style="display:flex;justify-content:space-between;margin-bottom:6px">
                    <span style="font-size:13px;font-weight:600;color:#547792">Paid</span>
                    <span style="font-size:13px;font-weight:700">{{ stats()!.paidCount }}</span>
                  </div>
                  <div style="height:8px;background:#e5e7eb;border-radius:4px;overflow:hidden">
                    <div
                      [style.width.%]="getStatusPercent(stats()!.paidCount)"
                      style="height:100%;background:#547792;border-radius:4px;transition:width 0.5s ease"
                    ></div>
                  </div>
                </div>
                <div>
                  <div style="display:flex;justify-content:space-between;margin-bottom:6px">
                    <span style="font-size:13px;font-weight:600;color:#1A3263">Pending</span>
                    <span style="font-size:13px;font-weight:700">{{ stats()!.pendingCount }}</span>
                  </div>
                  <div style="height:8px;background:#e5e7eb;border-radius:4px;overflow:hidden">
                    <div
                      [style.width.%]="getStatusPercent(stats()!.pendingCount)"
                      style="height:100%;background:#FAB95B;border-radius:4px;transition:width 0.5s ease"
                    ></div>
                  </div>
                </div>
                <div>
                  <div style="display:flex;justify-content:space-between;margin-bottom:6px">
                    <span style="font-size:13px;font-weight:600;color:#1A3263">Overdue</span>
                    <span style="font-size:13px;font-weight:700">{{ stats()!.overdueCount }}</span>
                  </div>
                  <div style="height:8px;background:#e5e7eb;border-radius:4px;overflow:hidden">
                    <div
                      [style.width.%]="getStatusPercent(stats()!.overdueCount)"
                      style="height:100%;background:#1A3263;border-radius:4px;transition:width 0.5s ease"
                    ></div>
                  </div>
                </div>
                <div style="border-top:1px solid var(--border);padding-top:16px">
                  <div style="display:flex;justify-content:space-between">
                    <span style="font-size:13px;color:var(--text-secondary)">Total Invoices</span>
                    <span style="font-size:15px;font-weight:800;color:var(--primary)">{{
                      stats()!.totalInvoices
                    }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </ng-container>
    </div>
  `,
})
export class AnalyticsComponent implements OnInit {
  stats = signal<AnalyticsSummary | null>(null);
  loading = signal(true);

  constructor(private analyticsService: AnalyticsService) {}

  ngOnInit(): void {
    this.analyticsService.getSummary().subscribe({
      next: (data) => {
        this.stats.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  getBarHeight(revenue: number): number {
    const max = Math.max(...(this.stats()?.monthlyRevenue.map((m) => m.revenue) || [1]));
    return max > 0 ? (revenue / max) * 100 : 0;
  }

  getStatusPercent(count: number): number {
    const total = this.stats()?.totalInvoices || 1;
    return (count / total) * 100;
  }
}
