import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line 
} from 'recharts';
import { IndianRupee, Wrench, Package, AlertCircle } from 'lucide-react';

const API_URL = 'http://localhost:5001/api';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [revenueData, setRevenueData] = useState([]);
  const [serviceData, setServiceData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboardData = async () => {
    try {
      const authData = JSON.parse(localStorage.getItem('raasi_auth'));
      const token = authData?.token;
      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      const [statsRes, revRes, serviceRes] = await Promise.all([
        axios.get(`${API_URL}/dashboard/stats`, config),
        axios.get(`${API_URL}/dashboard/revenue?filter=daily`, config),
        axios.get(`${API_URL}/dashboard/services-status`, config)
      ]);

      setStats(statsRes.data);
      setRevenueData(revRes.data);
      
      const servObj = serviceRes.data;
      setServiceData([
        { name: 'Completed', count: servObj.completed || 0, fill: '#10b981' },
        { name: 'Pending', count: servObj.pending || 0, fill: '#f59e0b' },
        { name: 'Diagnosing', count: servObj.diagnosing || 0, fill: '#3b82f6' }
      ]);
      
      setError(null);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch dashboard data. Please check connection.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  if (loading) {
    return <div className="p-10 text-center animate-pulse">Loading dashboard...</div>;
  }

  if (error && !stats) {
    return <div className="p-4 bg-red-100 text-red-700 rounded-md border border-red-300 m-6">{error}</div>;
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h1 className="text-3xl font-bold text-secondary mb-8">Dashboard Overview</h1>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 shadow-md rounded-xl border-l-4 border-primary">
          <div className="flex justify-between items-center text-primary mb-2"><Wrench size={24} /><span className="text-xs font-bold uppercase">Services</span></div>
          <h3 className="text-3xl font-black">{stats?.totalServices || 0}</h3>
        </div>

        <div className="bg-white p-6 shadow-md rounded-xl border-l-4 border-green-500">
          <div className="flex justify-between items-center text-green-500 mb-2"><IndianRupee size={24} /><span className="text-xs font-bold uppercase">Revenue</span></div>
          <h3 className="text-3xl font-black">{formatCurrency(stats?.totalRevenue || 0)}</h3>
        </div>

        <div className="bg-white p-6 shadow-md rounded-xl border-l-4 border-blue-500">
          <div className="flex justify-between items-center text-blue-500 mb-2"><Package size={24} /><span className="text-xs font-bold uppercase">Sold</span></div>
          <h3 className="text-3xl font-black">{stats?.productsSold || 0}</h3>
        </div>

        <div className="bg-white p-6 shadow-md rounded-xl border-l-4 border-red-500">
          <div className="flex justify-between items-center text-red-500 mb-2"><AlertCircle size={24} /><span className="text-xs font-bold uppercase">Low Stock</span></div>
          <h3 className="text-3xl font-black">{stats?.lowStockItems || 0}</h3>
        </div>
      </div>

      {/* Basic Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 shadow-md rounded-xl">
          <h3 className="font-bold text-secondary mb-6">Recent Revenue</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" />
                <YAxis hide />
                <Tooltip />
                <Line type="monotone" dataKey="revenue" stroke="#FF9933" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 shadow-md rounded-xl">
          <h3 className="font-bold text-secondary mb-6">Service Status</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={serviceData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis hide />
                <Tooltip cursor={{fill: 'transparent'}} />
                <Bar dataKey="count" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
