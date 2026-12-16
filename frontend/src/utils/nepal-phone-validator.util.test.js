/**
 * @file src/utils/nepal-phone-validator.util.test.js
 * @description Unit tests for Nepal mobile phone validation (98/97 + 8 digits) and +977 normalization.
 * @layer Test
 * @usedBy Vitest test runner.
 */

import { normalizeNepalPhone, validateNepalPhone } from './nepal-phone-validator.util.js';

describe('nepal-phone-validator.util', () => {
  it('accepts valid 98 and 97 10-digit Nepali mobile numbers', () => {
    expect(validateNepalPhone('9841234567')).toEqual({
      valid: true,
      normalized: '9841234567',
      error: '',
    });
    expect(validateNepalPhone('9701234567')).toEqual({
      valid: true,
      normalized: '9701234567',
      error: '',
    });
  });

  it('normalizes +977 prefix, spaces, and hyphens before validating', () => {
    expect(normalizeNepalPhone('+977 980-1234567')).toBe('9801234567');
    expect(validateNepalPhone('+977 980-1234567').valid).toBe(true);
    expect(validateNepalPhone('9779812345678').valid).toBe(true);
  });

  it('rejects empty, short, or non-98/97 numbers with clear errors', () => {
    expect(validateNepalPhone('').valid).toBe(false);
    expect(validateNepalPhone('9612345678').valid).toBe(false);
    expect(validateNepalPhone('98412345').valid).toBe(false);
    expect(validateNepalPhone('98412345678').valid).toBe(false);
  });
});
