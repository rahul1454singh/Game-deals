/**
 * @file backend/src/models/category.model.js
 * @description Mongoose Category model matching storefront category metadata.
 */

import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    name: { type: String, required: true, trim: true },
    iconName: { type: String, default: 'Package', trim: true },
    description: { type: String, default: '', trim: true },
    isPrimary: { type: Boolean, default: true },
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

export const CategoryModel =
  mongoose.models.Category || mongoose.model('Category', categorySchema);
