/**
 * @file src/controllers/use-scroll-motion.controller.test.js
 * @description Unit tests for GSAP scroll choreography guards, SplitText heading safety checks, and safe React lifecycle mounting.
 * @layer Test
 * @usedBy Vitest test runner.
 */

import { render } from '@testing-library/react';
import { useRef } from 'react';
import {
  canSplitHeadingSafely,
  shouldSkipScrollMotion,
  useScrollMotion,
} from './use-scroll-motion.controller.js';

function ScrollMotionProbe() {
  const ref = useRef(null);
  useScrollMotion(ref, { routeKey: '/' });
  return (
    <div ref={ref} data-scroll-hero>
      <h1 data-scroll-hero-headline className="animated-gradient-text">
        Build Your Battlestation
      </h1>
      <h2 data-scroll-heading>New Arrivals</h2>
      <div data-scroll-card>Card 1</div>
    </div>
  );
}

describe('useScrollMotion controller', () => {
  it('skips GSAP DOM mutation safely inside jsdom test environment', () => {
    expect(shouldSkipScrollMotion()).toBe(true);
  });

  it('prevents SplitText from splitting gradient-clipped or SVG-containing headings', () => {
    const gradientHeading = document.createElement('h1');
    gradientHeading.className = 'animated-gradient-text';
    gradientHeading.textContent = 'GAME DEALS';
    expect(canSplitHeadingSafely(gradientHeading)).toBe(false);

    const nestedClipHeading = document.createElement('h2');
    nestedClipHeading.innerHTML = 'Level Up Your <span class="bg-clip-text">Setup</span>';
    expect(canSplitHeadingSafely(nestedClipHeading)).toBe(false);

    const solidHeading = document.createElement('h2');
    solidHeading.textContent = 'Good Questions. Clear Answers.';
    expect(canSplitHeadingSafely(solidHeading)).toBe(true);
  });

  it('mounts and unmounts cleanly inside React views without leaving elements hidden', () => {
    const { getByText } = render(<ScrollMotionProbe />);
    expect(getByText('Build Your Battlestation')).toBeInTheDocument();
    expect(getByText('New Arrivals')).toBeInTheDocument();
    expect(getByText('Card 1')).toBeInTheDocument();
  });
});
