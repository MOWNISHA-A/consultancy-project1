import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Plus, Trash, Download, Printer } from 'lucide-react';
import { useReactToPrint } from 'react-to-print';
import InvoiceTemplate from '../components/InvoiceTemplate';

const BillingPage = () => {
  const [inventory, setInventory] = useState([]);
  const [cart, setCart] = useState([]);
  const [customer, setCustomer] = useState({ name: '', phone: '' });
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [searchTerm, setSearchTerm] = useState('');
  const [createdInvoice, setCreatedInvoice] = useState(null);
  const componentRef = React.useRef();

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      const { data } = await axios.get('http://localhost:5001/api/inventory');
      setInventory(data);
    } catch (err) {
      console.error(err);
    }
  };

  const addToCart = (product) => {
    const existing = cart.find(item => item._id === product._id);
    if (existing) {
      setCart(cart.map(item => item._id === product._id ? { ...item, quantity: item.quantity + 1 } : item));
    } else {
      setCart([...cart, { ...product, quantity: 1, productId: product._id }]);
    }
  };

  const removeFromCart = (id) => {
    setCart(cart.filter(item => item._id !== id));
  };

  const calculateTotal = () => {
    const subtotal = cart.reduce((acc, item) => acc + (item.sellingPrice * item.quantity), 0);
    const gst = subtotal * 0.18;
    return { subtotal, gst, total: subtotal + gst };
  };

  const handleCreateInvoice = async () => {
    if (!customer.name || cart.length === 0) {
      alert('Please enter customer info and add items to cart');
      return;
    }

    const { subtotal, gst, total } = calculateTotal();
    const invoiceData = {
      customerName: customer.name,
      phone: customer.phone,
      items: cart.map(item => ({
        productId: item.productId,
        productName: item.productName,
        quantity: item.quantity,
        price: item.sellingPrice
      })),
      paymentMethod,
      subtotal,
      gst,
      totalAmount: total
    };

    try {
      const config = {
        headers: { Authorization: `Bearer ${JSON.parse(localStorage.getItem('raasi_auth')).token}` }
      };
      const { data } = await axios.post('http://localhost:5001/api/invoices', invoiceData, config);
      setCreatedInvoice(data);
      alert('Invoice generated successfully!');
      setCart([]);
      setCustomer({ name: '', phone: '' });
    } catch (err) {
      alert(err.response?.data?.message || 'Error generating invoice');
    }
  };

  const handlePrint = useReactToPrint({
    content: () => componentRef.current,
  });

  const filteredInventory = inventory.filter(item => 
    item.productName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Product Selection */}
      <div className="lg:col-span-2 space-y-4">
        <div className="bg-white p-4 rounded-lg shadow flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 text-gray-400" size={20} />
            <input 
              type="text" 
              placeholder="Search products..." 
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-primary focus:border-primary"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredInventory.map(item => (
            <div key={item._id} className="bg-white p-4 rounded-lg shadow hover:shadow-md transition">
              <h3 className="font-bold text-lg">{item.productName}</h3>
              <p className="text-gray-500 text-sm">{item.category}</p>
              <div className="mt-4 flex justify-between items-center">
                <span className="text-primary font-bold">₹{item.sellingPrice}</span>
                <button 
                  onClick={() => addToCart(item)}
                  className="bg-primary text-white p-2 rounded-full hover:bg-primary-dark transition"
                >
                  <Plus size={20} />
                </button>
              </div>
              <p className="mt-2 text-xs text-secondary">In Stock: {item.quantity}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Cart & Billing */}
      <div className="bg-white p-6 rounded-lg shadow-lg flex flex-col h-[calc(100vh-120px)]">
        <h2 className="text-xl font-bold mb-6 border-b pb-2">New Invoice</h2>
        
        <div className="space-y-4 mb-6">
          <input 
            type="text" 
            placeholder="Customer Name" 
            className="w-full p-2 border rounded"
            value={customer.name}
            onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
          />
          <input 
            type="text" 
            placeholder="Phone Number" 
            className="w-full p-2 border rounded"
            value={customer.phone}
            onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
          />
        </div>

        <div className="flex-1 overflow-y-auto mb-6">
          <h3 className="font-bold mb-2">Cart Items</h3>
          {cart.length === 0 ? (
            <p className="text-gray-400 text-sm">No items in cart</p>
          ) : (
            <div className="space-y-3">
              {cart.map(item => (
                <div key={item._id} className="flex justify-between items-center text-sm border-b pb-2">
                  <div className="flex-1">
                    <p className="font-semibold">{item.productName}</p>
                    <p className="text-gray-500">{item.quantity} x ₹{item.sellingPrice}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold">₹{item.quantity * item.sellingPrice}</span>
                    <button onClick={() => removeFromCart(item._id)} className="text-red-500 hover:text-red-700">
                      <Trash size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border-t pt-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span>Subtotal</span>
            <span>₹{calculateTotal().subtotal}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span>GST (18%)</span>
            <span>₹{calculateTotal().gst}</span>
          </div>
          <div className="flex justify-between font-bold text-lg text-primary pt-2 border-t">
            <span>Total</span>
            <span>₹{calculateTotal().total}</span>
          </div>

          <div className="mt-4">
            <label className="text-xs font-bold text-gray-500 uppercase">Payment Method</label>
            <select 
              className="w-full p-2 border rounded mt-1 bg-gray-50"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
            >
              <option>Cash</option>
              <option>UPI</option>
              <option>Card</option>
              <option>EMI</option>
            </select>
          </div>

          <button 
            onClick={handleCreateInvoice}
            className="w-full bg-secondary text-white py-3 rounded-lg font-bold mt-6 hover:bg-opacity-90 transition flex items-center justify-center gap-2"
          >
            Create Invoice
          </button>

          {createdInvoice && (
            <button 
              onClick={handlePrint}
              className="w-full bg-primary text-white py-3 rounded-lg font-bold mt-2 hover:bg-opacity-90 transition flex items-center justify-center gap-2"
            >
              <Printer size={20} /> Print Invoice
            </button>
          )}
        </div>
      </div>

      {/* Hidden Print Content */}
      <div className="hidden">
        <InvoiceTemplate ref={componentRef} invoice={createdInvoice} />
      </div>
    </div>
  );
};

export default BillingPage;
