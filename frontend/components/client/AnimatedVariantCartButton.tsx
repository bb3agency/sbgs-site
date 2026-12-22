"use client";

import React, { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Loader2, X } from "lucide-react";
import { addCartItem, getCart } from "@/lib/cart-api";
import { useAuthStore } from "@/stores/auth";
import { useCartStore } from "@/stores/cart";
import { getApiErrorMessage, isApiErrorWithCode } from "@/lib/error-messages";
import { isBuyableVariant } from "@/lib/product-variant-stock";
import { toast } from "@/lib/toast";
import { trackEvent } from "@/lib/analytics";
import type { ProductVariant } from "@/types/product";

interface AnimatedVariantCartButtonProps {
  variants: ProductVariant[];
  className?: string;
}

export function AnimatedVariantCartButton({ variants, className }: AnimatedVariantCartButtonProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isSubmittingId, setIsSubmittingId] = useState<string | null>(null);
  
  const accessToken = useAuthStore((s) => s.accessToken);
  const setCart = useCartStore((s) => s.setCart);
  const markPendingMerge = useCartStore((s) => s.markPendingMerge);

  // Click outside to close
  const containerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsExpanded(false);
      }
    }
    if (isExpanded) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isExpanded]);

  const handleAdd = async (variantId: string) => {
    try {
      setIsSubmittingId(variantId);
      const cart = await addCartItem({ variantId, quantity: 1 }, accessToken);
      setCart(cart);
      trackEvent("ADD_TO_CART", { variantId, quantity: 1 });
      if (!accessToken) {
        markPendingMerge();
      }
      toast.success("Added to cart");
      setIsExpanded(false);
    } catch (err) {
      if (isApiErrorWithCode(err, "INSUFFICIENT_STOCK")) {
        // The server is the only authority on stock: resync so the cart shows what it really holds.
        try {
          setCart(await getCart(accessToken));
        } catch {
          // Keep the last known cart if the resync itself fails.
        }
        toast.error("This item is out of stock right now.");
        return;
      }
      toast.error(getApiErrorMessage(err));
    } finally {
      setIsSubmittingId(null);
    }
  };

  const handleMainClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (variants.length === 1) {
      handleAdd(variants[0].id);
    } else {
      setIsExpanded(!isExpanded);
    }
  };

  return (
    <div ref={containerRef} className={cn("relative flex w-full h-11", className)}>
      {/* Unexpanded Button */}
      <button
        type="button"
        onClick={handleMainClick}
        disabled={isSubmittingId !== null}
        className={cn(
          "btn-maroon-gradient absolute inset-0 w-full inline-flex rounded-full overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          isExpanded ? "opacity-0 scale-95 pointer-events-none" : "opacity-100 scale-100 active:scale-[0.97]"
        )}
        aria-expanded={isExpanded}
      >
        <span className="absolute inset-0 flex justify-center items-center text-text-cream font-semibold text-[14px] tracking-tight">
          {isSubmittingId !== null && variants.length === 1 ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            "Add to Cart"
          )}
        </span>
      </button>

      {/* Expanded Variant List — inert while collapsed, so its hidden buttons take no focus */}
      <div
        inert={!isExpanded}
        role="group"
        aria-label="Choose a size"
        className={cn(
          "absolute inset-0 flex items-center justify-between rounded-full bg-brand-cream border border-border overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] shadow-[0_4px_12px_rgba(0,0,0,0.1)]",
          isExpanded ? "opacity-100 scale-100 pointer-events-auto" : "opacity-0 scale-95 pointer-events-none"
        )}
      >
        <div className="flex w-full h-full divide-x divide-border overflow-x-auto scrollbar-hide">
          {variants.map((variant) => {
            const buyable = isBuyableVariant(variant);
            const label =
              variant.name === "Default Title" || variant.name === "Default" ? "Regular" : variant.name;
            return (
              <button
                key={variant.id}
                type="button"
                onClick={(e) => { e.preventDefault(); handleAdd(variant.id); }}
                disabled={!buyable || isSubmittingId === variant.id}
                aria-label={buyable ? `Add ${label} to cart` : `${label} — sold out`}
                className={cn(
                  "flex-1 min-w-[3.5rem] flex items-center justify-center text-xs font-bold transition-colors px-2 relative",
                  buyable
                    ? "text-brand-maroon hover:bg-brand-gold/20"
                    : "cursor-not-allowed text-muted-foreground line-through",
                )}
              >
                {isSubmittingId === variant.id ? (
                  <Loader2 className="size-4 animate-spin text-brand-maroon" aria-hidden />
                ) : (
                  label
                )}
              </button>
            );
          })}
        </div>
        
        {/* Close Button */}
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); setIsExpanded(false); }}
          className="shrink-0 flex items-center justify-center h-full px-3 text-muted-foreground hover:bg-black/5 hover:text-foreground transition-colors border-l border-border"
          aria-label="Close variant selection"
        >
          <X className="size-4" />
        </button>
      </div>
    </div>
  );
}
