import React, { useState } from 'react';
import axios from 'axios';
import { Search, Loader2 } from 'lucide-react';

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
      const { data } = await axios.get(`http://localhost:5001/api/services/track/${serviceId}`);
      setStatusResult(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Error fetching service status.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Device Collected': return 'bg-gray-200 text-gray-800';
      case 'Diagnosing': return 'bg-blue-100 text-blue-800';
      case 'Repair Started': return 'bg-yellow-100 text-yellow-800';
      case 'Waiting for Parts': return 'bg-orange-100 text-orange-800';
      case 'Repair Completed': return 'bg-green-100 text-green-800';
      case 'Ready for Pickup': return 'bg-teal-100 text-teal-800';
      case 'Delivered': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="py-16 px-4 max-w-3xl mx-auto flex-grow flex flex-col justify-center">
      <div className="card text-center mb-8">
        <h2 className="text-3xl font-bold text-secondary mb-4">Track Your Repair</h2>
        <p className="text-gray-600 mb-8">
          Enter your unique Service ID to check the real-time status of your device repair.
        </p>

        <form onSubmit={handleTrack} className="flex gap-2 max-w-lg mx-auto">
          <input
            type="text"
            className="input-field flex-grow"
            placeholder="e.g. RS-2024-0001"
            value={serviceId}
            onChange={(e) => setServiceId(e.target.value)}
            required
          />
          <button 
            type="submit" 
            disabled={loading}
            className="btn-primary flex items-center justify-center gap-2 min-w-[120px]"
          >
            {loading ? <Loader2 className="animate-spin w-5 h-5" /> : <Search className="w-5 h-5"/>}
            Track
          </button>
        </form>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded text-center mb-6">
          {error}
        </div>
      )}

      {statusResult && (
        <div className="card mt-6 border-t-4 border-primary shadow-lg fade-in transition-all">
          <div className="flex justify-between items-start mb-6">
            <div>
              <p className="text-sm text-gray-500 uppercase tracking-wider">Service ID</p>
              <h3 className="text-2xl font-bold text-secondary">{statusResult.serviceId}</h3>
            </div>
            <span className={`px-4 py-2 rounded-full font-medium ${getStatusColor(statusResult.status)}`}>
              {statusResult.status}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-gray-50 p-3 rounded">
              <p className="text-xs text-gray-500 mb-1">Device Type</p>
              <p className="font-medium">{statusResult.deviceType}</p>
            </div>
            <div className="bg-gray-50 p-3 rounded">
              <p className="text-xs text-gray-500 mb-1">Brand</p>
              <p className="font-medium">{statusResult.brand}</p>
            </div>
          </div>

          <div>
            <p className="text-sm text-gray-500 mb-2">Problem Description</p>
            <p className="text-gray-800 bg-gray-50 p-4 rounded border border-gray-100">
              {statusResult.problemDescription}
            </p>
          </div>
          
          <div className="mt-6 text-sm text-gray-400 text-right font-medium">
            Last Updated: {new Date(statusResult.updatedAt).toLocaleString()}
          </div>
        </div>
      )}
    </div>
  );
};

export default TrackService;
