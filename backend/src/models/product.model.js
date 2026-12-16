/**
 * @file backend/src/models/product.model.js
 * @description Mongoose Product model supporting pasted image URLs, multi-image galleries, variants, and In-Stock / Out-of-Stock toggles.
 */

import mongoose from 'mongoose';

const variantSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true, trim: true },
    colorHex: { type: String, default: '' },
    stock: { type: Number, default: 0, min: 0 },
    priceDelta: { type: Number, default: 0 },
    image: { type: String, default: '', trim: true },
    images: { type: [String], default: [] },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    sku: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    brand: { type: String, required: true, trim: true },
    brandSlug: { type: String, required: true, lowercase: true, trim: true, index: true },
    category: { type: String, required: true, trim: true },
    categorySlug: { type: String, required: true, lowercase: true, trim: true, index: true },
    price: { type: Number, required: true, min: 0 },
    oldPrice: { type: Number, default: null },
    specs: { type: Map, of: String, default: {} },
    keyFeatures: { type: [String], default: [] },
    description: { type: String, default: '' },
    highlightTitle: { type: String, default: '' },
    highlightBody: { type: String, default: '' },
    variants: { type: [variantSchema], default: [] },
    stock: { type: Number, default: 0, min: 0 },
    inStock: { type: Boolean, default: true, index: true },
    isNew: { type: Boolean, default: false },
    isTopGear: { type: Boolean, default: false },
    isDeal: { type: Boolean, default: false },
    rating: { type: Number, default: 4.8, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
    visualTheme: { type: String, default: 'violet-keyboard' },
    image: { type: String, default: '', trim: true },
    images: { type: [String], default: [] },
    imageFit: { type: String, enum: ['contain', 'cover'], default: 'contain' },
    createdAt: { type: String, default: () => new Date().toISOString() },
  },
  {
    timestamps: true,
    suppressReservedKeysWarning: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret._id;
        delete ret.__v;
        if (ret.specs instanceof Map) {
          ret.specs = Object.fromEntries(ret.specs);
        }
        return ret;
      },
    },
  }
);

export const ProductModel = mongoose.models.Product || mongoose.model('Product', productSchema);
