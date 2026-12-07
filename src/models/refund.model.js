import mongoose from 'mongoose';

const refundSchema = new mongoose.Schema(
  {
    expense_name: { type: String, required: true, trim: true },
    category_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true
    },
    price: { type: Number, required: true, min: 0 },
    user_id: { type: mongoose.Schema.Types.ObjectId, required: true }
  },
  { timestamps: true }
);

export const Refund = mongoose.model('Refund', refundSchema);
