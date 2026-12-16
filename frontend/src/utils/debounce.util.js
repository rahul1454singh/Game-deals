/**
 * @file src/utils/debounce.util.js
 * @description Pure debounce helper with cancel support for rapid UI events.
 * @layer Util
 * @usedBy NewArrivalsController and SearchController.
 */

/**
 * Creates a debounced wrapper around a callback function.
 * @template {(...args: any[]) => any} T
 * @param {T} fn - Target callback to debounce.
 * @param {number} delayMs - Delay duration in milliseconds.
 * @returns {T & { cancel: () => void }} Debounced function with a `.cancel()` method.
 */
export function debounce(fn, delayMs) {
  let timerId = null;

  const debounced = (...args) => {
    if (timerId !== null) {
      clearTimeout(timerId);
    }
    timerId = setTimeout(() => {
      timerId = null;
      fn(...args);
    }, delayMs);
  };

  debounced.cancel = () => {
    if (timerId !== null) {
      clearTimeout(timerId);
      timerId = null;
    }
  };

  return debounced;
}
