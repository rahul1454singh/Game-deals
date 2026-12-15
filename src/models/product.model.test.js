/**
 * @file src/models/product.model.test.js
 * @description Unit tests for product real-image resolution helpers.
 * @layer Test
 * @usedBy Vitest test runner.
 */

import { getProductGalleryImages, getProductImage } from './product.model.js';

describe('product.model image helpers', () => {
  it('resolves primary image from image or first valid images entry', () => {
    expect(getProductImage(null)).toBe('');
    expect(getProductImage({ image: ' /images/kb.png ' })).toBe('/images/kb.png');
    expect(getProductImage({ images: ['', ' https://cdn.example.com/mouse.webp '] })).toBe(
      'https://cdn.example.com/mouse.webp'
    );
  });

  it('resolves full gallery images list with primary image fallback', () => {
    expect(getProductGalleryImages({ image: '/images/front.png' })).toEqual(['/images/front.png']);
    expect(
      getProductGalleryImages({
        image: '/images/front.png',
        images: ['/images/a.png', '   ', '/images/b.png'],
      })
    ).toEqual(['/images/a.png', '/images/b.png']);
    expect(getProductGalleryImages({})).toEqual([]);
  });

  it('prioritizes selected variant images when resolving product and gallery media', () => {
    const product = {
      image: '/images/black.png',
      images: ['/images/black.png', '/images/side.png'],
    };
    const whiteVariant = { id: 'var-wht', label: 'White', image: '/images/white.png' };

    expect(getProductImage(product, whiteVariant)).toBe('/images/white.png');
    expect(getProductGalleryImages(product, whiteVariant)).toEqual([
      '/images/white.png',
      '/images/black.png',
      '/images/side.png',
    ]);
  });

  it('isolates per-color multi-angle galleries when variant.images is defined', () => {
    const product = {
      image: '/images/silver-front.jpg',
      images: ['/images/silver-front.jpg', '/images/silver-back.jpg'],
    };
    const blackVariant = {
      id: 'var-blk',
      label: 'Black',
      image: '/images/black-front.jpg',
      images: ['/images/black-front.jpg', '/images/black-side.jpg', '/images/black-top.jpg'],
    };

    expect(getProductGalleryImages(product, blackVariant)).toEqual([
      '/images/black-front.jpg',
      '/images/black-side.jpg',
      '/images/black-top.jpg',
    ]);
  });
});
