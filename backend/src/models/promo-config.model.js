/**
 * @file backend/src/models/promo-config.model.js
 * @description Mongoose PromoConfig model storing Spend & Unlock Free Games tier rules.
 */

import mongoose from 'mongoose';

const promoTierSchema = new mongoose.Schema(
  {
    tier: { type: Number, required: true },
    id: { type: String, required: true },
    name: { type: String, required: true },
    label: { type: String, required: true },
    minSpend: { type: Number, required: true },
    maxPicks: { type: Number, default: null },
    maxRewardValue: { type: Number, required: true },
    badgeText: { type: String, required: true },
    rewardSummary: { type: String, required: true },
    description: { type: String, required: true },
  },
  { _id: false }
);

const promoConfigSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'free-games' },
    tiers: { type: [promoTierSchema], default: [] },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const PromoConfigModel =
  mongoose.models.PromoConfig || mongoose.model('PromoConfig', promoConfigSchema);
