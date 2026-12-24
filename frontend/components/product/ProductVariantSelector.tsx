"use client";

import { useEffect, useMemo, useState } from "react";
import { ShoppingCart, Check, Minus, Plus } from "lucide-react";
import { AddToCartButton } from "@/components/cart/AddToCartButton";
import { StickyAddToCartBar } from "@/components/product/StickyAddToCartBar";
import { formatPrice } from "@/lib/format-price";
import {
  isBuyableVariant,
  maxAddableQuantity,
  resolveBuyableVariant,
} from "@/lib/product-variant-stock";
import { cn } from "@/lib/utils";
import type { Product, ProductVariant } from "@/types/product";

interface ProductVariantSelectorProps {
  product: Product;
  defaultVariant: ProductVariant;
  /** Thumb shown in the sticky bar — the PDP already applied its placeholder fallback. */
  productImageSrc: string;
  productImageAlt: string;
}

export function ProductVariantSelector({
  product,
  defaultVariant,
  productImageSrc,
  productImageAlt,
}: ProductVariantSelectorProps) {
  // Prefer a variant the customer can actually buy: a product whose default size is
  // sold out but whose 1kg is in stock should land on the 1kg, not on a dead CTA.
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant>(
    () => resolveBuyableVariant(product.variants, defaultVariant) ?? defaultVariant,
  );
  const [quantity, setQuantity] = useState(1);

  // `?variant=<id>` deep-links (e.g. from order history) preselect that variant. Read from
  // window on mount — NOT useSearchParams — so the statically-rendered PDP needs no Suspense
  // boundary and stays fully ISR-cacheable. An explicit deep-link wins even when that variant
  // is sold out: the CTA below is gated, so the customer sees the truth about what they asked for.
  useEffect(() => {
    const requestedId = new URLSearchParams(window.location.search).get("variant");
    if (!requestedId) return;
    const requested = product.variants.find((v) => v.id === requestedId);
    if (requested) setSelectedVariant(requested);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hasDiscount =
    typeof selectedVariant?.compareAtPrice === "number" &&
    selectedVariant.compareAtPrice > selectedVariant.price;

  const canBuySelected = isBuyableVariant(selectedVariant);
  const maxQuantity = useMemo(
    () => maxAddableQuantity(selectedVariant),
    [selectedVariant],
  );
  // Never let the displayed number exceed what can actually be bought — switching from a
  // deep-stocked size to one with 2 left must pull the stepper back down with it.
  const effectiveQuantity = canBuySelected
    ? Math.min(Math.max(quantity, 1), Math.max(maxQuantity, 1))
    : 1;
  const lowStockCount =
    canBuySelected && selectedVariant.lowStock
      ? selectedVariant.availableQuantity
      : null;
  const hasOtherBuyableVariant = product.variants.some(isBuyableVariant);

  const handleSelect = (variant: ProductVariant) => {
    setSelectedVariant(variant);
    setQuantity((current) =>
      Math.min(current, Math.max(maxAddableQuantity(variant), 1)),
    );
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Variant cards */}
      {product.variants.length > 1 && (
        <div className="flex flex-col gap-3">
          <p className="text-sm font-bold text-foreground">
            Select Pack Size
          </p>
          <div
            className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3"
            role="group"
            aria-label="Select pack size"
          >
            {product.variants.map((v) => {
              const buyable = isBuyableVariant(v);
              const isSelected = v.id === selectedVariant?.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => handleSelect(v)}
                  disabled={!buyable}
                  aria-pressed={isSelected}
                  aria-label={buyable ? `${v.name} — ${formatPrice(v.price)}` : `${v.name} — sold out`}
                  className={cn(
                    "relative flex flex-col items-start gap-1 rounded-xl border-2 px-4 py-3 text-left transition-all focus-visible:ring-2 focus-visible:ring-brand-maroon/40",
                    !buyable
                      ? "cursor-not-allowed border-dashed border-border bg-secondary/50"
                      : isSelected
                        ? "border-brand-maroon bg-brand-maroon/[0.03]"
                        : "border-border hover:border-brand-maroon/40",
                  )}
                >
                  {isSelected && buyable && (
                    <span className="absolute right-2 top-2 flex size-5 items-center justify-center rounded-full bg-brand-maroon text-white">
                      <Check className="size-3" strokeWidth={3} aria-hidden />
                    </span>
                  )}
                  {/* Sold out is signalled three ways — strikethrough, a text label and the
                      dashed/greyed card — so it never depends on colour alone. */}
                  <span
                    className={cn(
                      "text-sm font-semibold",
                      buyable ? "text-foreground" : "text-muted-foreground line-through",
                    )}
                  >
                    {v.name}
                  </span>
                  {buyable ? (
                    <span className="text-base font-bold text-brand-maroon font-price">
                      {formatPrice(v.price)}
                    </span>
                  ) : (
                    <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                      Sold out
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Selected size + price summary */}
      <div className="flex items-center justify-between rounded-xl border border-border bg-secondary/40 px-5 py-3.5">
        <div className="flex flex-col">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Selected Size
          </span>
          <span className="mt-0.5 text-sm font-bold text-foreground">
            {selectedVariant?.name ?? "—"}
          </span>
          <span className="mt-0.5 text-[11px] text-muted-foreground">
            (Inclusive of all taxes)
          </span>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Price
          </span>
          <div className="flex items-baseline gap-2">
            {hasDiscount && selectedVariant?.compareAtPrice && (
              <span className="text-sm text-muted-foreground line-through font-price">
                {formatPrice(selectedVariant.compareAtPrice)}
              </span>
            )}
            <span className="text-2xl font-bold text-brand-maroon font-price">
              {formatPrice(selectedVariant?.price ?? 0)}
            </span>
          </div>
        </div>
      </div>

      {/* Low-stock urgency — rendered only with a real figure from the backend.
          `availableQuantity === null` means "comfortably in stock": show no number. */}
      {lowStockCount !== null ? (
        <p
          role="status"
          className="w-fit rounded-full bg-brand-maroon/10 px-3 py-1.5 text-xs font-bold text-brand-maroon"
        >
          Only {lowStockCount} left in stock
        </p>
      ) : null}

      {/* Quantity + CTA — id used by StickyAddToCartBar IntersectionObserver.
          Gated on the SELECTED variant, not the product: product-level `inStock` only
          means "at least one variant is buyable". */}
      {canBuySelected ? (
        <div className="flex flex-col gap-2">
          <div id="pdp-atc-anchor" className="flex flex-row items-stretch gap-3">
            {/* Quantity selector — bounded by what the selected variant can actually supply */}
            <div className="flex h-[3.25rem] sm:h-14 items-center gap-0 rounded-full border border-border bg-brand-cream">
              <button
                type="button"
                onClick={() => setQuantity(Math.max(1, effectiveQuantity - 1))}
                disabled={effectiveQuantity <= 1}
                className="flex h-full w-11 items-center justify-center text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40"
                aria-label="Decrease quantity"
              >
                <Minus className="size-4" aria-hidden />
              </button>
              <span
                aria-live="polite"
                className="flex h-full w-10 items-center justify-center border-x border-border text-sm font-bold text-foreground"
              >
                {effectiveQuantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity(Math.min(maxQuantity, effectiveQuantity + 1))}
                disabled={effectiveQuantity >= maxQuantity}
                className="flex h-full w-11 items-center justify-center text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40"
                aria-label="Increase quantity"
              >
                <Plus className="size-4" aria-hidden />
              </button>
            </div>

            <AddToCartButton
              variantId={selectedVariant.id}
              quantity={effectiveQuantity}
              className="btn-maroon-gradient flex h-[3.25rem] sm:h-14 flex-1 sm:flex-none sm:ml-auto items-center justify-center gap-2 rounded-full px-4 sm:px-10 text-sm font-semibold tracking-tight text-text-cream transition-all hover:scale-[1.02] active:scale-[0.97] disabled:opacity-60 disabled:pointer-events-none"
              label="Add to cart"
              icon={<ShoppingCart className="size-5 shrink-0" aria-hidden />}
            />
          </div>
          {effectiveQuantity >= maxQuantity ? (
            <p className="text-xs font-semibold text-muted-foreground">
              {lowStockCount !== null
                ? "That is all we have of this size right now."
                : `Maximum ${maxQuantity} at a time.`}
            </p>
          ) : null}
        </div>
      ) : (
        <div id="pdp-atc-anchor">
          <p className="rounded-xl bg-brand-cream py-4 text-center text-sm font-bold text-muted-foreground">
            {product.variants.length > 1 && selectedVariant
              ? `${selectedVariant.name} is sold out`
              : "Currently out of stock"}
          </p>
          {hasOtherBuyableVariant ? (
            <p className="mt-2 text-center text-xs font-semibold text-muted-foreground">
              Pick another size above — some are still available.
            </p>
          ) : null}
        </div>
      )}

      {/* The sticky mobile CTA lives here, not on the page, so it always reflects the
          variant and quantity the customer actually selected. */}
      {selectedVariant ? (
        <StickyAddToCartBar
          productName={product.name}
          productImage={productImageSrc}
          imageAlt={productImageAlt}
          price={selectedVariant.price}
          compareAtPrice={
            hasDiscount ? (selectedVariant.compareAtPrice ?? undefined) : undefined
          }
          variantId={selectedVariant.id}
          quantity={effectiveQuantity}
          inStock={canBuySelected}
        />
      ) : null}
    </div>
  );
}
