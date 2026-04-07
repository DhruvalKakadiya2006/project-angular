const mongoose = require('mongoose');

const invoiceItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  description: { type: String, required: true },
  quantity: { type: Number, required: true, default: 1 },
  rate: { type: Number, required: true, default: 0 },
  taxRate: { type: Number, default: 0 },
  amount: { type: Number, required: true, default: 0 },
});

const invoiceSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    invoiceNumber: { type: String, required: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    invoiceDate: { type: Date, required: true, default: Date.now },
    dueDate: { type: Date, required: true },
    items: [invoiceItemSchema],
    subtotal: { type: Number, default: 0 },
    taxRate: { type: Number, default: 18 },
    taxAmount: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['draft', 'pending', 'paid', 'overdue', 'cancelled'],
      default: 'pending',
    },
    notes: { type: String, default: '' },
    terms: { type: String, default: '' },
  },
  { timestamps: true },
);

// Auto-generate invoice number before validation so required checks pass on create
invoiceSchema.pre('validate', async function (next) {
  try {
    if (!this.isNew || this.invoiceNumber) return next();

    const [count, user] = await Promise.all([
      mongoose.model('Invoice').countDocuments({ user: this.user }),
      mongoose.model('User').findById(this.user).select('invoicePrefix'),
    ]);

    const prefix = user?.invoicePrefix || 'INV';
    this.invoiceNumber = `${prefix}-${String(count + 1).padStart(4, '0')}`;
    next();
  } catch (error) {
    next(error);
  }
});

module.exports = mongoose.model('Invoice', invoiceSchema);
