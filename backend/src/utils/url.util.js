/**
 * @file backend/src/utils/url.util.js
 * @description Image URL safety normalizer allowing safe http(s) URLs and local `/uploads/...` paths while blocking script schemes.
 */

export const MAX_PRODUCT_IMAGES = 6;

/**
 * Validates and cleans a single media URL or `/uploads/...` path.
 * Rejects dangerous protocols such as `javascript:` or `data:`.
 * @param {string} rawUrl - Raw image URL or local upload path.
 * @returns {string} Cleaned URL or empty string if empty/unsafe.
 */
export function sanitizeMediaUrl(rawUrl) {
  const trimmed = String(rawUrl ?? '').trim();
  if (!trimmed) return '';

  if (
    trimmed.startsWith('/images/') ||
    trimmed.startsWith('/uploads/') ||
    trimmed.startsWith('/assets/')
  ) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

/**
 * Normalizes and deduplicates an array or delimited string of image URLs, rejecting unsafe URLs.
 * @param {string[]|string} rawImages - Raw gallery image URLs/paths.
 * @param {string} [primaryImage=''] - Optional primary image URL/path.
 * @returns {{ urls: string[], invalidUrls: string[], exceedsLimit: boolean }} Validated gallery result.
 */
export function normalizeProductImages(rawImages, primaryImage = '') {
  const list = Array.isArray(rawImages)
    ? rawImages
    : typeof rawImages === 'string'
      ? rawImages.split(/[\n,]/)
      : [];

  const merged = [primaryImage, ...list]
    .map((item) => String(item ?? '').trim())
    .filter(Boolean);

  const uniqueRaw = [...new Set(merged)];
  const invalidUrls = [];
  const validUrls = [];

  for (const item of uniqueRaw) {
    const clean = sanitizeMediaUrl(item);
    if (!clean) {
      invalidUrls.push(item);
    } else if (!validUrls.includes(clean)) {
      validUrls.push(clean);
    }
  }

  return {
    urls: validUrls,
    invalidUrls,
    exceedsLimit: validUrls.length > MAX_PRODUCT_IMAGES,
  };
}
