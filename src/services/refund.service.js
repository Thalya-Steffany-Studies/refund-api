import mongoose from 'mongoose';
import { Refund } from '../models/refund.model.js';

const getDefaultUserId = () => {
  const userId = process.env.DEFAULT_USER_ID;
  if (!userId || !mongoose.isValidObjectId(userId)) {
    throw new Error('DEFAULT_USER_ID must be a valid MongoDB ObjectId');
  }
  return userId;
};

export const createRefundRequest = async ({ expense_name, category_id, price }) => {
  const refund = new Refund({ expense_name, category_id, price, user_id: getDefaultUserId() });
  return refund.save();
};

export const fetchAllRefundRequests = async () => {
  const refunds = await Refund.find({ user_id: getDefaultUserId() })
    .populate('category_id', 'name')
    .sort({ createdAt: -1 });

  return refunds.map((refund) => ({
    id: refund._id,
    expense_name: refund.expense_name,
    category_name: refund.category_id?.name ?? 'Unknown',
    price: refund.price
  }));
};

export const calculateRefundMetrics = async () => {
  const [metrics] = await Refund.aggregate([
    { $match: { user_id: new mongoose.Types.ObjectId(getDefaultUserId()) } },
    {
      $group: {
        _id: null,
        total_count: { $sum: 1 },
        total_amount: { $sum: '$price' }
      }
    },
    { $project: { _id: 0, total_count: 1, total_amount: 1 } }
  ]);

  return metrics ?? { total_count: 0, total_amount: 0 };
};

export const removeRefundRequest = (refundId) =>
  Refund.findOneAndDelete({ _id: refundId, user_id: getDefaultUserId() });

export const updateRefundRequest = (refundId, updates) =>
  Refund.findOneAndUpdate(
    { _id: refundId, user_id: getDefaultUserId() },
    { $set: updates },
    { new: true, runValidators: true }
  );
