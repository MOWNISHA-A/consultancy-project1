import express from 'express';
import { getEmis, createEmi, payEmi, updateEmi, deleteEmi } from '../controllers/emiController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

/**
 * @swagger
 * /api/emis:
 *   get:
 *     summary: Get all EMI records
 *     tags: [EMIs]
 *     security:
 *       - bearerAuth: []
 *   post:
 *     summary: Create an EMI record
 *     tags: [EMIs]
 *     security:
 *       - bearerAuth: []
 */
router.route('/').get(protect, admin, getEmis).post(protect, admin, createEmi);

/**
 * @swagger
 * /api/emis/{id}/pay:
 *   put:
 *     summary: Record an EMI payment segment
 *     tags: [EMIs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 */
router.route('/:id/pay').put(protect, admin, payEmi);

/**
 * @swagger
 * /api/emis/{id}:
 *   put:
 *     summary: Update an EMI record
 *     tags: [EMIs]
 *     security:
 *       - bearerAuth: []
 *   delete:
 *     summary: Delete an EMI record
 *     tags: [EMIs]
 *     security:
 *       - bearerAuth: []
 */
router.route('/:id').put(protect, admin, updateEmi).delete(protect, admin, deleteEmi);

export default router;
