export interface AnalyticsSummary {
    totalInvoices: number;
    totalRevenue: number;
    totalPending: number;
    totalOverdue: number;
    totalCustomers: number;
    paidCount: number;
    pendingCount: number;
    overdueCount: number;
    monthlyRevenue: { month: string; revenue: number }[];
}
