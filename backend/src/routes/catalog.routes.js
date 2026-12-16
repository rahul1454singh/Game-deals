/**
 * @file backend/src/routes/catalog.routes.js
 * @description Public storefront catalog endpoints for products, brands, categories, and free games.
 */

import { Router } from 'express';
import { requireDatabase } from '../middleware/auth.middleware.js';
import { BrandModel } from '../models/brand.model.js';
import { CategoryModel } from '../models/category.model.js';
import { FreeGameModel } from '../models/free-game.model.js';
import { ProductModel } from '../models/product.model.js';
import { PromoConfigModel } from '../models/promo-config.model.js';

export const catalogRouter = Router();

catalogRouter.use(requireDatabase);

const CATALOG_CACHE_TTL_MS = 60_000;
const catalogCache = new Map();
const catalogInFlight = new Map();
let cacheGeneration = 0;

/**
 * Clears the in-memory public catalog cache and detaches any pending cache writes.
 * @returns {void}
 */
export function invalidateCatalogCache() {
  cacheGeneration += 1;
  catalogCache.clear();
  catalogInFlight.clear();
}

/**
 * Normalizes a lean product document so Map-typed `specs` match `toJSON` output.
 * @param {Record<string, any> | null | undefined} product - Lean product object.
 * @returns {Record<string, any> | null | undefined} Normalized product object.
 */
function normalizeLeanProduct(product) {
  if (!product) return product;
  if (product.specs instanceof Map) {
    return {
      ...product,
      specs: Object.fromEntries(product.specs),
    };
  }
  return product;
}

/**
 * Resolves a public catalog query using a 60s TTL cache and in-flight deduplication.
 * Automatically bypassed when `NODE_ENV === 'test'`.
 * @template T
 * @param {string} cacheKey - Cache entry key.
 * @param {() => Promise<T>} fetcher - Uncached database query callback.
 * @returns {Promise<T>} Resolved catalog payload.
 */
async function getCachedCatalogData(cacheKey, fetcher) {
  if (process.env.NODE_ENV === 'test') {
    return fetcher();
  }

  const now = Date.now();
  const cached = catalogCache.get(cacheKey);
  if (cached && cached.expiresAt > now) {
    return cached.data;
  }
  if (cached) {
    catalogCache.delete(cacheKey);
  }

  const existingInFlight = catalogInFlight.get(cacheKey);
  if (existingInFlight) {
    return existingInFlight;
  }

  const generation = cacheGeneration;
  const promise = (async () => {
    try {
      const data = await fetcher();
      if (generation === cacheGeneration && process.env.NODE_ENV !== 'test') {
        catalogCache.set(cacheKey, {
          data,
          expiresAt: Date.now() + CATALOG_CACHE_TTL_MS,
        });
      }
      return data;
    } finally {
      if (catalogInFlight.get(cacheKey) === promise) {
        catalogInFlight.delete(cacheKey);
      }
    }
  })();

  catalogInFlight.set(cacheKey, promise);
  return promise;
}

catalogRouter.get('/products', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.category) {
      filter.categorySlug = String(req.query.category).trim().toLowerCase();
    }
    if (req.query.brand) {
      filter.brandSlug = String(req.query.brand).trim().toLowerCase();
    }
    if (req.query.inStock === 'true') {
      filter.inStock = true;
      filter.stock = { $gt: 0 };
    } else if (req.query.inStock === 'false') {
      filter.$or = [{ inStock: false }, { stock: { $lte: 0 } }];
    }
    if (req.query.q) {
      const escaped = String(req.query.q)
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (escaped) {
        const regex = new RegExp(escaped, 'i');
        filter.$and = [
          ...(filter.$and || []),
          { $or: [{ name: regex }, { brand: regex }, { category: regex }, { sku: regex }] },
        ];
      }
    }

    const fetchProducts = async () => {
      const products = await ProductModel.find(filter)
        .sort({ createdAt: -1 })
        .select('-_id -__v')
        .lean();
      return { products: products.map(normalizeLeanProduct) };
    };

    const isUnfiltered = Object.keys(filter).length === 0;
    const payload = isUnfiltered
      ? await getCachedCatalogData('products:all', fetchProducts)
      : await fetchProducts();
    res.json(payload);
  } catch (err) {
    next(err);
  }
});

catalogRouter.get('/products/:slug', async (req, res, next) => {
  try {
    const identifier = String(req.params.slug || '').trim();
    const product = await ProductModel.findOne({
      $or: [{ slug: identifier.toLowerCase() }, { id: identifier }],
    })
      .select('-_id -__v')
      .lean();
    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ product: normalizeLeanProduct(product) });
  } catch (err) {
    next(err);
  }
});

catalogRouter.get('/brands', async (_req, res, next) => {
  try {
    const payload = await getCachedCatalogData('brands:all', async () => {
      const brands = await BrandModel.find()
        .sort({ featured: -1, name: 1 })
        .select('-_id -__v')
        .lean();
      return { brands };
    });
    res.json(payload);
  } catch (err) {
    next(err);
  }
});

catalogRouter.get('/categories', async (_req, res, next) => {
  try {
    const payload = await getCachedCatalogData('categories:all', async () => {
      const categories = await CategoryModel.find()
        .sort({ isPrimary: -1, name: 1 })
        .select('-_id -__v')
        .lean();
      return { categories };
    });
    res.json(payload);
  } catch (err) {
    next(err);
  }
});

catalogRouter.get('/free-games', async (_req, res, next) => {
  try {
    const payload = await getCachedCatalogData('free-games:all', async () => {
      const [configDoc, gameDocs] = await Promise.all([
        PromoConfigModel.findOne({ key: 'free-games' }).select('-_id -__v').lean(),
        FreeGameModel.find({ active: { $ne: false } })
          .sort({ tier: 1, regularPrice: 1 })
          .select('-_id -__v')
          .lean(),
      ]);

      return {
        tiers: configDoc?.tiers || [],
        games: gameDocs,
      };
    });

    res.json(payload);
  } catch (err) {
    next(err);
  }
});
