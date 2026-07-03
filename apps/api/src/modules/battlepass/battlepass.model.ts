import { Schema, model } from 'mongoose';

/** Singleton document holding the current battle-pass season definition. */
const battlePassConfigSchema = new Schema({
  _id: { type: String, default: 'singleton' },
  data: { type: Schema.Types.Mixed, required: true },
});

export const BattlePassConfigModel = model('BattlePassConfig', battlePassConfigSchema);
