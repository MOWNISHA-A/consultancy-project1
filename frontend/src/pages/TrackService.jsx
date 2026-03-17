import React, { useState } from 'react';
import axios from 'axios';
import { Search, Loader2, CheckCircle, Clock, Package, Truck, AlertCircle } from 'lucide-react';

const API_URL = 'http://localhost:5001/api';

const TrackService = () => {
  const [serviceId, setServiceId] = useState('');
  const [statusResult, setStatusResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleTrack = async (e) => {
    e.preventDefault();
    if (!serviceId.trim()) return;

    setLoading(true);
    setError('');
    setStatusResult(null);

    try {
      const { data } = await axios.get(`${API_URL}/services/track/${serviceId.trim().toUpperCase()}`);
      setStatusResult(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid Service ID. Please check and try again.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusStep = (status) => {
    switch (status) {
      case 'Assigned': return 1;
      case 'In Progress': return 2;
      case 'Waiting for Spare': return 3;
      case 'Completed': return 4;
      case 'Delivered': return 5;
      default: return 1;
    }
  };

  const steps = [
    { title: 'Assigned', icon: <Clock size={20} /> },
    { title: 'In Progress', icon: <Activity size={20} /> },
    { title: 'Waiting for Spare', icon: <Package size={20} /> },
    { title: 'Completed', icon: <CheckCircle size={20} /> },
    { title: 'Delivered', icon: <Truck size={20} /> }
  ];

  const currentStep = statusResult ? getStatusStep(statusResult.status) : 0;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-4xl">
        <div className="text-center mb-12">
           <h1 className="text-5xl font-black text-secondary uppercase tracking-tighter mb-4">Track Service</h1>
           <p className="text-gray-500 font-medium">Get real-time updates on your device repair progress</p>
        </div>

        <div className="bg-white p-8 rounded-[40px] shadow-2xl mb-8 border border-gray-100">
           <form onSubmit={handleTrack} className="flex flex-col md:flex-row gap-4 items-center">
              <div className="relative flex-grow w-full">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                  type="text"
                  placeholder="ENTER YOUR SERVICE ID (e.g. RS-2024-0001)"
                  className="w-full p-5 pl-12 bg-gray-50 border-none rounded-3xl outline-none font-bold text-secondary uppercase tracking-wider focus:ring-2 ring-primary transition"
                  value={serviceId}
                  onChange={(e) => setServiceId(e.target.value)}
                  required
                />
              </div>
              <button 
                type="submit" 
                disabled={loading}
                className="w-full md:w-auto px-10 py-5 bg-secondary text-white rounded-3xl font-black uppercase tracking-widest hover:bg-primary transition shadow-xl disabled:opacity-50"
              >
                {loading ? <Loader2 className="animate-spin mx-auto" /> : 'Track Now'}
              </button>
           </form>

           {error && (
             <div className="mt-8 bg-red-50 p-4 rounded-2xl flex items-center gap-3 text-red-600 font-bold border border-red-100 italic">
                <AlertCircle /> {error}
             </div>
           )}
        </div>

        {statusResult && (
          <div className="bg-white p-10 rounded-[40px] shadow-2xl border-t-8 border-primary animate-in fade-in zoom-in duration-500">
             <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
                <div>
                   <span className="text-[10px] font-black tracking-widest text-primary uppercase">Status for</span>
                   <h2 className="text-4xl font-black text-secondary tracking-tighter">{statusResult.serviceId}</h2>
                   <p className="text-gray-400 font-bold uppercase text-xs mt-1">{statusResult.brand} {statusResult.deviceType}</p>
                </div>
                <div className="bg-secondary text-white px-8 py-4 rounded-3xl text-center shadow-lg">
                   <p className="text-[10px] uppercase font-black opacity-50 mb-1">Current State</p>
                   <p className="text-xl font-black uppercase tracking-tight">{statusResult.status}</p>
                </div>
             </div>

             {/* Progress Stepper */}
             <div className="relative pt-10 pb-20">
                <div className="absolute top-[88px] left-0 w-full h-1 bg-gray-100 rounded-full"></div>
                <div 
                  className="absolute top-[88px] left-0 h-1 bg-primary rounded-full transition-all duration-1000"
                  style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
                ></div>

                <div className="relative flex justify-between gap-2 overflow-x-auto pb-4 md:overflow-visible">
                   {steps.map((step, idx) => {
                     const isCompleted = idx + 1 < currentStep;
                     const isCurrent = idx + 1 === currentStep;
                     return (
                       <div key={idx} className="flex flex-col items-center text-center min-w-[100px] flex-grow">
                          <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-4 transition duration-500 z-10 ${isCompleted ? 'bg-primary text-white shadow-lg shadow-primary/30' : isCurrent ? 'bg-secondary text-white ring-8 ring-white shadow-2xl scale-125' : 'bg-white text-gray-300 border-2 border-gray-100'}`}>
                             {isCompleted ? <CheckCircle size={24} /> : step.icon}
                          </div>
                          <p className={`text-[10px] font-black uppercase tracking-widest ${isCurrent ? 'text-secondary translate-y-2' : 'text-gray-400 opacity-60'}`}>{step.title}</p>
                       </div>
                     );
                   })}
                </div>
             </div>

             <div className="bg-gray-50 p-8 rounded-[32px] border border-dashed border-gray-200">
                <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Problem Reported</h4>
                <p className="text-lg font-bold text-gray-600 italic">"{statusResult.problemDescription}"</p>
                {statusResult.notes && (
                  <div className="mt-6 pt-6 border-t border-gray-200">
                     <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Technician Notes</h4>
                     <p className="text-sm font-medium text-gray-500">{statusResult.notes}</p>
                  </div>
                )}
             </div>

             <p className="mt-10 text-center text-xs text-gray-400 font-bold uppercase tracking-widest">
                Last updated: {new Date(statusResult.updatedAt || statusResult.createdAt).toLocaleString()}
             </p>
          </div>
        )}
      </div>
    </div>
  );
};

const Activity = ({ size, className }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
  </svg>
);

export default TrackService;
