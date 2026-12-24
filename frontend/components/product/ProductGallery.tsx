"use client";

import { useState } from "react";
import Image from "next/image";
import { ZoomIn, ChevronRight } from "lucide-react";
import { resolveProductImageUrl } from "@/lib/media-url";
import { cn } from "@/lib/utils";
import { useCssVars } from "@/hooks/use-css-vars";

const PLACEHOLDER_IMAGE = "/images/product-placeholder.svg";

/** "/next.svg" is how the shared helpers say "no photo"; shoppers get the shop placeholder. */
function galleryImageSrc(url: string | undefined): string {
  const src = resolveProductImageUrl(url);
  return src.endsWith("/next.svg") ? PLACEHOLDER_IMAGE : src;
}

interface ProductGalleryProps {
  images: Array<{ url: string; altText: string }>;
  productName: string;
}

export function ProductGallery({ images, productName }: ProductGalleryProps) {
  const [active, setActive] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });
  /**
   * The zoom focal point is a custom property, not an inline `style` attribute:
   * production CSP is `style-src 'self'`, which drops style attributes (see
   * `hooks/use-css-vars.ts`). `.var-transform-origin` consumes it.
   */
  const zoomOriginRef = useCssVars<HTMLImageElement>({
    "--var-transform-origin": zoomed
      ? `${mousePos.x}% ${mousePos.y}%`
      : "center center",
  });

  const current = images[active] ?? images[0];
  const currentSrc = galleryImageSrc(current?.url);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!zoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setMousePos({ x, y });
  };

  const scrollThumbnails = () => {
    const el = document.getElementById("pdp-thumb-strip");
    if (!el) return;
    el.scrollBy({ left: 160, behavior: "smooth" });
  };

  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      {/* Main image */}
      <div
        className={cn(
          "group relative w-full overflow-hidden cursor-zoom-in",
          zoomed && "cursor-zoom-out",
        )}
        onClick={() => setZoomed((z) => !z)}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setZoomed(false)}
        role="img"
        aria-label={current?.altText ?? productName}
      >
        <img
          src={currentSrc}
          alt={current?.altText ?? productName}
          ref={zoomOriginRef}
          className={cn(
            "var-transform-origin w-full h-auto transition-transform duration-500 ease-out select-none",
            zoomed
              ? "scale-150"
              : "scale-100 group-hover:scale-105",
          )}
          draggable={false}
        />


        {/* Zoom hint */}
        {!zoomed && (
          <div className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-black/40 px-2.5 py-1 text-[10px] font-bold text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
            <ZoomIn className="size-3" aria-hidden />
            Zoom
          </div>
        )}
      </div>

      {/* Thumbnail strip */}
      {images.length > 1 && (
        <div className="relative">
          <div
            id="pdp-thumb-strip"
            className={cn(
              "flex gap-2 overflow-x-auto pb-1 scrollbar-hide",
              // `justify-center` makes overflowing content unreachable at the start edge,
              // so only centre the strip when every thumbnail fits without scrolling.
              images.length <= 4 ? "justify-center" : "justify-start",
            )}
          >
            {images.map((img, idx) => (
              <button
                key={`${img.url}-${idx}`}
                type="button"
                onClick={() => { setActive(idx); setZoomed(false); }}
                className={cn(
                  "relative w-20 sm:w-28 aspect-[4/3] shrink-0 overflow-hidden rounded-xl ring-2 transition-all duration-200",
                  idx === active
                    ? "ring-brand-maroon shadow-md"
                    : "ring-transparent opacity-60 hover:opacity-100 hover:ring-muted-foreground/30",
                )}
                aria-label={`View image ${idx + 1}`}
                aria-pressed={idx === active}
              >
                <Image
                  src={galleryImageSrc(img.url)}
                  alt={img.altText}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 80px, 112px"
                />
              </button>
            ))}
          </div>

          {/* Scroll arrow */}
          {images.length > 4 && (
            <button
              type="button"
              onClick={scrollThumbnails}
              className="absolute -right-1 top-1/2 z-10 flex size-8 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card shadow-sm transition-colors hover:border-brand-maroon hover:bg-brand-cream"
              aria-label="Scroll thumbnails"
            >
              <ChevronRight className="size-4 text-foreground" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
