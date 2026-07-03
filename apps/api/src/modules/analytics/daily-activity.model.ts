import { Schema, model } from 'mongoose';

// One doc per (user, UTC-day) — the basis for DAU trends and retention cohorts.
const dailyActivitySchema = new Schema(
  {
    telegramId: { type: Number, required: true },
    day: { type: Number, required: true }, // UTC day number (ms / 86.4M)
  },
  { timestamps: true },
);
dailyActivitySchema.index({ telegramId: 1, day: 1 }, { unique: true });

export const DailyActivity = model('DailyActivity', dailyActivitySchema);
