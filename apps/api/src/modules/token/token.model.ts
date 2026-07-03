import { Schema, model } from 'mongoose';

/** A recorded on-chain $TAP claim (scaffold — txHash is a placeholder until TGE). */
const tokenClaimSchema = new Schema(
  {
    telegramId: { type: Number, required: true, index: true },
    amount: { type: Number, required: true }, // $TAP claimed
    walletAddress: { type: String, required: true },
    txHash: { type: String, required: true },
  },
  { timestamps: true },
);

export const TokenClaim = model('TokenClaim', tokenClaimSchema);
