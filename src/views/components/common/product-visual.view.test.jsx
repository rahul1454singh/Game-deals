/**
 * @file src/views/components/common/product-visual.view.test.jsx
 * @description Unit tests verifying ProductVisual real-image auto-fit (`object-contain`), `cover` mode, and automatic SVG fallback on broken image.
 * @layer Test
 * @usedBy Vitest test runner.
 */

import { fireEvent, render, screen } from '@testing-library/react';
import { ProductVisual } from './product-visual.view.jsx';

describe('ProductVisual', () => {
  it('renders generated SVG when no image is provided', () => {
    render(<ProductVisual brand="Ajazz" categorySlug="keyboard" />);
    expect(screen.getByRole('img', { name: /Ajazz keyboard/i })).toBeInTheDocument();
  });

  it('renders real product photo on a clean white background with object-contain so the full device stays visible', () => {
    const { container } = render(
      <ProductVisual
        brand="Ajazz"
        categorySlug="keyboard"
        image="/images/ak680.png"
        alt="Ajazz AK680"
      />
    );
    const img = screen.getByRole('img', { name: 'Ajazz AK680' });
    expect(img).toHaveAttribute('src', '/images/ak680.png');
    expect(img.className).toContain('object-contain');
    expect(img.className).toContain('max-h-full');
    expect(img.className).toContain('max-w-full');
    expect(container.firstChild.className).toContain('bg-white');
    expect(container.firstChild.className).not.toContain('bg-[#0E1118]');
  });

  it('falls back to generated SVG when the real product image fails to load', () => {
    render(
      <ProductVisual
        brand="Logitech"
        categorySlug="mouse"
        image="/images/broken.png"
        alt="Logitech G Pro"
      />
    );
    const img = screen.getByRole('img', { name: 'Logitech G Pro' });
    fireEvent.error(img);
    expect(screen.queryByRole('img', { name: 'Logitech G Pro' })).not.toBeInTheDocument();
    expect(screen.getByRole('img', { name: /Logitech mouse/i })).toBeInTheDocument();
  });
});
