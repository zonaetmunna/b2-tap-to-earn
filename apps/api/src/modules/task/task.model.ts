import { Schema, model } from 'mongoose';

const taskSchema = new Schema(
  {
    title: { type: String, required: true },
    type: { type: String, enum: ['link', 'invite', 'balance'], required: true },
    target: { type: String, default: '' }, // url (link) or numeric threshold (invite/balance)
    reward: { type: Number, required: true },
    icon: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },

    // Sponsored-task (advertiser) fields — organic tasks leave these at defaults.
    sponsor: { type: String, default: '' }, // advertiser name ('' = organic)
    budget: { type: Number, default: 0 }, // total advertiser budget
    costPerComplete: { type: Number, default: 0 }, // your revenue per completion
    spent: { type: Number, default: 0 },
    completions: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export const TaskModel = model('Task', taskSchema);
