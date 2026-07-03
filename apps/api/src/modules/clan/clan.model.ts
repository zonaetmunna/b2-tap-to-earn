import { Schema, model } from 'mongoose';

const clanSchema = new Schema(
  {
    name: { type: String, required: true },
    emoji: { type: String, default: '🛡️' },
    ownerTelegramId: { type: Number, required: true },
  },
  { timestamps: true },
);

export const Clan = model('Clan', clanSchema);
