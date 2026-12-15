/**
 * @file src/controllers/use-count-up.controller.test.js
 * @description Unit tests for useCountUp number interpolation and prefers-reduced-motion instant fallback.
 * @layer Test
 * @usedBy Vitest test runner.
 */

import { act, renderHook } from '@testing-library/react';
import { useCountUp } from './use-count-up.controller.js';

describe('useCountUp', () => {
  const originalMatchMedia = window.matchMedia;
  const originalRaf = window.requestAnimationFrame;
  const originalCancelRaf = window.cancelAnimationFrame;

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
    window.requestAnimationFrame = originalRaf;
    window.cancelAnimationFrame = originalCancelRaf;
    vi.restoreAllMocks();
  });

  it('interpolates from 0 to target with requested decimals across rAF frames', () => {
    let scheduledTick = null;
    window.matchMedia = vi.fn().mockReturnValue({ matches: false });
    window.requestAnimationFrame = vi.fn((cb) => {
      scheduledTick = cb;
      return 42;
    });
    window.cancelAnimationFrame = vi.fn();
    vi.spyOn(performance, 'now').mockReturnValue(0);

    const { result } = renderHook(() =>
      useCountUp({ target: 4.8, active: true, duration: 500, decimals: 1 })
    );

    expect(result.current).toBe(0);
    expect(typeof scheduledTick).toBe('function');

    act(() => {
      scheduledTick(250);
    });
    expect(result.current).toBeGreaterThan(0);
    expect(result.current).toBeLessThan(4.8);

    act(() => {
      scheduledTick(500);
    });
    expect(result.current).toBe(4.8);
  });

  it('snaps immediately to target when prefers-reduced-motion is enabled', () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: true });
    const rafSpy = vi.fn();
    window.requestAnimationFrame = rafSpy;

    const { result } = renderHook(() =>
      useCountUp({ target: 128, active: true, duration: 700, decimals: 0 })
    );

    expect(result.current).toBe(128);
    expect(rafSpy).not.toHaveBeenCalled();
  });

  it('stays at 0 when active is false and animates once activated', () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: true });

    const { result, rerender } = renderHook(
      ({ active }) => useCountUp({ target: 99, active, duration: 400 }),
      { initialProps: { active: false } }
    );

    expect(result.current).toBe(0);

    rerender({ active: true });
    expect(result.current).toBe(99);
  });
});
