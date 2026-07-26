import mongoose from 'mongoose';

const lineItemSchema = new mongoose.Schema(
  {
    description: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 0, default: 1 },
    rate: { type: Number, required: true, min: 0, default: 0 },
  },
  { _id: false }
);

const invoiceSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
    number: { type: String, required: true },
    status: { type: String, enum: ['draft', 'sent', 'paid'], default: 'draft' },
    issueDate: { type: Date, default: Date.now },
    dueDate: { type: Date, required: true },
    items: { type: [lineItemSchema], default: [] },
    taxRate: { type: Number, min: 0, max: 100, default: 0 },
    notes: { type: String, trim: true, default: '' },
    paidAt: { type: Date },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

invoiceSchema.index({ owner: 1, number: 1 }, { unique: true });

invoiceSchema.virtual('subtotal').get(function () {
  return this.items.reduce((sum, it) => sum + it.quantity * it.rate, 0);
});

invoiceSchema.virtual('taxAmount').get(function () {
  return (this.subtotal * this.taxRate) / 100;
});

invoiceSchema.virtual('total').get(function () {
  return this.subtotal + this.taxAmount;
});

// "sent" invoices past their due date are effectively overdue
invoiceSchema.virtual('effectiveStatus').get(function () {
  if (this.status === 'sent' && this.dueDate && this.dueDate < new Date()) return 'overdue';
  return this.status;
});

export default mongoose.model('Invoice', invoiceSchema);
