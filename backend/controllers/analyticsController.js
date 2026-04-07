const Invoice = require('../models/Invoice');
const Customer = require('../models/Customer');

// @desc    Get dashboard analytics
// @route   GET /api/analytics/summary
const getSummary = async (req, res) => {
    try {
        const userId = req.user._id;

        const invoices = await Invoice.find({ user: userId });
        const customers = await Customer.find({ user: userId });

        const totalInvoices = invoices.length;
        const totalRevenue = invoices.filter(i => i.status === 'paid').reduce((sum, i) => sum + i.total, 0);
        const totalPending = invoices.filter(i => i.status === 'pending').reduce((sum, i) => sum + i.total, 0);
        const totalOverdue = invoices.filter(i => i.status === 'overdue').reduce((sum, i) => sum + i.total, 0);
        const totalCustomers = customers.filter(c => c.isActive).length;

        const paidCount = invoices.filter(i => i.status === 'paid').length;
        const pendingCount = invoices.filter(i => i.status === 'pending').length;
        const overdueCount = invoices.filter(i => i.status === 'overdue').length;

        // Monthly revenue for last 6 months
        const monthlyRevenue = [];
        for (let i = 5; i >= 0; i--) {
            const date = new Date();
            date.setMonth(date.getMonth() - i);
            const month = date.toLocaleString('default', { month: 'short' });
            const year = date.getFullYear();
            const monthInvoices = invoices.filter(inv => {
                const d = new Date(inv.invoiceDate);
                return d.getMonth() === date.getMonth() && d.getFullYear() === year && inv.status === 'paid';
            });
            monthlyRevenue.push({ month, revenue: monthInvoices.reduce((sum, inv) => sum + inv.total, 0) });
        }

        res.json({
            totalInvoices,
            totalRevenue,
            totalPending,
            totalOverdue,
            totalCustomers,
            paidCount,
            pendingCount,
            overdueCount,
            monthlyRevenue,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getSummary };
