import React, { forwardRef } from 'react';

const InvoiceTemplate = forwardRef(({ invoice }, ref) => {
  if (!invoice) return null;

  return (
    <div ref={ref} className="p-8 bg-white text-black font-sans max-w-4xl mx-auto shadow-none print:shadow-none prnt-container">
      {/* Header */}
      <div className="flex justify-between items-start border-b-2 border-primary pb-4">
        <div>
          <h1 className="text-3xl font-bold text-primary">RAASI COMPUTERS</h1>
          <p className="text-sm">D.No:78B, DRM Complex</p>
          <p className="text-sm">Anna Salai, Rasipuram</p>
          <p className="text-sm">Namakkal – 637408</p>
          <p className="text-sm font-semibold">Mobile: 9994604569, 9750373953</p>
        </div>
        <div className="text-right">
          <h2 className="text-2xl font-bold uppercase tracking-widest text-gray-500">Invoice</h2>
          <p className="mt-1"><span className="font-semibold">No:</span> {invoice.invoiceNumber}</p>
          <p><span className="font-semibold">Date:</span> {new Date(invoice.createdAt).toLocaleDateString()}</p>
        </div>
      </div>

      {/* Customer Info */}
      <div className="mt-8 grid grid-cols-2 gap-4">
        <div>
          <h3 className="text-gray-500 font-bold uppercase text-xs mb-1">Bill To:</h3>
          <p className="font-bold text-lg">{invoice.customerName}</p>
          <p>{invoice.phone}</p>
        </div>
        <div className="text-right">
          <h3 className="text-gray-500 font-bold uppercase text-xs mb-1">Payment Method:</h3>
          <p className="font-bold">{invoice.paymentMethod}</p>
        </div>
      </div>

      {/* Items Table */}
      <table className="w-full mt-8 border-collapse">
        <thead>
          <tr className="bg-primary text-white">
            <th className="p-2 text-left border border-primary">#</th>
            <th className="p-2 text-left border border-primary">Item / Description</th>
            <th className="p-2 text-center border border-primary">Qty</th>
            <th className="p-2 text-right border border-primary">Price</th>
            <th className="p-2 text-right border border-primary">Amount</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item, index) => (
            <tr key={index} className="border-b">
              <td className="p-2 border">{index + 1}</td>
              <td className="p-2 border">{item.productName || item.description}</td>
              <td className="p-2 border text-center">{item.quantity}</td>
              <td className="p-2 border text-right">₹{item.price.toFixed(2)}</td>
              <td className="p-2 border text-right">₹{(item.price * item.quantity).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals */}
      <div className="mt-6 flex justify-end">
        <div className="w-64 space-y-2">
          <div className="flex justify-between pb-1 border-b">
            <span>Subtotal:</span>
            <span>₹{invoice.subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between pb-1 border-b">
            <span>GST (18%):</span>
            <span>₹{invoice.gst.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-xl font-bold text-primary">
            <span>Total:</span>
            <span>₹{invoice.totalAmount.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-16 pt-8 border-t text-center text-gray-500 text-sm">
        <p>Thank you for choosing Raasi Computers!</p>
        <p>Terms: Goods once sold will not be taken back. Service warranty as per manufacturer policy.</p>
      </div>
    </div>
  );
});

export default InvoiceTemplate;
