import { Router } from 'express';
import {
  createRefund,
  deleteRefund,
  getAllRefunds,
  getCategories,
  getRefundSummary
} from '../controllers/refund.controller.js';

const router = Router();

router.get('/refunds', getAllRefunds);
router.get('/refunds/summary', getRefundSummary);
router.get('/categories', getCategories);
router.post('/refunds', createRefund);
router.delete('/refunds/:id', deleteRefund);

export default router;
