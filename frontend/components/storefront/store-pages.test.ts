import { existsSync, statSync, readFileSync } from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

/** SBGS's own pages. The theme is not synced with the template, so its tests live here too. */
const { apiClient } = vi.hoisted(() => ({ apiClient: vi.fn() }));

vi.mock("@/lib/api", async (original) => ({
  ...(await original<typeof import("@/lib/api")>()),
  apiClient,
}));
vi.mock("next/navigation", async (original) => ({
  ...(await original<typeof import("next/navigation")>()),
  usePathname: () => "/products",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams("page=3"),
}));
vi.mock("lenis/react", () => ({ useLenis: () => undefined }));
vi.mock("@/hooks/use-session-bootstrap", () => ({ useSessionBootstrap: () => undefined }));
vi.mock("@/components/layout/MainNav", () => ({ MainNav: () => null }));
vi.mock("@/components/layout/MobileNav", () => ({ MobileNav: () => null }));
vi.mock("@/components/shared/SearchInput", () => ({ SearchInput: () => null }));
vi.mock("@/components/providers/StoreConfigProvider", async () => {
  const { parsePublicStoreConfig } = await import("@/lib/storefront-settings");
  const config = {
    ...parsePublicStoreConfig({ deliveryEnabled: true, isCodEnabled: true, minOrderValuePaise: 0 }),
    instagramUrl: "https://www.instagram.com/sbgs/",
  };
  return { useStoreConfig: () => config, useRefreshStoreConfig: () => async () => config };
});

import CategoriesPage from "@/app/(client)/categories/page";
import FaqPage from "@/app/(client)/faq/page";
import CategoryProductsPage from "@/app/(storefront)/categories/[slug]/page";
import ProductsPage from "@/app/(storefront)/products/page";
import ShippingPolicyPage from "@/app/(storefront)/shipping/page";
import { Header } from "@/components/layout/Header";
import { InstagramStrip } from "@/components/storefront/home/InstagramStrip";

const root = path.resolve(__dirname, "../..");
const categories = [
  { id: "c1", name: "Sweets", slug: "sweets", parentId: null },
  { id: "c2", name: "Kaju Sweets", slug: "kaju-sweets", parentId: "c1" },
];
const product = (n: number) => ({
  id: `p${n}`,
  name: `Laddu ${n}`,
  slug: `laddu-${n}`,
  images: [],
  variants: [{ id: `v${n}`, name: "500g", sku: `L${n}`, price: 1000, isActive: true, inStock: true }],
});
/** What the backend answers for a product list; `total` of the whole list, not of this page. */
let list = { items: [] as unknown[], meta: { page: 1, limit: 16, total: 0, totalPages: 0 } };

beforeEach(() => {
  list = { items: [], meta: { page: 1, limit: 16, total: 0, totalPages: 0 } };
  apiClient.mockReset();
  apiClient.mockImplementation(async (url: string) => (url === "/products/categories" ? categories : list));
});

const categoryPage = async (query: Record<string, string> = {}) =>
  renderToStaticMarkup(
    await CategoryProductsPage({
      params: Promise.resolve({ slug: "sweets" }),
      searchParams: Promise.resolve(query),
    }),
  );
const productsPage = async (query: Record<string, string> = {}) =>
  renderToStaticMarkup(await ProductsPage({ searchParams: Promise.resolve(query) }));
const sidebar = (html: string) => html.match(/<aside[\s\S]*?<\/aside>/)![0];

describe("Instagram strip", () => {
  it("shows the heading and the link, and no empty box below them", () => {
    const html = renderToStaticMarkup(createElement(InstagramStrip));
    expect(html).toContain("Follow the Sweetness");
    expect(html).toContain('href="https://www.instagram.com/sbgs/"');
    expect(html).not.toContain("min-h-[400px]");
  });
});

describe("search inside a category", () => {
  it("asks for the matching products of that category", async () => {
    await categoryPage({ q: "kaju", page: "2" });
    const url = apiClient.mock.calls.map(([called]) => called as string).find((called) => called.includes("page=2"))!;
    const asked = new URL(url, "http://shop");
    expect(asked.pathname).toBe("/products");
    expect(asked.searchParams.get("search")).toBe("kaju");
    expect(asked.searchParams.get("category")).toBe("sweets");
  });

  it("says that nothing matched, not that the category is empty", async () => {
    expect(await categoryPage({ q: "kaju" })).toContain("No sweets matched your search");
    expect(await categoryPage()).toContain("No products in this category yet");
  });
});

