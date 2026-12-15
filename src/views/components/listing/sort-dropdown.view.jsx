/**
 * @file src/views/components/listing/sort-dropdown.view.jsx
 * @description Accessible sort order selector (Newest, Price: low to high, Price: high to low).
 * @layer View
 * @usedBy ProductListingPage.
 */

import { SORT_OPTIONS } from '../../../constants/app-config.constant.js';

/**
 * Renders the product catalog sort `<select>` control.
 * @param {{ value: string, onChange: (val: string) => void }} props - Sort control props.
 * @returns {JSX.Element} Sort dropdown wrapper.
 */
export function SortDropdown({ value, onChange }) {
  return (
    <div className="flex items-center gap-2">
      <label htmlFor="catalog-sort" className="text-xs font-medium text-text-muted">
        Sort by
      </label>
      <select
        id="catalog-sort"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-[42px] rounded-control border border-border bg-surface px-3 text-sm font-medium text-text focus:border-signal"
      >
        {SORT_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
