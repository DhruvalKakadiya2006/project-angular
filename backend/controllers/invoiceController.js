const Invoice = require('../models/Invoice');
const Customer = require('../models/Customer');

// @desc    Get all invoices
// @route   GET /api/invoices
const getInvoices = async (req, res) => {
    try {
        const { status, search } = req.query;
        let query = { user: req.user._id };

        if (status && status !== 'all') {
            query.status = status;
        }

        const invoices = await Invoice.find(query)
            .populate('customer', 'name email company')
            .sort({ createdAt: -1 });

        let result = invoices;
        if (search) {
            const s = search.toLowerCase();
            result = invoices.filter(inv =>
                inv.invoiceNumber.toLowerCase().includes(s) ||
                (inv.customer && inv.customer.name.toLowerCase().includes(s))
            );
        }

        res.json(result);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single invoice
// @route   GET /api/invoices/:id
const getInvoice = async (req, res) => {
    try {
        const invoice = await Invoice.findOne({ _id: req.params.id, user: req.user._id })
            .populate('customer')
            .populate('items.product', 'name');
        if (!invoice) return res.status(404).json({ message: 'Invoice not found' });
        res.json(invoice);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create invoice
// @route   POST /api/invoices
const createInvoice = async (req, res) => {
    try {
        const { customer, invoiceDate, dueDate, items, taxRate, discount, notes, terms, status } = req.body;

        const sanitizedItems = items.map(item => ({
            ...item,
            product: item.product || undefined
        }));

        const subtotal = sanitizedItems.reduce((sum, item) => sum + item.amount, 0);
        const discountAmount = discount || 0;
        const taxAmount = ((subtotal - discountAmount) * (taxRate || 0)) / 100;
        const total = subtotal - discountAmount + taxAmount;

        const invoice = await Invoice.create({
            user: req.user._id,
            customer,
            invoiceDate,
            dueDate,
            items: sanitizedItems,
            subtotal,
            taxRate: taxRate || 0,
            taxAmount,
            discount: discountAmount,
            total,
            notes,
            terms,
            status: status || 'pending',
        });

        const populated = await Invoice.findById(invoice._id).populate('customer', 'name email company');
        res.status(201).json(populated);
    } catch (error) {
        console.error('Create Invoice Error:', error);
        console.log('Request Body:', JSON.stringify(req.body, null, 2));
        res.status(500).json({ message: error.message, stack: error.stack });
    }
};

// @desc    Update invoice
// @route   PUT /api/invoices/:id
const updateInvoice = async (req, res) => {
    try {
        const { items, taxRate, discount } = req.body;

        if (items) {
            const sanitizedItems = items.map(item => ({
                ...item,
                product: item.product || undefined
            }));
            req.body.items = sanitizedItems;

            const subtotal = sanitizedItems.reduce((sum, item) => sum + item.amount, 0);
            const discountAmount = discount || 0;
            const taxAmount = ((subtotal - discountAmount) * (taxRate || 0)) / 100;
            req.body.subtotal = subtotal;
            req.body.taxAmount = taxAmount;
            req.body.total = subtotal - discountAmount + taxAmount;
        }

        const invoice = await Invoice.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id },
            req.body,
            { new: true, runValidators: true }
        ).populate('customer', 'name email company');

        if (!invoice) return res.status(404).json({ message: 'Invoice not found' });
        res.json(invoice);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete invoice
// @route   DELETE /api/invoices/:id
const deleteInvoice = async (req, res) => {
    try {
        const invoice = await Invoice.findOneAndDelete({ _id: req.params.id, user: req.user._id });
        if (!invoice) return res.status(404).json({ message: 'Invoice not found' });
        res.json({ message: 'Invoice deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getInvoices, getInvoice, createInvoice, updateInvoice, deleteInvoice };