describe("product lists", () => {
  it("start a newly chosen category on its first page", async () => {
    const html = sidebar(await productsPage({ page: "3", sort: "price_asc" }));
    expect(html).toContain("/products?sort=price_asc&amp;category=sweets");
    expect(html).not.toContain("page=3");
  });

  it("count the products that are on this page", async () => {
    list = { items: [1, 2, 3].map(product), meta: { page: 2, limit: 16, total: 19, totalPages: 2 } };
    expect(await productsPage({ page: "2" })).toContain("Showing 3 of 19 products");
    expect(await categoryPage({ page: "2" })).toContain("Showing 3 of 19 products");
  });

  it("show the category list beside the products on a computer only", async () => {
    for (const html of [await categoryPage(), await productsPage()]) {
      expect(sidebar(html)).toMatch(/^<aside class="hidden [^"]*lg:block/);
    }
  });

  it("link to subcategories too", async () => {
    expect(sidebar(await categoryPage())).toContain('href="/categories/kaju-sweets"');
    expect(sidebar(await productsPage())).toContain("category=kaju-sweets");
  });
});

describe("the list filtered by category", () => {
  it("is named as the merchant named it, and after the address only when that is unknown (B8-8)", async () => {
    const heading = async () => (await productsPage({ category: "kaju-sweets" })).match(/<h1[^>]*>(.*?)<\/h1>/)![1];
    apiClient.mockImplementation(async (url: string) =>
      url === "/products/categories" ? [{ id: "c2", name: "Kaju, Badam & Pista", slug: "kaju-sweets" }] : list,
    );
    expect(await heading()).toBe("Kaju, Badam &amp; Pista");

    apiClient.mockImplementation(async (url: string) => (url === "/products/categories" ? [] : list));
    expect(await heading()).toBe("kaju sweets");
  });
});

describe("header", () => {
  it("keeps its place free before the browser has measured it", () => {
    const html = renderToStaticMarkup(createElement(Header, { categories: [] }));
    expect(html).toMatch(/<div class="h-16.5 sm:h-27.5" aria-hidden="true"/);
  });
});

describe("pictures named in the theme", () => {
  const files = [
    "app/(storefront)/products/page.tsx",
    "app/(storefront)/categories/[slug]/page.tsx",
    "components/storefront/home/WhyChooseBand.tsx",
    "components/storefront/home/BulkGiftingBand.tsx",
    "components/storefront/home/PincodeServiceabilityBand.tsx",
  ];
  it.each(files)("%s: background pictures exist and are small enough for a phone", (file) => {
    const source = readFileSync(path.join(root, file), "utf8");
    for (const [, url] of source.matchAll(/bg-\[url\('([^']+)'\)\]/g)) {
      const picture = path.join(root, "public", url!);
      expect(existsSync(picture), `${url} exists`).toBe(true);
      expect(statSync(picture).size, `${url} size`).toBeLessThan(300_000);
    }
  });
});

describe("texts", () => {
  it("send bulk orders to a contact that exists", () => {
    const html = renderToStaticMarkup(createElement(FaqPage));
    expect(html).not.toContain("Contact page");
    expect(html).toContain("contact us on WhatsApp or by phone");
  });

  it.each([
    ["+91 90000 11111", 'href="tel:+919000011111"'],
    [null, null],
  ])("name the shop's own phone number on the shipping page (%s)", async (contactPhone, link) => {
    vi.stubEnv("INTERNAL_API_BASE_URL", "http://127.0.0.1:3000/api/v1");
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ deliveryEnabled: true, contactPhone })));
    const html = renderToStaticMarkup(await ShippingPolicyPage());
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    expect(html.match(/href="tel:[^"]*"/)?.[0] ?? null).toBe(link);
    if (contactPhone) expect(html).toContain(contactPhone);
    expect(html).toContain("hello@srisaibabasweets.com");
  });

  it("do not mention the admin console to shoppers", async () => {
    apiClient.mockResolvedValue([]);
    const html = renderToStaticMarkup(await CategoriesPage());
    expect(html).toContain("No categories available");
    expect(html).not.toMatch(/admin/i);
  });
});
