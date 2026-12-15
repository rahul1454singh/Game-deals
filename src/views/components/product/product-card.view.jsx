/**
 * @file src/views/components/product/product-card.view.jsx
 * @description Unified clean product card matching Image 1 globally: uncluttered top artwork, `Brand: <name>` details below, NPR pricing, and quick add.
 * @layer View
 * @usedBy NewArrivalsSection, OffersSection, TopGearSection, BrandMarqueeSection, ProductListingPage, and ProductCarouselView.
 */

import { Check, ShoppingBag, Star } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { buildProductRoute } from '../../../constants/route-paths.constant.js';
import { useCartController } from '../../../controllers/cart.controller.js';
import { useToastController } from '../../../controllers/toast.controller.js';
import {
  getEffectivePrice,
  getProductGalleryImages,
  getProductImage,
  getProductSavings,
  isProductInStock,
} from '../../../models/product.model.js';
import { flyToCart } from '../../../utils/fly-to-cart.util.js';
import { formatPrice } from '../../../utils/format-price.util.js';
import { ProductVisual } from '../common/product-visual.view.jsx';

const ADDED_FEEDBACK_MS = 1400;

/**
 * Renders the unified Image-1 product card with interactive color swatches, uncluttered white artwork frame, `Brand: <name>` details, NPR pricing, and quick add.
 * @param {{ product: import('../../../models/product.model.js').Product, isDealCard?: boolean }} props - Card props.
 * @returns {JSX.Element} Product card article.
 */
export function ProductCard({ product, isDealCard = false }) {
  const [justAdded, setJustAdded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const addedTimerRef = useRef(null);

  const addItem = useCartController((s) => s.addItem);
  const openDrawer = useCartController((s) => s.openDrawer);
  const deferNextBadgePing = useCartController((s) => s.deferNextBadgePing);
  const triggerBadgePing = useCartController((s) => s.triggerBadgePing);
  const showToast = useToastController((s) => s.showToast);

  const variants = Array.isArray(product.variants) ? product.variants : [];
  const activeVariant = variants[selectedVariantIdx] || variants[0] || null;
  const inStock =
    variants.length > 0 ? isProductInStock(product, activeVariant) : isProductInStock(product);
  const effectivePrice = getEffectivePrice(product, activeVariant);
  const savings = getProductSavings({ ...product, price: effectivePrice });
  const isDeal = isDealCard || savings > 0 || Boolean(product.isDeal);
  const baseProductUrl = buildProductRoute(product.categorySlug, product.slug);
  const productUrl =
    selectedVariantIdx > 0 && activeVariant?.id
      ? `${baseProductUrl}?variant=${encodeURIComponent(activeVariant.id)}`
      : baseProductUrl;
  const galleryImages = getProductGalleryImages(product, activeVariant);
  const primaryImage = getProductImage(product, activeVariant);
  const productImage = isHovered && galleryImages.length > 1 ? galleryImages[1] : primaryImage;

  useEffect(() => {
    setSelectedVariantIdx(0);
  }, [product.id]);

  useEffect(() => {
    return () => {
      if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
    };
  }, []);

  const handleQuickAdd = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!inStock) return;

    const sourceEl = event.currentTarget;
    const prevNoticeId = useCartController.getState().freeGameNotice?.id ?? null;
    deferNextBadgePing();
    const added = addItem(product, activeVariant, 1);
    if (!added) return;

    const latestNotice = useCartController.getState().freeGameNotice;
    const unlockedTier = latestNotice?.type === 'success' && latestNotice.id !== prevNoticeId;

    setJustAdded(true);
    if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
    addedTimerRef.current = setTimeout(() => setJustAdded(false), ADDED_FEEDBACK_MS);

    await flyToCart({ sourceEl, visualTheme: product.visualTheme });
    triggerBadgePing();
    showToast({
      message: unlockedTier
        ? `Added ${product.name} · Free Game Unlocked!`
        : `Added ${product.name} to cart`,
      type: 'success',
      actionLabel: 'View Cart',
      onAction: openDrawer,
    });
  };

  return (
    <article
      className={`dt-card dt-product-card ${
        isDeal ? 'dt-product-card-deal' : ''
      } group flex h-full flex-col overflow-hidden hover:border-primary/50`}
    >
      {/* Pure, uncluttered white-background product visual frame */}
      <Link
        to={productUrl}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="block overflow-hidden border-b border-border/70 bg-white"
      >
        <ProductVisual
          visualTheme={product.visualTheme}
          categorySlug={product.categorySlug}
          brand={product.brand}
          image={productImage}
          imageFit={product.imageFit}
          alt={product.name}
          showLabels={false}
          className="aspect-[5/4] w-full"
        />
      </Link>

      {/* Product Details Below Artwork */}
      <div className="flex flex-1 flex-col justify-between gap-2.5 p-4">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs text-text-muted">
            <span className="truncate">
              Brand: <span className="font-semibold text-text">{product.brand}</span>
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 font-mono text-text">
              <Star className="h-3.5 w-3.5 fill-warning text-warning" aria-hidden="true" />
              {product.rating.toFixed(1)}
            </span>
          </div>

          <Link
            to={productUrl}
            className="line-clamp-2 min-h-[2.5rem] font-heading text-[15px] font-semibold leading-snug text-text transition-colors group-hover:text-primary-text"
          >
            {product.name}
          </Link>

          {variants.length > 1 && (
            <div className="flex items-center gap-1.5 pt-0.5" aria-label="Available colors">
              {variants.slice(0, 4).map((variant, idx) => {
                const isSelected = idx === selectedVariantIdx;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    title={variant.label}
                    aria-label={`Select color ${variant.label}`}
                    aria-pressed={isSelected}
                    onClick={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                      setSelectedVariantIdx(idx);
                    }}
                    className={`h-3.5 w-3.5 rounded-full border transition-transform duration-150 hover:scale-110 ${
                      isSelected
                        ? 'scale-110 border-primary ring-2 ring-primary/40'
                        : 'border-white/30'
                    }`}
                    style={{ backgroundColor: variant.colorHex || '#6B7280' }}
                  />
                );
              })}
              <span className="text-[11px] text-text-muted">{variants.length} colors</span>
            </div>
          )}
        </div>

        <div className="flex items-end justify-between gap-2 border-t border-border/60 pt-2.5">
          <div className="min-w-0">
            <p className="font-mono text-[15px] font-bold text-text">
              {formatPrice(effectivePrice)}
            </p>
            {savings > 0 && (
              <p className="font-mono text-[11px] text-text-muted line-through">
                {formatPrice(product.oldPrice)}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={!inStock}
            data-added={justAdded ? 'true' : undefined}
            aria-label={inStock ? `Add ${product.name} to cart` : `${product.name} is sold out`}
            className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-control px-2.5 text-xs font-semibold transition-colors active:scale-95 disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-text-muted ${
              justAdded
                ? 'bg-success text-[#0B0D12]'
                : 'bg-primary/15 text-primary-text hover:bg-primary hover:text-white'
            }`}
          >
            {justAdded ? (
              <span className="dt-check-pop items-center gap-1">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Added
              </span>
            ) : (
              <>
                <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                {inStock ? 'Add' : 'Sold out'}
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
