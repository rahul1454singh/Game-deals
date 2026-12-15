/**
 * @file src/utils/theme-transition.util.js
 * @description Executes atomic, zero-lag theme updates in a single paint frame without main-thread stalls or mismatched CSS transitions.
 * @layer Util
 * @usedBy ThemeController and ThemeTransition tests.
 */

let themeSwitchFrameA = null;
let themeSwitchFrameB = null;

/**
 * Applies a theme change synchronously inside a single atomic frame so all UI surfaces switch cleanly together
 * without triggering hundreds of simultaneous CSS color transitions across cards and SVGs.
 * @param {object} params - Transition parameters.
 * @param {() => void} params.applyTheme - Callback updating DOM theme class and store state.
 * @returns {Promise<{ method: 'instant'|'reduced' }>} Resolution detailing transition mode used.
 */
export async function runThemeTransition({ applyTheme }) {
  const prefersReduced =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);

  if (typeof document !== 'undefined' && document.documentElement) {
    const root = document.documentElement;
    if (typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
      if (themeSwitchFrameA !== null) window.cancelAnimationFrame(themeSwitchFrameA);
      if (themeSwitchFrameB !== null) window.cancelAnimationFrame(themeSwitchFrameB);
    }

    root.classList.add('dt-theme-switching');
    applyTheme();

    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      themeSwitchFrameA = window.requestAnimationFrame(() => {
        themeSwitchFrameA = null;
        themeSwitchFrameB = window.requestAnimationFrame(() => {
          themeSwitchFrameB = null;
          root.classList.remove('dt-theme-switching');
        });
      });
    } else {
      root.classList.remove('dt-theme-switching');
    }
  } else {
    applyTheme();
  }

  return { method: prefersReduced ? 'reduced' : 'instant' };
}
