import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Filter, FileText, Printer, ArrowRight, Activity } from 'lucide-react';

const API_URL = 'http://localhost:5001/api';

const HistoryReports = () => {
  const [filter, setFilter] = useState('month');
  const [dateInput, setDateInput] = useState('');
  const [monthInput, setMonthInput] = useState(new Date().toISOString().slice(0, 7));
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);
  const [activeTab, setActiveTab] = useState('invoices');

  const fetchReport = async () => {
    try {
      setLoading(true);
      const authData = JSON.parse(localStorage.getItem('raasi_auth'));
      const config = { headers: { Authorization: `Bearer ${authData.token}` } };
      
      const params = new URLSearchParams({ filter });
      if (filter === 'day' && dateInput) params.append('day', dateInput);
      if (filter === 'month' && monthInput) {
        const [year, month] = monthInput.split('-');
        params.append('year', year);
        params.append('month', String(Number(month) - 1));
      }
      if (filter === 'year' && monthInput) params.append('year', monthInput.split('-')[0]);
      if (filter === 'custom' && startDate && endDate) {
        params.append('startDate', startDate);
        params.append('endDate', endDate);
      }

      const { data } = await axios.get(`${API_URL}/dashboard/history-report?${params.toString()}`, config);
      setReport(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const formatCurrency = (amount) => {
     return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount || 0);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-10 no-print">
        <div>
          <h1 className="text-3xl font-black text-secondary uppercase tracking-tight">History Reports</h1>
          <p className="text-gray-500 font-medium">Generate and print detailed business reports</p>
        </div>
        <button 
          onClick={handlePrint}
          className="bg-secondary text-white px-6 py-3 rounded-2xl flex items-center gap-2 font-bold hover:bg-primary transition shadow-xl"
        >
          <Printer size={20} /> Print Report
        </button>
      </div>

      <div className="bg-white p-6 rounded-[32px] shadow-xl border border-gray-100 mb-8 no-print">
        <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-5 gap-4 items-end">
          <div className="space-y-1">
             <label className="text-[10px] font-black text-gray-400 uppercase ml-2">Timeframe</label>
             <select 
               className="w-full p-3 bg-gray-50 border-none rounded-2xl outline-none font-bold text-secondary"
               value={filter}
               onChange={(e) => setFilter(e.target.value)}
             >
               <option value="day">Single Day</option>
               <option value="month">Monthly</option>
               <option value="year">Yearly</option>
               <option value="custom">Custom Range</option>
             </select>
          </div>

          {filter === 'day' && (
            <div className="space-y-1">
              <label className="text-[10px] font-black text-gray-400 uppercase ml-2">Select Date</label>
              <input type="date" className="w-full p-3 bg-gray-50 border-none rounded-2xl outline-none" value={dateInput} onChange={(e) => setDateInput(e.target.value)} />
            </div>
          )}

          {(filter === 'month' || filter === 'year') && (
            <div className="space-y-1">
              <label className="text-[10px] font-black text-gray-400 uppercase ml-2">Month/Year</label>
              <input type="month" className="w-full p-3 bg-gray-50 border-none rounded-2xl outline-none" value={monthInput} onChange={(e) => setMonthInput(e.target.value)} />
            </div>
          )}

          {filter === 'custom' && (
            <>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-400 uppercase ml-2">Start</label>
                <input type="date" className="w-full p-3 bg-gray-50 border-none rounded-2xl outline-none" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-400 uppercase ml-2">End</label>
                <input type="date" className="w-full p-3 bg-gray-50 border-none rounded-2xl outline-none" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
              </div>
            </>
          )}

          <button 
            onClick={fetchReport}
            className="bg-primary text-white p-3 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 hover:bg-secondary transition h-[50px] shadow-lg shadow-primary/20"
          >
            <Filter size={16} /> Generate
          </button>
        </div>
      </div>

      {report && (
        <div className="space-y-8 print:space-y-4">
           {/* Summary Banner */}
          <div className="bg-secondary p-8 rounded-[40px] text-white flex flex-col md:flex-row justify-between items-center gap-6 shadow-2xl">
             <div className="flex items-center gap-4">
                <div className="p-4 bg-white/10 rounded-3xl"><FileText size={32} /></div>
                <div>
                  <h2 className="text-2xl font-black uppercase italic">Report Summary</h2>
                  <p className="text-white/60 text-sm font-medium italic">Business overview for the selected period</p>
                </div>
             </div>
             <div className="text-center md:text-right">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/50 mb-1">Total Revenue</p>
                <p className="text-5xl font-black tracking-tighter">{formatCurrency(report.totalRevenue)}</p>
             </div>
          </div>

          {/* Detailed Tables */}
          <div className="bg-white rounded-[40px] shadow-xl border border-gray-50 overflow-hidden">
             <div className="flex border-b border-gray-100 no-print">
               <button 
                onClick={() => setActiveTab('invoices')}
                className={`flex-1 p-6 font-black uppercase text-xs tracking-widest transition ${activeTab === 'invoices' ? 'bg-primary text-white' : 'text-gray-400 hover:bg-gray-50'}`}
               >
                 Invoices ({report.invoiceRows?.length})
               </button>
               <button 
                onClick={() => setActiveTab('services')}
                className={`flex-1 p-6 font-black uppercase text-xs tracking-widest transition ${activeTab === 'services' ? 'bg-primary text-white' : 'text-gray-400 hover:bg-gray-50'}`}
               >
                 Services ({report.serviceRows?.length})
               </button>
             </div>

             <div className="overflow-x-auto print:overflow-visible">
               {activeTab === 'invoices' ? (
                 <table className="w-full text-left">
                   <thead className="bg-gray-50">
                     <tr className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                       <th className="px-8 py-4">Inv #</th>
                       <th className="px-8 py-4">Customer</th>
                       <th className="px-8 py-4">Items</th>
                       <th className="px-8 py-4">Method</th>
                       <th className="px-8 py-4">Date</th>
                       <th className="px-8 py-4 text-right">Amount</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-gray-50">
                     {report.invoiceRows?.map((row, idx) => (
                       <tr key={idx} className="hover:bg-gray-50/50 transition">
                         <td className="px-8 py-5 font-black text-secondary">{row.invoiceNumber}</td>
                         <td className="px-8 py-5 text-sm font-bold text-gray-600">{row.customerName}</td>
                         <td className="px-8 py-5 text-xs text-gray-400 max-w-[200px] truncate">{row.itemsSold}</td>
                         <td className="px-8 py-5"><span className="px-3 py-1 bg-secondary/5 text-secondary text-[10px] font-black rounded-full uppercase">{row.paymentMethod}</span></td>
                         <td className="px-8 py-5 text-sm text-gray-500">{new Date(row.date).toLocaleDateString()}</td>
                         <td className="px-8 py-5 text-right font-black text-primary">{formatCurrency(row.totalAmount)}</td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
               ) : (
                <table className="w-full text-left">
                  <thead className="bg-gray-50">
                    <tr className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                      <th className="px-8 py-4">Service ID</th>
                      <th className="px-8 py-4">Customer</th>
                      <th className="px-8 py-4">Device</th>
                      <th className="px-8 py-4">Status</th>
                      <th className="px-8 py-4">Date</th>
                      <th className="px-8 py-4 text-right">Est Cost</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {report.serviceRows?.map((row, idx) => (
                      <tr key={idx} className="hover:bg-gray-50/50 transition">
                        <td className="px-8 py-5 font-black text-secondary">{row.serviceId}</td>
                        <td className="px-8 py-5 text-sm font-bold text-gray-600">{row.customerName}</td>
                        <td className="px-8 py-5 text-sm text-gray-500">{row.device}</td>
                        <td className="px-8 py-5"><span className="px-3 py-1 bg-primary/10 text-primary text-[10px] font-black rounded-full uppercase">{row.status}</span></td>
                        <td className="px-8 py-5 text-sm text-gray-500">{new Date(row.date).toLocaleDateString()}</td>
                        <td className="px-8 py-5 text-right font-black text-secondary">{formatCurrency(row.cost)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
               )}
             </div>
          </div>
        </div>
      )}

      {loading && (
        <div className="flex items-center justify-center p-20 gap-3 text-secondary animate-pulse">
          <Activity className="animate-spin" />
          <span className="font-black uppercase tracking-tighter">Preparing Report Data...</span>
        </div>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          .no-print { display: none !important; }
          body { background: white; padding: 0 !important; }
          .max-w-7xl { max-width: 100% !important; margin: 0 !important; padding: 0 !important; }
          table { width: 100% !important; border-collapse: collapse !important; }
          th, td { border-bottom: 1px solid #eee !important; font-size: 8pt !important; padding: 4pt 8pt !important; }
          .bg-secondary { background: #1a237e !important; -webkit-print-color-adjust: exact; }
          .text-white { color: white !important; }
        }
      `}} />
    </div>
  );
};

export default HistoryReports;
