import { mount, settle } from "@/components/storefront/test/mini-dom";
import { act, createElement, Fragment } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/** SBGS's own controls, run with React's real effects. */
const nav = vi.hoisted(() => ({
  pathname: "/products",
  search: "",
  push: vi.fn(),
  replace: vi.fn(),
}));
const lenis = vi.hoisted(() => ({
  start: vi.fn(),
  stop: vi.fn(),
  resize: vi.fn(),
  scrollTo: vi.fn(),
  on: vi.fn(),
  off: vi.fn(),
  raf: vi.fn(),
}));

vi.mock("next/navigation", () => {
  const router = { push: nav.push, replace: nav.replace };
  let params = new URLSearchParams();
  return {
    usePathname: () => nav.pathname,
    useRouter: () => router,
    // Like Next: the same object until the address changes.
    useSearchParams: () => {
      if (params.toString() !== nav.search) params = new URLSearchParams(nav.search);
      return params;
    },
  };
});
vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: React.ReactNode }) => createElement("a", { href }, children),
}));
vi.mock("lenis/dist/lenis.css", () => ({}));
vi.mock("lenis/react", async () => {
  const { useImperativeHandle } = await import("react");
  return {
    useLenis: () => undefined,
    ReactLenis: ({ ref, children }: { ref: React.Ref<unknown>; children: React.ReactNode }) => {
      useImperativeHandle(ref, () => ({ lenis }));
      return children;
    },
  };
});
vi.mock("gsap", () => ({ gsap: { registerPlugin: vi.fn(), ticker: { add: vi.fn(), remove: vi.fn() } } }));
const trigger = vi.hoisted(() => ({ update: vi.fn(), refresh: vi.fn() }));
vi.mock("gsap/ScrollTrigger", () => ({ ScrollTrigger: trigger }));

import { MobileFilters } from "@/components/product/MobileFilters";
import { PlpSearchInput } from "@/components/product/PlpSearchInput";
import { SmoothScrollProvider } from "@/components/shared/SmoothScrollProvider";

