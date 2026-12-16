/**
 * @file src/controllers/use-in-view.controller.test.js
 * @description Unit tests for useInView IntersectionObserver hook, useCartBadgePing, and triggerRippleOnPointerDown.
 * @layer Test
 * @usedBy Vitest test runner.
 */

import { act, renderHook } from '@testing-library/react';
import { useCartBadgePing } from './cart.controller.js';
import { triggerRippleOnPointerDown } from './hardware-tester.controller.js';
import { useInView } from './use-in-view.controller.js';

describe('animation hooks & helpers', () => {
  const originalIntersectionObserver = window.IntersectionObserver;
  const originalMatchMedia = window.matchMedia;

  afterEach(() => {
    window.IntersectionObserver = originalIntersectionObserver;
    window.matchMedia = originalMatchMedia;
    vi.restoreAllMocks();
  });

  describe('useInView', () => {
    it('observes element at threshold 0.15 and reveals when intersecting', () => {
      let observerCallback = null;
      let observedOptions = null;
      const observeSpy = vi.fn();
      const disconnectSpy = vi.fn();

      window.matchMedia = vi.fn().mockReturnValue({ matches: false });
      window.IntersectionObserver = vi.fn(function MockObserver(cb, options) {
        observerCallback = cb;
        observedOptions = options;
        return {
          observe: observeSpy,
          disconnect: disconnectSpy,
        };
      });

      const node = document.createElement('section');
      const { result, rerender } = renderHook(() => {
        const hook = useInView(0.15);
        hook.ref.current = node;
        return hook;
      });

      // Trigger effect after ref assignment
      rerender();

      expect(observedOptions).toMatchObject({ threshold: 0.15 });
      expect(observeSpy).toHaveBeenCalledWith(node);
      expect(result.current.isInView).toBe(false);

      act(() => {
        observerCallback([{ isIntersecting: true }]);
      });

      expect(result.current.isInView).toBe(true);
      expect(disconnectSpy).toHaveBeenCalled();
    });

    it('reveals immediately on small intersectionRatio > 0 with low threshold', () => {
      let observerCallback = null;
      let observedOptions = null;

      window.matchMedia = vi.fn().mockReturnValue({ matches: false });
      window.IntersectionObserver = vi.fn(function MockObserver(cb, options) {
        observerCallback = cb;
        observedOptions = options;
        return { observe: vi.fn(), disconnect: vi.fn() };
      });

      const node = document.createElement('div');
      const { result, rerender } = renderHook(() => {
        const hook = useInView(0.04);
        hook.ref.current = node;
        return hook;
      });
      rerender();

      expect(observedOptions).toMatchObject({ threshold: 0.04 });
      act(() => {
        observerCallback([{ isIntersecting: false, intersectionRatio: 0.05 }]);
      });
      expect(result.current.isInView).toBe(true);
    });

    it('marks isInView true immediately when prefers-reduced-motion is enabled', () => {
      window.matchMedia = vi.fn().mockReturnValue({ matches: true });
      const node = document.createElement('section');

      const { result, rerender } = renderHook(() => {
        const hook = useInView(0.15);
        hook.ref.current = node;
        return hook;
      });
      rerender();

      expect(result.current.isInView).toBe(true);
    });
  });

  describe('useCartBadgePing', () => {
    it('does not ping on initial mount, pings on count change, and clears on stopPing', () => {
      vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
        cb(0);
        return 1;
      });

      const { result, rerender } = renderHook(({ count }) => useCartBadgePing(count), {
        initialProps: { count: 2 },
      });

      expect(result.current.isPinging).toBe(false);

      rerender({ count: 3 });
      expect(result.current.isPinging).toBe(true);

      act(() => {
        result.current.stopPing();
      });
      expect(result.current.isPinging).toBe(false);
    });
  });

  describe('triggerRippleOnPointerDown', () => {
    it('appends span.dt-ripple at pointer offset and removes it on animationend', () => {
      const container = document.createElement('div');
      container.getBoundingClientRect = () => ({ left: 100, top: 50 });

      triggerRippleOnPointerDown({
        currentTarget: container,
        clientX: 145,
        clientY: 82,
      });

      const ripple = container.querySelector('span.dt-ripple');
      expect(ripple).not.toBeNull();
      expect(ripple.style.left).toBe('45px');
      expect(ripple.style.top).toBe('32px');

      ripple.dispatchEvent(new Event('animationend'));
      expect(container.querySelector('span.dt-ripple')).toBeNull();
    });
  });
});
