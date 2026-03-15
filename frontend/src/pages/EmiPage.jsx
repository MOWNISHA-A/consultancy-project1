import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { Plus, Search, IndianRupee, BellRing, Loader2, Edit, Trash2, X } from 'lucide-react';

const API_URL = 'http://localhost:5001/api';

const EmiPage = () => {
  const [emis, setEmis] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filtering & Pagination
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [currentEmi, setCurrentEmi] = useState({
    customerName: '', product: '', totalPrice: 0, downPayment: 0, 
    remainingBalance: 0, monthlyEmi: 0, emiDueDate: '', status: 'Active'
  });
  const [formLoading, setFormLoading] = useState(false);

  // Pay Modal
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [payAmount, setPayAmount] = useState(0);
  const [payingEmiId, setPayingEmiId] = useState(null);

  const statuses = ['Active', 'Completed', 'Defaulted'];

  const fetchData = async () => {
    try {
      setLoading(true);
      const authData = JSON.parse(localStorage.getItem('raasi_auth'));
      const token = authData?.token;
      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      const [emiRes, invRes] = await Promise.all([
        axios.get(`${API_URL}/emis`, config),
        axios.get(`${API_URL}/inventory`, config)
      ]);
      
      setEmis(emiRes.data);
      setInventory(invRes.data);
      setError('');
    } catch (err) {
      setError('Failed to fetch data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openModal = (mode, emi = null) => {
    setModalMode(mode);
    if (emi) {
      setCurrentEmi({
        ...emi,
        product: emi.product?._id || emi.product,
        emiDueDate: emi.emiDueDate ? new Date(emi.emiDueDate).toISOString().split('T')[0] : ''
      });
    } else {
      setCurrentEmi({
        customerName: '', product: '', totalPrice: 0, downPayment: 0, 
        remainingBalance: 0, monthlyEmi: 0, emiDueDate: '', status: 'Active'
      });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => setIsModalOpen(false);

  const handleInputChange = (e) => {
    const { name, value, type } = e.target;
    setCurrentEmi(prev => ({ 
      ...prev, 
      [name]: type === 'number' ? Number(value) : value 
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    try {
      const authData = JSON.parse(localStorage.getItem('raasi_auth'));
      const token = authData?.token;
      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      if (modalMode === 'add') {
        const res = await axios.post(`${API_URL}/emis`, currentEmi, config);
        // fetch data to get populated product
        fetchData(); 
      } else {
        const res = await axios.put(`${API_URL}/emis/${currentEmi._id}`, currentEmi, config);
        fetchData();
      }
      closeModal();
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving EMI record');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this EMI record?')) {
      try {
        const authData = JSON.parse(localStorage.getItem('raasi_auth'));
        const token = authData?.token;
        await axios.delete(`${API_URL}/emis/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setEmis(emis.filter(e => e._id !== id));
      } catch (err) {
        alert('Failed to delete EMI record');
      }
    }
  };

  const openPayModal = (id, monthlyEmi) => {
    setPayingEmiId(id);
    setPayAmount(monthlyEmi);
    setIsPayModalOpen(true);
  };

  const handlePay = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    try {
      const authData = JSON.parse(localStorage.getItem('raasi_auth'));
      const token = authData?.token;
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.put(`${API_URL}/emis/${payingEmiId}/pay`, { amountPaid: Number(payAmount) }, config);
      fetchData();
      setIsPayModalOpen(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Error recording payment');
    } finally {
      setFormLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'Active': return 'bg-blue-100 text-blue-700';
      case 'Completed': return 'bg-green-100 text-green-700';
      case 'Defaulted': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const filteredData = useMemo(() => {
    return emis.filter(e => {
      const matchSearch = e.customerName.toLowerCase().includes(searchTerm.toLowerCase());
      const matchCat = filterStatus ? e.status === filterStatus : true;
      return matchSearch && matchCat;
    });
  }, [emis, searchTerm, filterStatus]);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const currentData = filteredData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-GB');
  };

  const formatCurrency = (val) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-secondary">EMI Finance LEDGER</h1>
        <button onClick={() => openModal('add')} className="bg-primary hover:bg-orange-600 text-white px-4 py-2 rounded-md flex items-center gap-2 transition-colors">
          <Plus size={20} /> Create EMI Record
        </button>
      </div>

      <div className="bg-white p-4 rounded-md shadow-sm mb-6 border border-gray-100 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-grow max-w-md">
          <Search className="absolute left-3 top-2.5 text-gray-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Search customer EMI records..." 
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary/50"
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
          />
        </div>
        <select 
          className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary/50 max-w-[200px]"
          value={filterStatus}
          onChange={(e) => { setFilterStatus(e.target.value); setCurrentPage(1); }}
        >
          <option value="">Filter Status</option>
          {statuses.map(st => <option key={st} value={st}>{st}</option>)}
        </select>
      </div>

      {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}

      <div className="bg-white rounded-md shadow-sm border border-gray-100 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 text-sm">
              <th className="p-4 font-semibold text-gray-700">Customer</th>
              <th className="p-4 font-semibold text-gray-700">Product</th>
              <th className="p-4 font-semibold text-gray-700">Remaining Bal.</th>
              <th className="p-4 font-semibold text-gray-700">Monthly EMI</th>
              <th className="p-4 font-semibold text-gray-700">Next Due Date</th>
              <th className="p-4 font-semibold text-gray-700">Status</th>
              <th className="p-4 font-semibold text-gray-700 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="7" className="p-8 text-center"><Loader2 className="animate-spin w-8 h-8 text-primary mx-auto" /></td></tr>
            ) : currentData.length > 0 ? (
              currentData.map(emi => (
                <tr key={emi._id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors text-sm">
                  <td className="p-4 font-bold text-secondary">{emi.customerName}</td>
                  <td className="p-4 text-gray-600">{emi.product?.productName || 'Unknown Product'}</td>
                  <td className="p-4 font-medium text-gray-800">{formatCurrency(emi.remainingBalance)}</td>
                  <td className="p-4 text-gray-600">{formatCurrency(emi.monthlyEmi)}</td>
                  <td className="p-4 text-gray-600">{formatDate(emi.emiDueDate)}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(emi.status)}`}>
                      {emi.status}
                    </span>
                  </td>
                  <td className="p-4 flex justify-center gap-3">
                    {emi.status !== 'Completed' && (
                      <button onClick={() => openPayModal(emi._id, emi.monthlyEmi)} className="text-green-600 hover:text-green-800 font-medium flex items-center gap-1" title="Accept Payment">
                        <IndianRupee size={16} /> Pay
                      </button>
                    )}
                    <button onClick={() => openModal('edit', emi)} className="text-blue-500 hover:text-blue-700"><Edit size={16} /></button>
                    <button onClick={() => handleDelete(emi._id)} className="text-red-500 hover:text-red-700"><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="7" className="p-8 text-center text-gray-500">No EMI records found.</td></tr>
            )}
          </tbody>
        </table>
        
        {!loading && totalPages > 1 && (
          <div className="flex justify-between items-center p-4 border-t border-gray-100 bg-gray-50">
            <span className="text-sm text-gray-600">Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredData.length)} of {filteredData.length}</span>
            <div className="flex gap-2">
              <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)} className="px-3 py-1 border border-gray-300 rounded disabled:opacity-50 hover:bg-white bg-gray-50 text-sm">Prev</button>
              <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)} className="px-3 py-1 border border-gray-300 rounded disabled:opacity-50 hover:bg-white bg-gray-50 text-sm">Next</button>
            </div>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto uppercase tracking-wide">
            <div className="flex justify-between items-center p-4 border-b sticky top-0 bg-white z-10">
              <h2 className="text-xl font-bold">{modalMode === 'add' ? 'Create EMI Record' : 'Edit EMI Record'}</h2>
              <button onClick={closeModal} className="text-gray-500 hover:text-gray-700"><X size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-4 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Customer Name *</label>
                  <input required type="text" name="customerName" value={currentEmi.customerName} onChange={handleInputChange} className="w-full p-2 border border-gray-300 rounded-md focus:ring-primary/50 outline-none" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Product *</label>
                  <select required name="product" value={currentEmi.product} onChange={handleInputChange} className="w-full p-2 border border-gray-300 rounded-md outline-none">
                    <option value="">Select a product...</option>
                    {inventory.map(item => (
                      <option key={item._id} value={item._id}>{item.productName} ({formatCurrency(item.sellingPrice)})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Total Price *</label>
                  <input required type="number" name="totalPrice" value={currentEmi.totalPrice} onChange={handleInputChange} className="w-full p-2 border border-gray-300 rounded-md" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Down Payment *</label>
                  <input required type="number" name="downPayment" value={currentEmi.downPayment} onChange={handleInputChange} className="w-full p-2 border border-gray-300 rounded-md" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Remaining Balance *</label>
                  <input required type="number" name="remainingBalance" value={currentEmi.remainingBalance} onChange={handleInputChange} className="w-full p-2 border border-gray-300 rounded-md" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Monthly EMI *</label>
                  <input required type="number" name="monthlyEmi" value={currentEmi.monthlyEmi} onChange={handleInputChange} className="w-full p-2 border border-gray-300 rounded-md" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Next Due Date *</label>
                  <input required type="date" name="emiDueDate" value={currentEmi.emiDueDate} onChange={handleInputChange} className="w-full p-2 border border-gray-300 rounded-md" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select name="status" value={currentEmi.status} onChange={handleInputChange} className="w-full p-2 border border-gray-300 rounded-md">
                    {statuses.map(st => <option key={st} value={st}>{st}</option>)}
                  </select>
                </div>
              </div>
              
              <div className="pt-4 flex gap-3 justify-end border-t mt-4">
                <button type="button" onClick={closeModal} className="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-md">Cancel</button>
                <button type="submit" disabled={formLoading} className="px-4 py-2 bg-primary hover:bg-orange-600 text-white flex items-center justify-center rounded-md">
                  {formLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Save Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isPayModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-sm">
            <div className="flex justify-between items-center p-4 border-b">
              <h2 className="text-xl font-bold">Record EMI Payment</h2>
              <button onClick={() => setIsPayModalOpen(false)} className="text-gray-500 hover:text-gray-700"><X size={24} /></button>
            </div>
            <form onSubmit={handlePay} className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Amount Paid *</label>
                <input required type="number" value={payAmount} onChange={(e) => setPayAmount(Number(e.target.value))} className="w-full p-2 border border-gray-300 rounded-md focus:ring-primary/50 outline-none" min="1" />
              </div>
              <div className="pt-2 flex gap-3 justify-end">
                <button type="button" onClick={() => setIsPayModalOpen(false)} className="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-md">Cancel</button>
                <button type="submit" disabled={formLoading} className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white flex items-center justify-center rounded-md">
                  {formLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Confirm Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmiPage;
