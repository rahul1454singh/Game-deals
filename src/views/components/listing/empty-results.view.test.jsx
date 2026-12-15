/**
 * @file src/views/components/listing/empty-results.view.test.jsx
 * @description Tests context-aware empty filter mismatch copy and quick filter recovery buttons.
 * @layer Test
 * @usedBy Vitest test runner.
 */

import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { EmptyResults } from './empty-results.view.jsx';

const sampleBrands = [
  { id: 'b-log', slug: 'logitech', name: 'Logitech' },
  { id: 'b-aja', slug: 'ajazz', name: 'Ajazz' },
];

const sampleCategories = [
  { id: 'c-kb', slug: 'keyboard', name: 'Keyboard' },
  { id: 'c-ms', slug: 'mouse', name: 'Mouse' },
];

const sampleProducts = [
  { id: 'p1', brand: 'Logitech', brandSlug: 'logitech', category: 'Mouse', categorySlug: 'mouse' },
  { id: 'p2', brand: 'Ajazz', brandSlug: 'ajazz', category: 'Keyboard', categorySlug: 'keyboard' },
];

describe('EmptyResults', () => {
  it('explains brand-category mismatches clearly and offers filter switching actions', () => {
    const onClearFilters = vi.fn();
    const onClearFilterKey = vi.fn();

    render(
      <MemoryRouter>
        <EmptyResults
          onClearFilters={onClearFilters}
          onClearFilterKey={onClearFilterKey}
          activeCategoryMeta={sampleCategories[0]}
          filters={{
            categories: ['keyboard'],
            brands: ['logitech'],
            priceRanges: [],
            availability: [],
          }}
          brands={sampleBrands}
          categories={sampleCategories}
          allProducts={sampleProducts}
        />
      </MemoryRouter>
    );

    expect(screen.getByText(/Logitech has no Keyboards right now/i)).toBeInTheDocument();
    expect(screen.getByText(/Logitech currently carries Mouse/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /View all Logitech \(1\)/i })).toHaveAttribute(
      'href',
      '/brands/logitech'
    );

    fireEvent.click(screen.getByRole('button', { name: /Show all Keyboards/i }));
    expect(onClearFilterKey).toHaveBeenCalledWith('brand');

    fireEvent.click(screen.getByRole('button', { name: /Clear filters/i }));
    expect(onClearFilters).toHaveBeenCalledTimes(1);
  });
});
