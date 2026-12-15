/**
 * @file src/views/components/product/product-card.view.test.jsx
 * @description Tests interactive color swatch selection on ProductCard.
 * @layer Test
 * @usedBy Vitest test runner.
 */

import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ProductCard } from './product-card.view.jsx';

const sampleProduct = {
  id: 'prod-card-color-test',
  slug: 'test-mouse',
  sku: 'GD-MOUSE-1',
  name: 'Test Wireless Mouse',
  brand: 'Logitech',
  brandSlug: 'logitech',
  category: 'Mouse',
  categorySlug: 'mouse',
  price: 5999,
  oldPrice: 6999,
  isDeal: true,
  isNew: false,
  rating: 4.8,
  reviewCount: 420,
  stock: 8,
  visualTheme: 'obsidian-mouse',
  image: '/images/products/logitech/test-mouse/front.jpg',
  images: [
    '/images/products/logitech/test-mouse/front.jpg',
    '/images/products/logitech/test-mouse/angle-2.jpg',
  ],
  variants: [
    {
      id: 'var-blk',
      label: 'Matte Black',
      colorHex: '#18181B',
      stock: 5,
      priceDelta: 0,
      image: '/images/products/logitech/test-mouse/front.jpg',
      images: [
        '/images/products/logitech/test-mouse/front.jpg',
        '/images/products/logitech/test-mouse/angle-2.jpg',
      ],
    },
    {
      id: 'var-wht',
      label: 'Polar White',
      colorHex: '#F3F4F6',
      stock: 3,
      priceDelta: 0,
      image: '/images/products/logitech/test-mouse/var-wht.jpg',
      images: [
        '/images/products/logitech/test-mouse/var-wht.jpg',
        '/images/products/logitech/test-mouse/var-wht-2.jpg',
      ],
    },
  ],
};

describe('ProductCard interactive color swatches', () => {
  it('switches card photo and variant deep link when another color swatch is clicked', () => {
    render(
      <MemoryRouter>
        <ProductCard product={sampleProduct} />
      </MemoryRouter>
    );

    const img = screen.getByRole('img', { name: /Test Wireless Mouse/i });
    expect(img).toHaveAttribute('src', '/images/products/logitech/test-mouse/front.jpg');

    const whiteSwatch = screen.getByRole('button', { name: /Select color Polar White/i });
    fireEvent.click(whiteSwatch);

    expect(img).toHaveAttribute('src', '/images/products/logitech/test-mouse/var-wht.jpg');
    const detailLinks = screen.getAllByRole('link', { name: /Test Wireless Mouse/i });
    expect(detailLinks.length).toBeGreaterThanOrEqual(1);
    for (const link of detailLinks) {
      expect(link.getAttribute('href')).toBe('/mouse/test-mouse?variant=var-wht');
    }
  });
});
