/**
 * @file src/controllers/header-scroll.controller.test.js
 * @description Unit tests for navbar auto-hide scroll threshold (50% of first screen) and direction evaluation.
 * @layer Test
 * @usedBy Vitest test runner.
 */

import { evaluateNavbarVisibility } from './header-scroll.controller.js';

describe('header-scroll.controller', () => {
  it('stays visible within the upper half of the first viewport', () => {
    expect(
      evaluateNavbarVisibility({
        currentY: 300,
        lastY: 100,
        viewportHeight: 800,
        previousVisible: true,
      })
    ).toBe(true);
  });

  it('hides when scrolling down past at least half of the first screen', () => {
    expect(
      evaluateNavbarVisibility({
        currentY: 460,
        lastY: 410,
        viewportHeight: 800,
        previousVisible: true,
      })
    ).toBe(false);
  });

  it('reappears immediately when scrolling up', () => {
    expect(
      evaluateNavbarVisibility({
        currentY: 520,
        lastY: 580,
        viewportHeight: 800,
        previousVisible: false,
      })
    ).toBe(true);
  });

  it('stays visible when an interactive menu or drawer is open', () => {
    expect(
      evaluateNavbarVisibility({
        currentY: 900,
        lastY: 600,
        viewportHeight: 800,
        previousVisible: false,
        forceVisible: true,
      })
    ).toBe(true);
  });
});
