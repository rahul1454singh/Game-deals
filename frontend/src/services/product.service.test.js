/**
 * @file src/services/product.service.test.js
 * @description Unit tests verifying catalog sync deduplication, 30s TTL caching, per-caller AbortSignal handling, and forced refreshes.
 * @layer Test
 * @usedBy Vitest test runner.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

async function loadFreshCatalogModule(apiRequestImpl) {
  vi.resetModules();
  const apiRequest = vi.fn(apiRequestImpl);
  const shouldUseBackendApi = vi.fn(() => true);

  vi.doMock('./api.service.js', async (importOriginal) => {
    const actual = await importOriginal();
    return {
      ...actual,
      apiRequest,
      shouldUseBackendApi,
    };
  });

  const mod = await import('./product.service.js');
  return { ...mod, apiRequest, shouldUseBackendApi };
}

describe('product.service catalog deduplication & caching', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-15T10:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.doUnmock('./api.service.js');
    vi.restoreAllMocks();
  });

  it('deduplicates concurrent syncCatalogFromBackend calls and caches for 30s', async () => {
    let resolveProducts;
    let productsCallCount = 0;
    const { syncCatalogFromBackend, apiRequest } = await loadFreshCatalogModule((path) => {
      if (path === '/api/products') {
        productsCallCount += 1;
        if (productsCallCount === 1) {
          return new Promise((resolve) => {
            resolveProducts = () => resolve({ products: [{ id: 'p-live', slug: 'live-item' }] });
          });
        }
        return Promise.resolve({ products: [{ id: 'p-live-2', slug: 'live-item-2' }] });
      }
      if (path === '/api/brands') return Promise.resolve({ brands: [{ id: 'b-live' }] });
      if (path === '/api/categories') return Promise.resolve({ categories: [{ id: 'c-live' }] });
      return Promise.resolve({});
    });

    const p1 = syncCatalogFromBackend();
    const p2 = syncCatalogFromBackend();
    const p3 = syncCatalogFromBackend();

    expect(apiRequest).toHaveBeenCalledTimes(3);
    expect(apiRequest).toHaveBeenCalledWith('/api/products');
    expect(apiRequest).toHaveBeenCalledWith('/api/brands');
    expect(apiRequest).toHaveBeenCalledWith('/api/categories');

    resolveProducts();
    const [r1, r2, r3] = await Promise.all([p1, p2, p3]);
    expect(r1.products).toEqual([{ id: 'p-live', slug: 'live-item' }]);
    expect(r2.products).toEqual(r1.products);
    expect(r3.products).toEqual(r1.products);

    // Within 30s TTL -> uses cache, zero extra HTTP requests
    await vi.advanceTimersByTimeAsync(15_000);
    const r4 = await syncCatalogFromBackend();
    expect(apiRequest).toHaveBeenCalledTimes(3);
    expect(r4.products).toEqual(r1.products);

    // Past 30s TTL -> refreshes
    await vi.advanceTimersByTimeAsync(16_000);
    await syncCatalogFromBackend();
    expect(apiRequest).toHaveBeenCalledTimes(6);
  });

  it('aborts only the cancelling caller without aborting shared apiRequest calls', async () => {
    let resolveProducts;
    const { syncCatalogFromBackend, apiRequest } = await loadFreshCatalogModule((path) => {
      if (path === '/api/products') {
        return new Promise((resolve) => {
          resolveProducts = () => resolve({ products: [{ id: 'p-2', slug: 'shared-item' }] });
        });
      }
      if (path === '/api/brands') return Promise.resolve({ brands: [] });
      if (path === '/api/categories') return Promise.resolve({ categories: [] });
      return Promise.resolve({});
    });

    const ac1 = new AbortController();
    const ac2 = new AbortController();

    const caller1 = syncCatalogFromBackend(ac1.signal);
    const caller2 = syncCatalogFromBackend({ signal: ac2.signal });

    ac1.abort();
    await expect(caller1).rejects.toMatchObject({ name: 'AbortError' });

    resolveProducts();
    const res2 = await caller2;
    expect(res2.products).toEqual([{ id: 'p-2', slug: 'shared-item' }]);
    expect(apiRequest).toHaveBeenCalledTimes(3);
    for (const call of apiRequest.mock.calls) {
      expect(call.length).toBe(1);
    }
  });

  it('supports { force: true } bypass and updates lastCatalogSyncAt inside setCatalogCache', async () => {
    const { syncCatalogFromBackend, setCatalogCache, apiRequest } = await loadFreshCatalogModule(
      (path) => {
        if (path === '/api/products') return Promise.resolve({ products: [{ id: 'p-fresh' }] });
        if (path === '/api/brands') return Promise.resolve({ brands: [] });
        if (path === '/api/categories') return Promise.resolve({ categories: [] });
        return Promise.resolve({});
      }
    );

    setCatalogCache({ products: [{ id: 'p-admin-edited' }] });
    const cachedRes = await syncCatalogFromBackend();
    expect(apiRequest).not.toHaveBeenCalled();
    expect(cachedRes.products).toEqual([{ id: 'p-admin-edited' }]);

    const forcedRes = await syncCatalogFromBackend({ force: true });
    expect(apiRequest).toHaveBeenCalledTimes(3);
    expect(forcedRes.products).toEqual([{ id: 'p-fresh' }]);
  });
});
