import { Schema, model } from 'mongoose';

const purchaseSchema = new Schema(
  {
    telegramId: { type: Number, index: true },
    productId: String,
    stars: Number,
  },
  { timestamps: true },
);

export const Purchase = model('Purchase', purchaseSchema);
