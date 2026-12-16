/**
 * @file src/views/components/product/purchase-panel.view.test.jsx
 * @description Tests Flipkart-style color thumbnail variant selection in PurchasePanel.
 * @layer Test
 * @usedBy Vitest test runner.
 */

import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { PurchasePanel } from './purchase-panel.view.jsx';

const sampleProduct = {
  id: 'prod-test-kb',
  slug: 'test-kb',
  sku: 'GD-TEST-1',
  name: 'Test Wireless Keyboard',
  brand: 'Ajazz',
  brandSlug: 'ajazz',
  category: 'Keyboard',
  categorySlug: 'keyboard',
  price: 9999,
  oldPrice: null,
  rating: 4.8,
  reviewCount: 250,
  visualTheme: 'violet-keyboard',
  image: '/images/silver.jpg',
  variants: [
    {
      id: 'var-slv',
      label: 'Silver',
      colorHex: '#E2E8F0',
      stock: 5,
      priceDelta: 0,
      image: '/images/silver.jpg',
    },
    {
      id: 'var-blk',
      label: 'Black',
      colorHex: '#111827',
      stock: 4,
      priceDelta: 300,
      image: '/images/black.jpg',
    },
  ],
};

describe('PurchasePanel color thumbnail switcher', () => {
  it('renders color variant photo thumbnails and switches selected variant on click', () => {
    const onSelectVariant = vi.fn();

    render(
      <MemoryRouter>
        <PurchasePanel
          product={sampleProduct}
          selectedVariant={sampleProduct.variants[0]}
          availableStock={5}
          effectivePrice={9999}
          quantity={1}
          onSelectVariant={onSelectVariant}
          onUpdateQuantity={vi.fn()}
        />
      </MemoryRouter>
    );

    expect(screen.getByText('Selected Color / Edition')).toBeInTheDocument();
    const silverImg = screen.getByRole('img', { name: 'Silver' });
    const blackImg = screen.getByRole('img', { name: 'Black' });
    expect(silverImg).toHaveAttribute('src', '/images/silver.jpg');
    expect(blackImg).toHaveAttribute('src', '/images/black.jpg');

    const blackRadio = screen.getByRole('radio', { name: /Black/i });
    fireEvent.click(blackRadio);
    expect(onSelectVariant).toHaveBeenCalledWith('var-blk');
  });
});
