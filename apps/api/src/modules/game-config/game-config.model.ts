import { Schema, model } from 'mongoose';

// The whole GameConfig is stored as one document under a fixed id.
// `data` is validated against @tap/shared's gameConfigSchema on read.
const gameConfigSchema = new Schema(
  {
    _id: { type: String, default: 'singleton' },
    data: { type: Schema.Types.Mixed, required: true },
  },
  { minimize: false, timestamps: true },
);

export const GameConfigModel = model('GameConfig', gameConfigSchema);
