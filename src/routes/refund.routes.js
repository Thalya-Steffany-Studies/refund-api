import { Router } from 'express';
import {
  createRefund,
  deleteRefund,
  getAllRefunds,
  getCategories,
  getRefundSummary,
  patchRefund,
  updateRefund
} from '../controllers/refund.controller.js';

const router = Router();
//
router.get('/refunds', getAllRefunds);
router.get('/refunds/summary', getRefundSummary);
router.get('/categories', getCategories);
router.post('/refunds', createRefund);
router.put('/refunds/:id', updateRefund);
router.patch('/refunds/:id', patchRefund);
router.delete('/refunds/:id', deleteRefund);

export default router;
