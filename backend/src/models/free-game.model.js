/**
 * @file backend/src/models/free-game.model.js
 * @description Mongoose FreeGame model supporting pasted game cover image URLs and tier/price caps.
 */

import mongoose from 'mongoose';

const freeGameSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true, trim: true },
    platform: { type: String, required: true, trim: true },
    genre: { type: String, default: 'Digital Game', trim: true },
    tier: { type: Number, enum: [1, 2, 3], required: true, index: true },
    regularPrice: { type: Number, required: true, min: 0 },
    coverImage: { type: String, default: '', trim: true },
    accentColor: { type: String, default: '#7C5CFF' },
    description: { type: String, default: '', trim: true },
    active: { type: Boolean, default: true },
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

export const FreeGameModel =
  mongoose.models.FreeGame || mongoose.model('FreeGame', freeGameSchema);
