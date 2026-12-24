import Link from "next/link";
import Image from "next/image";
import { cache, Suspense } from "react";
import { SlidersHorizontal, ChevronRight, Sparkles, ChevronDown, ChevronUp, Search } from "lucide-react";
import { listPath, mainAddress } from "@/components/storefront/page-metadata";
import { ProductGrid } from "@/components/product/ProductGrid";
import { PlpSortSelect } from "@/components/product/PlpSortSelect";
import { MobileFilters } from "@/components/product/MobileFilters";
import { PlpSearchInput } from "@/components/product/PlpSearchInput";
import { StorefrontPagination } from "@/components/product/StorefrontPagination";
import {
  fetchStorefrontProducts,
  type StorefrontProductSort,
} from "@/lib/storefront-products";
import { getStoreCategories } from "@/lib/categories";
import { NOINDEX_METADATA } from "@/lib/seo";
import { cn } from "@/lib/utils";

interface ProductsPageProps {
  searchParams: Promise<{
    page?: string;
    limit?: string;
    sort?: string;
    q?: string;
    category?: string;
  }>;
}

/** The page and its main address both need the list, which is then read only once. */
const getCategories = cache(() => getStoreCategories());

export async function generateMetadata({ searchParams }: ProductsPageProps) {
  const { q, category, page } = await searchParams;
  const texts = {
    title: "Shop Pure Ghee Sweets & Savories",
    description:
      "Browse our full range of traditional pure-ghee sweets, savories and festive gift boxes — handcrafted fresh in small batches.",
  };
  if (q) return { ...texts, ...NOINDEX_METADATA }; // As /search.
  if (!category) return { ...texts, alternates: mainAddress(listPath("/products", page)) };
  // The same products as on the category's own page.
  const known = (await getCategories()).find((c) => c.slug === category);
  return { ...texts, alternates: known && mainAddress(listPath(`/categories/${known.slug}`, page)) };
}

