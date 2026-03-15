import Invoice from '../models/Invoice.js';
import Service from '../models/Service.js';
import Inventory from '../models/Inventory.js';
import Emi from '../models/Emi.js';
import User from '../models/User.js';

export const getStats = async (req, res) => {
  try {
    const totalServices = await Service.countDocuments();
    const allInvoices = await Invoice.find({});
    const totalRevenue = allInvoices.reduce((acc, inv) => acc + (inv.totalAmount || inv.total || 0), 0);
    
    let productsSold = 0;
    allInvoices.forEach(inv => {
      inv.items.forEach(item => {
        productsSold += item.quantity || 0;
      });
    });

    const lowStockItems = await Inventory.countDocuments({
      $expr: { $lt: ["$quantity", "$minStockLevel"] }
    });

    const technicians = await User.find({ role: 'Technician' });
    const technicianPerformance = await Promise.all(technicians.map(async (tech) => {
      const completed = await Service.countDocuments({ 
        technicianAssigned: tech._id, 
        status: 'Delivered' 
      });
      return { name: tech.name, completed };
    }));

    res.json({
      totalServices,
      totalRevenue,
      productsSold,
      lowStockItems,
      technicianPerformance: technicianPerformance.sort((a, b) => b.completed - a.completed).slice(0, 5)
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching stats', error: error.message });
  }
};

export const getRevenueAnalytics = async (req, res) => {
  try {
    const filter = req.query.filter || 'daily';
    let data = [];
    const today = new Date();

    if (filter === 'daily') {
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      for (let i = 6; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        d.setHours(0, 0, 0, 0);
        const nextDay = new Date(d);
        nextDay.setDate(d.getDate() + 1);

        const invoices = await Invoice.find({ createdAt: { $gte: d, $lt: nextDay } });
        const rev = invoices.reduce((acc, inv) => acc + (inv.totalAmount || inv.total || 0), 0);
        data.push({ label: days[d.getDay()], revenue: rev });
      }
    } else if (filter === 'weekly') {
      for (let i = 3; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - (i * 7));
        d.setHours(0, 0, 0, 0);
        const prevWeek = new Date(d);
        prevWeek.setDate(d.getDate() - 7);

        const invoices = await Invoice.find({ createdAt: { $gte: prevWeek, $lt: d } });
        const rev = invoices.reduce((acc, inv) => acc + (inv.totalAmount || inv.total || 0), 0);
        data.push({ label: `Week ${4-i}`, revenue: rev });
      }
    } else if (filter === 'monthly') {
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      for (let i = 5; i >= 0; i--) {
        const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
        const nextMonth = new Date(today.getFullYear(), today.getMonth() - i + 1, 1);

        const invoices = await Invoice.find({ createdAt: { $gte: d, $lt: nextMonth } });
        const rev = invoices.reduce((acc, inv) => acc + (inv.totalAmount || inv.total || 0), 0);
        data.push({ label: months[d.getMonth()], revenue: rev });
      }
    } else if (filter === 'yearly') {
      for (let i = 2; i >= 0; i--) {
        const year = today.getFullYear() - i;
        const startYear = new Date(year, 0, 1);
        const endYear = new Date(year + 1, 0, 1);

        const invoices = await Invoice.find({ createdAt: { $gte: startYear, $lt: endYear } });
        const rev = invoices.reduce((acc, inv) => acc + (inv.totalAmount || inv.total || 0), 0);
        data.push({ label: year.toString(), revenue: rev });
      }
    }

    res.json(data);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching revenue analytics', error: error.message });
  }
};

export const getServicesStatus = async (req, res) => {
  try {
    const completed = await Service.countDocuments({ status: { $in: ['Completed', 'Ready for Delivery', 'Delivered'] } });
    const pending = await Service.countDocuments({ status: { $in: ['Assigned', 'Spare Requested', 'Spare Approved'] } });
    const diagnosing = await Service.countDocuments({ status: 'In Progress' });

    res.json({ completed, pending, diagnosing });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching services status', error: error.message });
  }
};

export const getProfitGrowth = async (req, res) => {
  try {
    const today = new Date();
    const startOfCurrentMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const startOfLastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);

    const [currentMonthInvoices, lastMonthInvoices] = await Promise.all([
      Invoice.find({ createdAt: { $gte: startOfCurrentMonth } }),
      Invoice.find({ createdAt: { $gte: startOfLastMonth, $lt: startOfCurrentMonth } })
    ]);

    const currentRevenue = currentMonthInvoices.reduce((acc, inv) => acc + (inv.totalAmount || 0), 0);
    const lastRevenue = lastMonthInvoices.reduce((acc, inv) => acc + (inv.totalAmount || 0), 0);
    const growth = lastRevenue > 0 ? ((currentRevenue - lastRevenue) / lastRevenue) * 100 : 0;

    res.json({ currentRevenue, lastRevenue, growth: Math.round(growth * 10) / 10 });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getTopSellingProducts = async (req, res) => {
  try {
    const invoices = await Invoice.find({});
    const productStats = {};

    invoices.forEach(inv => {
      inv.items.forEach(item => {
        if (productStats[item.productName]) {
          productStats[item.productName].quantity += item.quantity;
          productStats[item.productName].revenue += item.quantity * item.price;
        } else {
          productStats[item.productName] = {
            quantity: item.quantity,
            revenue: item.quantity * item.price
          };
        }
      });
    });

    const topProducts = Object.keys(productStats).map(name => ({
      name,
      ...productStats[name]
    })).sort((a, b) => b.quantity - a.quantity).slice(0, 5);

    res.json(topProducts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getSalesByDateRange = async (req, res) => {
  try {
    const { start, end } = req.query;
    const invoices = await Invoice.find({
      createdAt: { $gte: new Date(start), $lte: new Date(end) }
    });
    
    const totalRevenue = invoices.reduce((acc, inv) => acc + inv.totalAmount, 0);
    res.json({ totalRevenue, count: invoices.length, invoices });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
