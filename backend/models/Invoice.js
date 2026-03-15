import mongoose from 'mongoose';

const invoiceSchema = new mongoose.Schema({
  invoiceNumber: { type: String, required: true, unique: true },
  customerName: { type: String, required: true },
  phone: { type: String },
  serviceRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Service' },
  items: [
    {
      productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Inventory' },
      productName: { type: String, required: true },
      quantity: { type: Number, required: true, default: 1 },
      price: { type: Number, required: true },
    }
  ],
  subtotal: { type: Number, required: true },
  gst: { type: Number, required: true, default: 0 },
  totalAmount: { type: Number, required: true },
  paymentMethod: { 
    type: String, 
    enum: ['Cash', 'UPI', 'Card', 'EMI', 'Pending'],
    default: 'Pending'
  },
}, { timestamps: true });

export default mongoose.model('Invoice', invoiceSchema);
