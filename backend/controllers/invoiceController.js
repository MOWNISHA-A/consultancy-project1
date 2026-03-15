import Invoice from '../models/Invoice.js';
import { logActivity } from '../services/logService.js';

// @desc    Get all invoices
// @route   GET /api/invoices
// @access  Private/Admin
export const getInvoices = async (req, res) => {
  try {
    const invoices = await Invoice.find({}).populate('serviceRef', 'serviceId deviceType status');
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create an invoice
// @route   POST /api/invoices
// @access  Private/Admin
export const createInvoice = async (req, res) => {
  try {
    const { customerName, phone, serviceRef, items, paymentMethod } = req.body;

    const count = await Invoice.countDocuments();
    const invoiceNumber = `INV-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;

    const subtotal = items.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const gst = subtotal * 0.18; // 18% GST
    const totalAmount = subtotal + gst;

    const invoice = await Invoice.create({
      invoiceNumber,
      customerName,
      phone,
      serviceRef,
      items,
      subtotal,
      gst,
      totalAmount,
      paymentMethod
    });

    await logActivity(req.user._id, 'Invoice Generated', 'Billing', `Invoice ${invoiceNumber} for ${customerName}`);

    res.status(201).json(invoice);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get invoice by ID
// @route   GET /api/invoices/:id
// @access  Private/Admin
export const getInvoiceById = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id).populate('serviceRef');
    if (invoice) {
        res.json(invoice);
    } else {
        res.status(404).json({ message: 'Invoice not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update invoice details
// @route   PUT /api/invoices/:id
// @access  Private/Admin
export const updateInvoice = async (req, res) => {
  try {
    const { customerName, serviceRef, items, paymentMethod } = req.body;
    const invoice = await Invoice.findById(req.params.id);

    if (invoice) {
      if (items) {
        const subtotal = items.reduce((acc, item) => acc + (item.price * item.quantity), 0);
        const gst = subtotal * 0.18;
        const total = subtotal + gst;
        
        invoice.items = items;
        invoice.subtotal = subtotal;
        invoice.gst = gst;
        invoice.totalAmount = total;
      }

      invoice.customerName = customerName || invoice.customerName;
      invoice.serviceRef = serviceRef || invoice.serviceRef;
      invoice.paymentMethod = paymentMethod || invoice.paymentMethod;
      
      const updatedInvoice = await invoice.save();
      res.json(updatedInvoice);
    } else {
      res.status(404).json({ message: 'Invoice not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete an invoice
// @route   DELETE /api/invoices/:id
// @access  Private/Admin
export const deleteInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);

    if (invoice) {
      await invoice.deleteOne();
      res.json({ message: 'Invoice removed' });
    } else {
      res.status(404).json({ message: 'Invoice not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
