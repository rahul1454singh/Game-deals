/**
 * @file src/utils/theme-transition.util.test.js
 * @description Unit tests for atomic lag-free runThemeTransition helper and prefers-reduced-motion reporting.
 * @layer Test
 * @usedBy Vitest test runner.
 */

import { runThemeTransition } from './theme-transition.util.js';

describe('runThemeTransition', () => {
  const originalMatchMedia = window.matchMedia;

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
    vi.restoreAllMocks();
  });

  it('invokes applyTheme atomically with instant method when motion is allowed', async () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: false });
    const applyTheme = vi.fn();

    const result = await runThemeTransition({ applyTheme });

    expect(result).toEqual({ method: 'instant' });
    expect(applyTheme).toHaveBeenCalledTimes(1);
  });

  it('suppresses non-icon transitions via dt-theme-switching during applyTheme and cleans up after rAF', async () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: false });
    const rafQueue = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      rafQueue.push(cb);
      return rafQueue.length;
    });

    let hadClassDuringApply = false;
    await runThemeTransition({
      applyTheme: () => {
        hadClassDuringApply = document.documentElement.classList.contains('dt-theme-switching');
      },
    });

    expect(hadClassDuringApply).toBe(true);
    expect(document.documentElement.classList.contains('dt-theme-switching')).toBe(true);

    // First frame schedules second frame; second frame cleans up class cleanly
    rafQueue.shift()();
    expect(document.documentElement.classList.contains('dt-theme-switching')).toBe(true);
    rafQueue.shift()();
    expect(document.documentElement.classList.contains('dt-theme-switching')).toBe(false);
  });

  it('invokes applyTheme cleanly when prefers-reduced-motion is enabled', async () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: true });
    const applyTheme = vi.fn();

    const result = await runThemeTransition({ applyTheme });

    expect(result).toEqual({ method: 'reduced' });
    expect(applyTheme).toHaveBeenCalledTimes(1);
  });
});
