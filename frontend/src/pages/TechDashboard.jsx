import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Package, Wrench, Clock, CheckCircle, ChevronRight, AlertCircle, 
  User, Box, Send 
} from 'lucide-react';

const API_URL = 'http://localhost:5001/api';

const TechDashboard = () => {
  const [services, setServices] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedService, setSelectedService] = useState(null);
  const [spareRequest, setSpareRequest] = useState({ part: '', quantity: 1, reason: '' });

  const fetchTechData = async () => {
    try {
      const authData = JSON.parse(localStorage.getItem('raasi_auth'));
      const config = { headers: { Authorization: `Bearer ${authData.token}` } };
      
      const [servRes, invRes] = await Promise.all([
        axios.get(`${API_URL}/services`, config),
        axios.get(`${API_URL}/inventory`, config)
      ]);

      // Filter only assigned services
      const myServices = servRes.data.filter(s => s.technicianAssigned?._id === authData._id);
      setServices(myServices);
      setInventory(invRes.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTechData();
  }, []);

  const updateStatus = async (id, newStatus) => {
    try {
      const config = { headers: { Authorization: `Bearer ${JSON.parse(localStorage.getItem('raasi_auth')).token}` } };
      await axios.put(`${API_URL}/services/${id}`, { status: newStatus }, config);
      fetchTechData();
    } catch (err) {
      alert('Error updating status');
    }
  };

  const submitSpareRequest = async (e) => {
    e.preventDefault();
    try {
      const config = { headers: { Authorization: `Bearer ${JSON.parse(localStorage.getItem('raasi_auth')).token}` } };
      await axios.post(`${API_URL}/spare-requests`, {
        service: selectedService._id,
        part: spareRequest.part,
        quantity: spareRequest.quantity,
        reason: spareRequest.reason
      }, config);
      alert('Request sent to admin');
      setSpareRequest({ part: '', quantity: 1, reason: '' });
      setSelectedService(null);
    } catch (err) {
      alert('Error sending request');
    }
  };

  if (loading) return <div className="p-10 text-center animate-pulse">Loading assigned tasks...</div>;

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-10">
        <h1 className="text-4xl font-black text-secondary uppercase tracking-tighter">Technician Dashboard</h1>
        <p className="text-gray-500 font-medium">Manage your active service tickets</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Task List */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
            <Clock className="text-primary" /> Active Tasks ({services.length})
          </h2>
          
          {services.length === 0 ? (
            <div className="bg-white p-12 text-center rounded-3xl border-2 border-dashed border-gray-100">
               <CheckCircle className="mx-auto text-gray-200 mb-4" size={48} />
               <p className="text-gray-400 font-bold">All tasks completed! Great job.</p>
            </div>
          ) : (
            services.map(service => (
              <div key={service._id} className="bg-white rounded-3xl shadow-lg border border-gray-50 overflow-hidden hover:shadow-xl transition group">
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <span className="text-[10px] font-black tracking-widest bg-secondary text-white px-3 py-1 rounded-full uppercase">
                        {service.serviceId}
                      </span>
                      <h3 className="text-xl font-black text-secondary mt-2">{service.brand} {service.deviceType}</h3>
                    </div>
                    <span className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-tight ${
                      service.status === 'Completed' ? 'bg-green-100 text-green-700' : 'bg-primary/10 text-primary'
                    }`}>
                      {service.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm mb-6">
                    <div className="flex items-center gap-2 text-gray-600">
                      <User size={16} className="text-primary" />
                      {service.customerName}
                    </div>
                    <div className="bg-gray-50 p-3 rounded-2xl italic text-gray-500">
                      "{service.problemDescription}"
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-4 border-t">
                    {['In Progress', 'Spare Requested', 'Completed'].map(status => (
                      <button 
                        key={status}
                        onClick={() => updateStatus(service._id, status)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                          service.status === status 
                          ? 'bg-secondary text-white shadow-inner' 
                          : 'bg-gray-100 text-gray-500 hover:bg-primary hover:text-white'
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                    <button 
                      onClick={() => setSelectedService(service)}
                      className="ml-auto bg-primary/10 text-primary px-4 py-2 rounded-xl text-xs font-bold hover:bg-primary hover:text-white transition flex items-center gap-2"
                    >
                      <Box size={14} /> Request Spares
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Spare Request Panel */}
        <div className="lg:col-span-1">
          {selectedService ? (
            <div className="bg-white p-6 rounded-3xl shadow-xl border-2 border-primary sticky top-6 animate-in slide-in-from-right-10 duration-300">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-black text-secondary uppercase">Request Spare Part</h3>
                <button onClick={() => setSelectedService(null)} className="text-gray-400 hover:text-red-500"><AlertCircle /></button>
              </div>
              <p className="text-xs font-bold text-gray-400 mb-6">Service: {selectedService.serviceId}</p>

              <form onSubmit={submitSpareRequest} className="space-y-4">
                <div>
                  <label className="text-[10px] font-black text-gray-500 uppercase block mb-1">Select Part</label>
                  <select 
                    className="w-full p-3 bg-gray-50 border-none rounded-2xl outline-none"
                    value={spareRequest.part}
                    onChange={(e) => setSpareRequest({...spareRequest, part: e.target.value})}
                    required
                  >
                    <option value="">Choose part...</option>
                    {inventory.map(p => (
                      <option key={p._id} value={p._id}>{p.productName} ({p.quantity} available)</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                   <div>
                    <label className="text-[10px] font-black text-gray-500 uppercase block mb-1">Quantity</label>
                    <input 
                      type="number" min="1"
                      className="w-full p-3 bg-gray-50 border-none rounded-2xl outline-none text-center font-bold"
                      value={spareRequest.quantity}
                      onChange={(e) => setSpareRequest({...spareRequest, quantity: e.target.value})}
                      required
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-gray-500 uppercase block mb-1">Send</label>
                    <button type="submit" className="w-full h-[48px] bg-secondary text-white rounded-2xl flex items-center justify-center hover:bg-primary transition shadow-lg">
                      <Send size={20} />
                    </button>
                  </div>
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-500 uppercase block mb-1">Reason</label>
                  <textarea 
                    className="w-full p-3 bg-gray-50 border-none rounded-2xl outline-none h-24 resize-none"
                    placeholder="e.g. Current screen is cracked..."
                    value={spareRequest.reason}
                    onChange={(e) => setSpareRequest({...spareRequest, reason: e.target.value})}
                    required
                  />
                </div>
              </form>
            </div>
          ) : (
            <div className="bg-secondary p-8 rounded-3xl text-white text-center shadow-lg h-fit">
               <Package className="mx-auto mb-4 opacity-50" size={40} />
               <h3 className="font-black uppercase tracking-tight mb-2">Inventory Access</h3>
               <p className="text-sm opacity-60">Select a task on the left to request spare parts from the store inventory.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TechDashboard;
