/**
 * @file backend/src/models/brand.model.js
 * @description Mongoose Brand model supporting full Admin create/edit/delete and optional pasted logo URLs.
 */

import mongoose from 'mongoose';

const brandSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    name: { type: String, required: true, trim: true },
    origin: { type: String, default: 'Gaming Hardware', trim: true },
    tagline: { type: String, default: '', trim: true },
    logoUrl: { type: String, default: '', trim: true },
    featured: { type: Boolean, default: false },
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

export const BrandModel = mongoose.models.Brand || mongoose.model('Brand', brandSchema);
