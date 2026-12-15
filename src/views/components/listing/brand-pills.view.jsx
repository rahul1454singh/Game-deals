/**
 * @file src/views/components/listing/brand-pills.view.jsx
 * @description Horizontal scrollable quick brand filter pills displayed above the product grid.
 * @layer View
 * @usedBy ProductListingPage.
 */

/**
 * Renders horizontal quick-select brand pills.
 * @param {object} props - Component props.
 * @param {Array<import('../../../models/category.model.js').Brand>} props.brands - Brand list.
 * @param {string[]} props.selectedBrands - Currently active brand slugs.
 * @param {(brandSlug: string) => void} props.onSelectBrand - Click handler.
 * @returns {JSX.Element} Quick brand filter bar.
 */
export function BrandPills({ brands, selectedBrands, onSelectBrand }) {
  return (
    <div
      className="dt-thin-scroll flex gap-2 overflow-x-auto pb-2"
      aria-label="Quick brand filters"
    >
      <button
        type="button"
        onClick={() => onSelectBrand('all')}
        className={`min-h-[38px] shrink-0 rounded-pill border px-3.5 text-xs font-semibold transition-colors ${
          selectedBrands.length === 0
            ? 'border-primary bg-primary text-white'
            : 'border-border bg-surface text-text-muted hover:border-primary/50 hover:text-text'
        }`}
      >
        All Brands
      </button>
      {brands.map((brand) => {
        const active = selectedBrands.includes(brand.slug);
        return (
          <button
            key={brand.id}
            type="button"
            onClick={() => onSelectBrand(brand.slug)}
            className={`min-h-[38px] shrink-0 rounded-pill border px-3.5 text-xs font-medium transition-colors ${
              active
                ? 'border-primary bg-primary text-white'
                : 'border-border bg-surface text-text-muted hover:border-primary/50 hover:text-text'
            }`}
          >
            {brand.name}
          </button>
        );
      })}
    </div>
  );
}
