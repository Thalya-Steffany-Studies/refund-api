import mongoose from 'mongoose';
import {
  calculateRefundMetrics,
  createRefundRequest,
  fetchAllRefundRequests,
  removeRefundRequest
} from '../services/refund.service.js';
import { findAllCategories, findCategoryById } from '../services/category.service.js';

const handleError = (res, error) => {
  if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError) {
    return res.status(400).json({ error: error.message });
  }
  console.error(error);
  return res.status(500).json({ error: 'Internal server error' });
};

export const getAllRefunds = async (_req, res) => {
  try {
    return res.status(200).json(await fetchAllRefundRequests());
  } catch (error) {
    return handleError(res, error);
  }
};

export const getRefundSummary = async (_req, res) => {
  try {
    return res.status(200).json(await calculateRefundMetrics());
  } catch (error) {
    return handleError(res, error);
  }
};

export const getCategories = async (_req, res) => {
  try {
    return res.status(200).json(await findAllCategories());
  } catch (error) {
    return handleError(res, error);
  }
};

export const createRefund = async (req, res) => {
  const { expense_name, category_id, price } = req.body ?? {};
  if (typeof expense_name !== 'string' || !expense_name.trim() || !category_id || price === undefined) {
    return res.status(400).json({ error: 'expense_name, category_id and price are required' });
  }
  if (!mongoose.isValidObjectId(category_id)) {
    return res.status(400).json({ error: 'category_id must be a valid MongoDB ObjectId' });
  }
  if (typeof price !== 'number' || !Number.isFinite(price) || price < 0) {
    return res.status(400).json({ error: 'price must be a non-negative number' });
  }

  try {
    if (!(await findCategoryById(category_id))) {
      return res.status(404).json({ error: 'Category not found' });
    }
    const refund = await createRefundRequest({ expense_name: expense_name.trim(), category_id, price });
    return res.status(201).json(refund);
  } catch (error) {
    return handleError(res, error);
  }
};

export const deleteRefund = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ error: 'id must be a valid MongoDB ObjectId' });
  }
  try {
    const deletedRefund = await removeRefundRequest(id);
    if (!deletedRefund) return res.status(404).json({ error: 'Refund request not found' });
    return res.status(200).json({ message: 'Refund request deleted successfully' });
  } catch (error) {
    return handleError(res, error);
  }
};