const VALID_SORTS = new Set<StorefrontProductSort>([
  "newest",
  "popularity",
  "price_asc",
  "price_desc",
]);

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page ?? "1") || 1);
  const limit = Math.min(48, Math.max(1, Number(params.limit ?? "16") || 16));
  const sort = VALID_SORTS.has(params.sort as StorefrontProductSort)
    ? (params.sort as StorefrontProductSort)
    : "newest";
  const q = params.q ?? "";
  const category = params.category ?? "";
  // A newly chosen category starts on its first page.
  const filters = { ...params };
  delete filters.page;

  const [productsData, categories] = await Promise.all([
    fetchStorefrontProducts({
      page,
      limit,
      sort,
      search: q || undefined,
      category: category || undefined,
    }),
    getCategories(),
  ]);

  const { products, meta, failure } = productsData;

  const activeCategory = category ? categories.find((c) => c.slug === category) : undefined;
  // The merchant's own name; made from the address when it cannot be loaded.
  const categoryName = activeCategory?.name || category.replace(/-/g, " ");

  const title = q
    ? `Results for "${q}"`
    : category
      ? categoryName
      : "All Products";

  const totalPages = meta?.totalPages ?? 1;
  const totalProducts = meta?.total ?? products.length;
  const pastLastPage = page > 1 && totalProducts > 0;

  const sortLabel = sort === "newest" ? "Newest" 
                  : sort === "popularity" ? "Popularity" 
                  : sort === "price_asc" ? "Price: Low to High" 
                  : "Price: High to Low";

  const hasCategoryImage = activeCategory?.image && activeCategory.image !== "/images/product-placeholder.svg";

  return (
    <div className="flex min-h-screen flex-col bg-[#fdfbf7] pb-24">
      {/* ── Page header — deep green banner ─────── */}
      <section className="relative overflow-hidden bg-[#244f3d] py-14 text-left">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col md:flex-row md:items-center justify-between gap-8 px-4 sm:px-6 lg:px-10">
          <div className="flex-1 z-10">
            <nav
            className="mb-6 flex items-center gap-2 text-sm font-medium text-text-cream/60"
            aria-label="Breadcrumb"
          >
            <Link href="/" className="transition-colors hover:text-brand-gold">
              Home
            </Link>
            <ChevronRight className="size-3" aria-hidden />
            <Link href="/products" className="transition-colors hover:text-brand-gold">
              Shop
            </Link>
            <ChevronRight className="size-3" aria-hidden />
            <span className="capitalize text-brand-gold">
              {q ? "Search" : category ? categoryName : "All Products"}
            </span>
          </nav>
          
          {category ? (
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-gold">
              Made with Pure Ghee
            </p>
          ) : null}
          
          <h1 className="mt-3 font-heading text-4xl font-semibold capitalize text-brand-gold sm:text-5xl lg:text-[56px] lg:leading-tight">
            {title}
          </h1>
          
          {!category && (
            <p className="mt-4 max-w-xl text-[13px] font-medium text-text-cream/80">
              Browse our full range of traditional sweets, savories and festive gift boxes
            </p>
          )}
          </div>

          {hasCategoryImage && (
            <div className="relative z-10 size-24 md:size-32 lg:size-48 shrink-0 overflow-hidden rounded-full border-4 border-[#2c5f4a] shadow-xl md:ml-auto self-start md:self-center">
              <Image
                src={activeCategory.image}
                alt={activeCategory.name}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 96px, (max-width: 1024px) 128px, 192px"
              />
            </div>
          )}
        </div>
      </section>

      {/* ── Main content layout with sidebar ─────────────────────────────────────────────────── */}
      <section className="mx-auto flex w-full max-w-[1440px] flex-col items-start gap-8 px-4 pt-10 sm:px-6 lg:flex-row lg:px-10 lg:pt-12">
        
        {/* Sidebar */}
        <aside className="hidden lg:block w-full shrink-0 lg:w-[260px] xl:w-[280px]">
          <div className="rounded-[24px] bg-[#fdfcf9] border border-border p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-[15px] font-bold text-foreground">Filter by</h2>
              <SlidersHorizontal className="size-[15px] text-foreground" strokeWidth={2.5} />
            </div>

            {/* Categories list */}
            <div className="mb-8">
              <div className="mb-4 flex items-center justify-between cursor-pointer">
                <h3 className="text-[13px] font-bold text-foreground">Categories</h3>
                <ChevronUp className="size-[15px] text-muted-foreground" />
              </div>
              <div className="flex flex-col gap-3.5">
                <Link
                  href="/products"
                  className="group flex items-center gap-3"
                >
                  <div className={cn(
                    "flex size-4 items-center justify-center rounded-full border transition-colors",
                    !category ? "border-brand-maroon" : "border-muted-foreground/30 group-hover:border-brand-maroon/50"
                  )}>
                    {!category ? <div className="size-2 rounded-full bg-brand-maroon" /> : null}
                  </div>
                  <span className={cn(
                    "text-[13px] transition-colors",
                    !category ? "font-semibold text-foreground" : "text-muted-foreground group-hover:text-foreground"
                  )}>
                    All Products
                  </span>
                </Link>
                
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/products?${new URLSearchParams({ ...filters, category: cat.slug }).toString()}`}
                    className="group flex items-center gap-3"
                  >
                    <div className={cn(
                      "flex size-4 items-center justify-center rounded-full border transition-colors",
                      category === cat.slug ? "border-brand-maroon" : "border-muted-foreground/30 group-hover:border-brand-maroon/50"
                    )}>
                      {category === cat.slug ? <div className="size-2 rounded-full bg-brand-maroon" /> : null}
                    </div>
                    <span className={cn(
                      "text-[13px] transition-colors",
                      category === cat.slug ? "font-semibold text-foreground" : "text-muted-foreground group-hover:text-foreground"
                    )}>
                      {cat.name}
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            {/* End of sidebar */}
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex-1 w-full min-w-0">
          
          {/* Top search bar area */}
          <div className="mb-8 flex items-center gap-4">
            <div className="flex-1 min-w-0">
              <PlpSearchInput placeholder="Search for sweets, snacks, pickles..." basePath="/products" />
            </div>
            <MobileFilters categories={categories} />
          </div>

          {/* Results count & inline sort */}
          <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <p className="text-[13px] font-semibold text-muted-foreground">
              {failure ? "Products unavailable" : `Showing ${products.length} of ${totalProducts} products`}
            </p>
          </div>

          {/* Active filters display (optional, can hide if sidebar handles it) */}
          {(q) && (
            <div className="mb-6 flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Search:
              </span>
              {q && (
                <Link
                  href={`/products?${new URLSearchParams({ sort, category }).toString()}`}
                  className="flex items-center gap-1.5 rounded-full border border-border bg-white px-3 py-1 text-xs font-semibold text-foreground transition-colors hover:border-brand-maroon hover:text-brand-maroon"
                >
                  {q} ×
                </Link>
              )}
            </div>
          )}

          {/* Products grid or empty state */}
          {products.length > 0 ? (
            <>
              <ProductGrid products={products} />
              <StorefrontPagination
                page={page}
                totalPages={totalPages}
                basePath="/products"
                searchParams={{ sort, q, category, limit: String(limit) }}
              />
            </>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-white px-4 py-28 text-center">
              <div className="mb-6 flex size-20 items-center justify-center rounded-full bg-brand-maroon/5">
                <Sparkles className="size-10 text-brand-maroon" aria-hidden />
              </div>
              <h2 className="mb-3 font-heading text-3xl font-semibold text-foreground">
                {failure
                  ? "We could not load our products"
                  : pastLastPage
                    ? "There are no products on this page"
                    : q
                      ? "No sweets matched your search"
                      : "Fresh batches arriving soon"}
              </h2>
              <p className="mb-8 max-w-md text-sm text-muted-foreground">
                {failure
                  ? "This is a problem on our side. Please try again in a few minutes."
                  : pastLastPage
                    ? "Please go back to an earlier page."
                    : q
                      ? "Try checking your spelling or use more general terms."
                      : "Please check back soon."}
              </p>
              <Link
                href="/products"
                className="inline-flex h-12 items-center justify-center rounded-full bg-[#521b1b] px-8 text-sm font-semibold text-white transition-transform hover:scale-105"
              >
                Clear Filters
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