beforeEach(() => {
  vi.clearAllMocks();
  nav.pathname = "/products";
  nav.search = "";
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("product list search box", () => {
  const BOX = "Search for sweets...";
  const sent = () => nav.replace.mock.calls.map(([url]) => url as string);
  const pause = async () => {
    await act(async () => vi.advanceTimersByTime(400));
    await settle();
  };
  const open = async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    return mount(PlpSearchInput, {});
  };

  it("keeps what is typed while the results of an earlier pause arrive", async () => {
    const page = await open();
    await page.type(BOX, "kaju");
    await pause();
    await page.type(BOX, "kaju barfi");
    nav.search = "q=kaju";
    await page.rerender({});
    expect(page.field(BOX).props.value).toBe("kaju barfi");
    await pause();
    expect(sent()).toEqual(["/products?q=kaju", "/products?q=kaju+barfi"]);
  });

  it("keeps the space after a word", async () => {
    const page = await open();
    await page.type(BOX, "kaju ");
    await pause();
    nav.search = "q=kaju";
    await page.rerender({});
    expect(page.field(BOX).props.value).toBe("kaju ");
    await pause();
    expect(sent()).toEqual(["/products?q=kaju"]);
  });

  it("adds no history entry for each pause", async () => {
    const page = await open();
    await page.type(BOX, "kaju");
    await pause();
    expect(nav.push).not.toHaveBeenCalled();
  });

  it("follows the address when something else changes the search", async () => {
    nav.search = "q=kaju";
    const page = await open();
    nav.search = "";
    await page.rerender({});
    expect(page.field(BOX).props.value).toBe("");
    nav.search = "q=laddu";
    await page.rerender({});
    expect(page.field(BOX).props.value).toBe("laddu");
    await pause();
    expect(sent()).toEqual([]);
  });

  it("sends a search once when Enter is pressed before the pause is over", async () => {
    const page = await open();
    await page.type(BOX, "kaju");
    const form = page.field(BOX).parentNode!;
    await act(async () => (form.props.onSubmit as (e: unknown) => void)({ preventDefault: () => undefined }));
    await pause();
    expect(nav.push).toHaveBeenCalledTimes(1);
    expect(sent()).toEqual([]);
  });
});

describe("filters on a phone", () => {
  it("start a newly chosen category on its first page, and list subcategories", async () => {
    nav.search = "page=3&sort=price_asc";
    const page = await mount(MobileFilters, {
      categories: [
        { id: "c1", slug: "sweets", name: "Sweets", parentId: null },
        { id: "c2", slug: "kaju-sweets", name: "Kaju Sweets", parentId: "c1" },
      ],
    });
    await page.click("Filters");
    expect(page.links()).toEqual([
      "/products?sort=price_asc",
      "/products?sort=price_asc&category=sweets",
      "/products?sort=price_asc&category=kaju-sweets",
    ]);
    await page.unmount();
  });

  it("can be scrolled, closed with Escape, and hold the keyboard focus until then (B8-7)", async () => {
    let onKey: ((event: object) => void) | undefined;
    vi.spyOn(document, "addEventListener").mockImplementation(((type: string, run: (event: object) => void) => {
      if (type === "keydown") onKey = run;
    }) as typeof document.addEventListener);
    const key = (event: object) => act(async () => onKey?.({ preventDefault: () => undefined, ...event }));

    const page = await mount(MobileFilters, { categories: [{ id: "c1", slug: "sweets", name: "Sweets" }] });
    const opener = page.button("Filters");
    opener.focus();
    await page.click("Filters");
    const close = page.button("Close filters");
    expect(document.activeElement).toBe(close);

    await key({ key: "Tab", shiftKey: true });
    expect((document.activeElement as unknown as typeof close).textContent).toBe("Sweets");
    await key({ key: "Tab" });
    expect(document.activeElement).toBe(close);

    const sheet = close.parentNode!.parentNode!;
    expect(sheet.props).toMatchObject({ role: "dialog", "aria-modal": "true", "aria-label": "Filter by" });
    expect(sheet.props.className).toMatch(/max-h-\[85dvh\]/);
    const list = sheet.childNodes[1]!;
    expect(list.props.className).toContain("overflow-y-auto");
    expect(list.props).toHaveProperty("data-lenis-prevent");

    await key({ key: "Escape" });
    expect(page.hasButton("Close filters")).toBe(false);
    expect(document.activeElement).toBe(opener);
    await page.unmount();
  });
});

describe("smooth scrolling between pages", () => {
  let nextFrame: () => void = () => undefined;
  const open = async () => {
    vi.stubGlobal("requestAnimationFrame", (run: () => void) => {
      nextFrame = run;
      return 1;
    });
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
    const listeners: (() => void)[] = [];
    vi.spyOn(window, "addEventListener").mockImplementation(((type: string, run: () => void) => {
      if (type === "popstate") listeners.push(run);
    }) as typeof window.addEventListener);
    const page = await mount(SmoothScrollProvider, { children: createElement(Fragment) });
    const go = async (pathname: string) => {
      lenis.scrollTo.mockClear();
      nav.pathname = pathname;
      await page.rerender({ children: createElement(Fragment) });
    };
    /** The browser changes the address first, then tells the page. */
    const back = async (pathname: string) => {
      window.location.pathname = pathname;
      listeners.forEach((run) => run());
      await go(pathname);
    };
    return { go, back };
  };

  it("starts a new page at the top and leaves the place alone on Back", async () => {
    const { go, back } = await open();
    await go("/products/laddu");
    expect(lenis.scrollTo).toHaveBeenCalledWith(0, expect.anything());
    await back("/products");
    expect(lenis.scrollTo).not.toHaveBeenCalled();
    // Ends a scroll that was still running on the page before.
    expect(lenis.stop).toHaveBeenCalledTimes(1);
    expect(lenis.start.mock.invocationCallOrder.at(-1)).toBeGreaterThan(lenis.stop.mock.invocationCallOrder[0]!);
    // Takes over the place the browser has restored by then.
    lenis.resize.mockClear();
    nextFrame();
    expect(lenis.resize).toHaveBeenCalledTimes(1);
    await go("/products/barfi");
    expect(lenis.scrollTo).toHaveBeenCalledWith(0, expect.anything());
  });

  it("goes to the top after measuring, which can put the previous page's place back", async () => {
    const { go } = await open();
    [trigger.refresh, lenis.resize].forEach((mock) => mock.mockClear());
    await go("/products/laddu");
    const [refresh, resize, top] = [trigger.refresh, lenis.resize, lenis.scrollTo].map(
      (mock) => mock.mock.invocationCallOrder[0]!,
    );
    expect(refresh).toBeLessThan(resize!);
    expect(resize).toBeLessThan(top!);
  });

  it("starts at the top after a Back that stayed on the same page", async () => {
    const { go, back } = await open();
    await back("/products");
    await go("/products/laddu");
    expect(lenis.scrollTo).toHaveBeenCalledWith(0, expect.anything());
  });
});
