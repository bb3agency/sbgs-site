"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Phone, Menu, Search, X } from "lucide-react";
import { APP_NAME, BRAND_LOGO_SRC } from "@/lib/constants";
import { STORE_TAGLINE } from "@/lib/content";
import { MainNav } from "@/components/layout/MainNav";
import { SearchInput } from "@/components/shared/SearchInput";
import { MobileNav } from "@/components/layout/MobileNav";
import { CategoryDropdown } from "@/components/layout/CategoryDropdown";
import { useSessionBootstrap } from "@/hooks/use-session-bootstrap";
import { useStoreConfig } from "@/components/providers/StoreConfigProvider";
import { CssVarBox } from "@/components/ui/CssVarBox";
import { useUiStore } from "@/stores/ui";
import { formatPrice } from "@/lib/format-price";
import { cn } from "@/lib/utils";
import type { CategoryWithMeta } from "@/lib/categories";

interface HeaderProps {
  categories: CategoryWithMeta[];
  /** Minimum order value in paise from the database. 0 = no minimum enforced. */
  minOrderValuePaise?: number;
}

export function Header({ categories, minOrderValuePaise = 0 }: HeaderProps) {
  useSessionBootstrap();
  const setMobileMenuOpen = useUiStore((s) => s.setMobileMenuOpen);
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);

  /* ── Scroll-direction header: hide on scroll-down, reveal on scroll-up ── */
  const [isVisible, setIsVisible] = useState(true);
  const [headerHeight, setHeaderHeight] = useState(0);
  const headerRef = useRef<HTMLElement>(null);

  // Measure header height whenever it might change (search panel open/close, resize)
  const measureHeader = useCallback(() => {
    if (headerRef.current) {
      setHeaderHeight(headerRef.current.offsetHeight);
    }
  }, []);

  useEffect(() => {
    measureHeader();
    window.addEventListener("resize", measureHeader);
    return () => window.removeEventListener("resize", measureHeader);
  }, [measureHeader]);

  // Re-measure when the search panel toggles
  useEffect(() => {
    measureHeader();
  }, [searchOpen, measureHeader]);

  useEffect(() => {
    let lastScrollY = window.scrollY;
    let ticking = false;

    const updateHeaderVisibility = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY <= 0) {
        // At the very top — always show
        setIsVisible(true);
      } else if (currentScrollY > lastScrollY) {
        // Scrolling DOWN — hide
        setIsVisible(false);
      } else if (currentScrollY < lastScrollY) {
        // Scrolling UP — show
        setIsVisible(true);
      }

      lastScrollY = currentScrollY;
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateHeaderVisibility);
        ticking = true;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Derive parent categories (parentId is null) and build a map of parentId → children
  const { parentCategories, childrenMap } = useMemo(() => {
    const parents = categories.filter((c) => !c.parentId);
    const map = new Map<string, CategoryWithMeta[]>();
    for (const cat of categories) {
      if (cat.parentId) {
        const existing = map.get(cat.parentId) ?? [];
        existing.push(cat);
        map.set(cat.parentId, existing);
      }
    }
    return { parentCategories: parents, childrenMap: map };
  }, [categories]);

  // Close the search panel after navigating (submit or suggestion click).
  useEffect(() => {
    setSearchOpen(false);
  }, [pathname]);
  // Merchant-managed support phone from the public store config (Admin → Settings → Store Profile),
  // same source the Footer uses. Falls back to hidden when the merchant hasn't set one.
  const storeConfig = useStoreConfig();
  const contactPhone = storeConfig.contactPhone?.trim() || "";
  const galleryEnabled = storeConfig.galleryEnabled;
  const telHref = `tel:${contactPhone.replace(/[^\d+]/g, "")}`;

  return (
    <>
      <MobileNav categories={categories} minOrderValuePaise={minOrderValuePaise} />

      {/* Spacer — occupies the same height as the fixed header so page
          content doesn't jump behind it. The fixed heights hold its place
          until the script has measured the header. */}
      <CssVarBox
        className={headerHeight ? "var-box" : "h-16.5 sm:h-27.5"}
        vars={{ "--var-height": `${headerHeight}px` }}
        aria-hidden="true"
      />

      <header
        ref={headerRef}
        className={cn(
          "fixed top-0 left-0 z-50 w-full bg-brand-cream/95 backdrop-blur-sm shadow-[0_4px_20px_rgba(0,0,0,0.05)]",
          "transition-transform duration-300 ease-in-out",
          isVisible ? "translate-y-0" : "-translate-y-full"
        )}
      >
        {/* Top strip — maroon announcement bar */}
        <div className="hidden bg-brand-maroon px-4 py-1.5 text-xs font-medium text-text-cream sm:flex sm:items-center sm:justify-center sm:gap-6">
          <span>
            {minOrderValuePaise > 0 ? (
              <>
                Minimum order value:{" "}
                <span className="font-bold text-brand-gold">
                  {formatPrice(minOrderValuePaise)}
                </span>
              </>
            ) : (
              STORE_TAGLINE
            )}
          </span>
          {contactPhone ? (
            <a
              href={telHref}
              className="inline-flex items-center gap-1.5 font-semibold text-brand-gold transition-colors hover:text-brand-gold-light"
            >
              <Phone className="size-3" aria-hidden />
              {contactPhone}
            </a>
          ) : null}
        </div>

        {/* Main row */}
        <div className="mx-auto flex h-16 w-full items-center justify-between gap-3 px-4 sm:h-20 sm:px-6 lg:px-10">
          {/* Logo */}
          <Link
            href="/"
            className="flex shrink-0 items-center py-2 -ml-8 sm:ml-0"
            aria-label={`${APP_NAME} home`}
          >
            <Image
              src={BRAND_LOGO_SRC}
              alt={`${APP_NAME} Logo`}
              width={180}
              height={180}
              className="h-24 w-auto shrink-0 object-contain object-left sm:h-20 lg:h-32 lg:object-center"
              priority
            />
          </Link>

          {/* Center nav (desktop). Starts at xl: logo, links and icons need about 1100px. It may
              wrap, so a long category list never pushes the cart off screen. */}
          <nav
            className="hidden min-w-0 flex-wrap items-center justify-center gap-x-8 gap-y-1 whitespace-nowrap text-sm font-medium text-foreground xl:flex"
            aria-label="Store navigation"
          >
            {/* Home */}
            <Link
              href="/"
              className={cn(
                "relative pb-1 transition-colors hover:text-brand-maroon",
                pathname === "/" &&
                "text-brand-maroon after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:bg-brand-maroon",
              )}
            >
              Home
            </Link>

            {/* Parent categories — plain links */}
            {parentCategories.map((parent) => {
              const isActive =
                pathname === `/categories/${parent.slug}` ||
                (childrenMap.get(parent.id) ?? []).some(
                  (sub) => pathname === `/categories/${sub.slug}`,
                );
              return (
                <Link
                  key={parent.id}
                  href={`/categories/${parent.slug}`}
                  className={cn(
                    "relative pb-1 transition-colors hover:text-brand-maroon",
                    isActive &&
                      "text-brand-maroon after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:bg-brand-maroon",
                  )}
                >
                  {parent.name}
                </Link>
              );
            })}

            {/* Static links */}
            <Link
              href="/locations"
              className={cn(
                "relative pb-1 transition-colors hover:text-brand-maroon",
                pathname.startsWith("/locations") &&
                "text-brand-maroon after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:bg-brand-maroon",
              )}
            >
              Our Branches
            </Link>
            {/* Gallery is merchant-toggleable (StoreSettings.galleryEnabled) — hide
                the link when it is off so it never points at an empty page. */}
            {galleryEnabled ? (
              <Link
                href="/gallery"
                className={cn(
                  "relative pb-1 transition-colors hover:text-brand-maroon",
                  pathname.startsWith("/gallery") &&
                  "text-brand-maroon after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:bg-brand-maroon",
                )}
              >
                Gallery
              </Link>
            ) : null}
            <Link
              href="/about"
              className={cn(
                "relative pb-1 transition-colors hover:text-brand-maroon",
                pathname.startsWith("/about") &&
                "text-brand-maroon after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:bg-brand-maroon",
              )}
            >
              About Us
            </Link>
          </nav>

          {/* Actions */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
            {/* Search toggle (desktop) — expands a panel below the header row */}
            <button
              type="button"
              onClick={() => setSearchOpen((o) => !o)}
              className="hidden size-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-secondary xl:flex"
              aria-label={searchOpen ? "Close search" : "Open search"}
              aria-expanded={searchOpen}
              aria-controls="header-search-panel"
            >
              {searchOpen ? <X className="size-5" aria-hidden /> : <Search className="size-5" aria-hidden />}
            </button>

            <MainNav />

            <button
              onClick={() => setMobileMenuOpen(true)}
              className="flex size-10 shrink-0 items-center justify-center rounded-full text-foreground transition-colors hover:bg-secondary xl:hidden"
              aria-label="Open menu"
            >
              <Menu className="size-5" aria-hidden />
            </button>
          </div>
        </div>

        {/* Expandable search panel (desktop) */}
        {searchOpen ? (
          <div
            id="header-search-panel"
            className="hidden border-t border-border bg-brand-cream xl:block"
          >
            <div className="mx-auto w-full max-w-[720px] px-6 py-4">
              <SearchInput />
            </div>
          </div>
        ) : null}

        {/* Thin maroon strip */}
        <div className="h-0.5 w-full bg-brand-maroon" aria-hidden="true" />
      </header>
    </>
  );
}
