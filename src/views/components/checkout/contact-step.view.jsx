/**
 * @file src/views/components/checkout/contact-step.view.jsx
 * @description Step 2 of guest checkout collecting email and validated Nepali mobile number (98/97 + 8 digits) with one-time submit shake errors.
 * @layer View
 * @usedBy CheckoutPage.
 */

/**
 * Renders email and Nepali mobile number contact fields with inline validation errors.
 * @param {object} props - Component props.
 * @param {string} props.email - Customer email value.
 * @param {string} props.phone - Nepali phone input value.
 * @param {Record<string, string>} props.errors - Validation error map.
 * @param {number} [props.errorShakeKey=0] - Increments on submit failure to trigger one-shot shake.
 * @param {(field: string, value: string) => void} props.onChangeField - Field change callback.
 * @returns {JSX.Element} Contact info card.
 */
export function ContactStep({ email, phone, errors, errorShakeKey = 0, onChangeField }) {
  return (
    <div className="dt-card space-y-4 p-5">
      <h2 className="font-heading text-lg font-bold text-text">3. Contact Information</h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="checkout-email" className="block text-xs font-medium text-text-muted">
            Email address *
          </label>
          <input
            id="checkout-email"
            type="email"
            value={email}
            onChange={(e) => onChangeField('email', e.target.value)}
            placeholder="you@example.com"
            className="min-h-[44px] w-full rounded-control border border-border bg-surface-2 px-3.5 text-sm text-text placeholder:text-text-muted"
          />
          {errors.email && (
            <p
              key={`email-err-${errorShakeKey}`}
              className="dt-error-shake text-xs text-danger-text"
            >
              {errors.email}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="checkout-phone" className="block text-xs font-medium text-text-muted">
            Nepali mobile number (98/97 + 8 digits) *
          </label>
          <div className="flex">
            <span className="inline-flex min-h-[44px] items-center rounded-l-control border border-r-0 border-border bg-surface px-3 font-mono text-xs text-text-muted">
              +977
            </span>
            <input
              id="checkout-phone"
              type="tel"
              value={phone}
              onChange={(e) => onChangeField('phone', e.target.value)}
              placeholder="98XXXXXXXX"
              className="min-h-[44px] w-full rounded-r-control border border-border bg-surface-2 px-3.5 font-mono text-sm text-text placeholder:text-text-muted"
            />
          </div>
          {errors.phone && (
            <p
              key={`phone-err-${errorShakeKey}`}
              className="dt-error-shake text-xs text-danger-text"
            >
              {errors.phone}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
