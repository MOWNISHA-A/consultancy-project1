import express from 'express';
import { getStats, getRevenueAnalytics, getServicesStatus, getProfitGrowth, getTopSellingProducts, getSalesByDateRange } from '../controllers/dashboardController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/stats', protect, admin, getStats);
router.get('/revenue', protect, admin, getRevenueAnalytics);
router.get('/services-status', protect, admin, getServicesStatus);
router.get('/profit-growth', protect, admin, getProfitGrowth);
router.get('/top-products', protect, admin, getTopSellingProducts);
router.get('/sales-by-date', protect, admin, getSalesByDateRange);

export default router;
