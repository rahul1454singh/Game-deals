/**
 * @file src/data/products.data.test.js
 * @description Validates catalog media integrity, variant galleries, price buckets, and brand/category coverage.
 * @layer Test
 * @usedBy Vitest test runner.
 */

import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { PRICE_FILTER_RANGES } from '../constants/app-config.constant.js';
import brandsData from './brands.data.json';
import categoriesData from './categories.data.json';
import productsData from './products.data.json';

describe('products catalog integrity', () => {
  it('ensures every product has multiple local images on disk, unique slugs, and no placeholders or cross-product dupes', () => {
    expect(productsData.length).toBeGreaterThanOrEqual(70);

    const seenSlugs = new Set();
    const md5ToSlugs = new Map();

    for (const product of productsData) {
      expect(seenSlugs.has(product.slug), `Duplicate slug: ${product.slug}`).toBe(false);
      seenSlugs.add(product.slug);

      expect(Array.isArray(product.images)).toBe(true);
      expect(product.images.length).toBeGreaterThanOrEqual(3);

      const allPaths = new Set([
        product.image,
        ...product.images,
        ...(product.variants || []).flatMap((v) => [v.image, ...(v.images || [])].filter(Boolean)),
      ]);

      for (const relPath of allPaths) {
        const diskPath = path.resolve(process.cwd(), 'public', relPath.replace(/^\//, ''));
        expect(fs.existsSync(diskPath), `Missing image file for ${product.slug}: ${diskPath}`).toBe(
          true
        );
        const buf = fs.readFileSync(diskPath);
        expect(buf.length).toBeGreaterThan(2048);
        expect(buf.length, `BestBuy Image Unavailable placeholder detected: ${diskPath}`).not.toBe(
          14867
        );

        const hash = crypto.createHash('md5').update(buf).digest('hex');
        if (!md5ToSlugs.has(hash)) md5ToSlugs.set(hash, new Set());
        md5ToSlugs.get(hash).add(product.slug);
      }

      if (product.isDeal) {
        expect(product.oldPrice).toBeGreaterThan(product.price);
      }
    }

    for (const [hash, slugs] of md5ToSlugs.entries()) {
      expect(
        slugs.size,
        `Duplicate image MD5 ${hash} across products: ${[...slugs].join(', ')}`
      ).toBe(1);
    }
  });

  it('ensures every brand, category, and price range has valid products with multi-angle galleries', () => {
    for (const brand of brandsData) {
      const items = productsData.filter((p) => p.brandSlug === brand.slug);
      expect(items.length, `Brand ${brand.slug} should have items`).toBeGreaterThan(0);
    }

    for (const category of categoriesData) {
      const items = productsData.filter((p) => p.categorySlug === category.slug);
      expect(items.length, `Category ${category.slug} should have items`).toBeGreaterThan(0);
    }

    for (const range of PRICE_FILTER_RANGES) {
      const items = productsData.filter((p) => p.price >= range.min && p.price <= range.max);
      expect(items.length, `Price range ${range.id} should have items`).toBeGreaterThanOrEqual(5);
    }
  });
});
