import mongoose from 'mongoose';
import {
  calculateRefundMetrics,
  createRefundRequest,
  fetchAllRefundRequests,
  removeRefundRequest,
  updateRefundRequest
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

const editableFields = ['expense_name', 'category_id', 'price'];

const validateRefundUpdates = async (updates, { requireAllFields = false } = {}) => {
  const keys = Object.keys(updates);
  const unknownFields = keys.filter((key) => !editableFields.includes(key));
  if (unknownFields.length) {
    return { error: `Unsupported field(s): ${unknownFields.join(', ')}` };
  }
  if (requireAllFields && editableFields.some((field) => !Object.hasOwn(updates, field))) {
    return { error: 'expense_name, category_id and price are required' };
  }
  if (!keys.length) return { error: 'At least one field must be provided' };

  if (Object.hasOwn(updates, 'expense_name') &&
      (typeof updates.expense_name !== 'string' || !updates.expense_name.trim())) {
    return { error: 'expense_name must be a non-empty string' };
  }
  if (Object.hasOwn(updates, 'category_id')) {
    if (!mongoose.isValidObjectId(updates.category_id)) {
      return { error: 'category_id must be a valid MongoDB ObjectId' };
    }
    if (!(await findCategoryById(updates.category_id))) {
      return { notFound: 'Category not found' };
    }
  }
  if (Object.hasOwn(updates, 'price') &&
      (typeof updates.price !== 'number' || !Number.isFinite(updates.price) || updates.price < 0)) {
    return { error: 'price must be a non-negative number' };
  }

  if (Object.hasOwn(updates, 'expense_name')) updates.expense_name = updates.expense_name.trim();
  return { updates };
};

export const updateRefund = async (req, res, { requireAllFields = false } = {}) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ error: 'id must be a valid MongoDB ObjectId' });
  }

  try {
    const validation = await validateRefundUpdates(req.body ?? {}, { requireAllFields });
    if (validation.error) return res.status(400).json({ error: validation.error });
    if (validation.notFound) return res.status(404).json({ error: validation.notFound });

    const refund = await updateRefundRequest(id, validation.updates);
    if (!refund) return res.status(404).json({ error: 'Refund request not found' });
    return res.status(200).json(refund);
  } catch (error) {
    return handleError(res, error);
  }
};

export const patchRefund = (req, res) => updateRefund(req, res);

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
