import React from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import type { Product, Category, ProductListResponse } from "@/types";
import { ProductCard } from "@/components/ProductCard";
import { SlidersHorizontal, ChevronRight, X } from "lucide-react";

export default async function ProductsCatalogPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    category?: string;
    minPrice?: string;
    maxPrice?: string;
    mart?: string;
    sort?: string;
    page?: string;
  }>;
}) {
  const params = await searchParams;
  const q = params.q;
  const categorySlug = params.category;
  const minPrice = params.minPrice;
  const maxPrice = params.maxPrice;
  const isMart = params.mart === "true";
  const sort = params.sort || "newest";

  const query = new URLSearchParams();
  if (q) query.set("q", q);
  if (categorySlug) query.set("category", categorySlug);
  if (minPrice) query.set("minPrice", minPrice);
  if (maxPrice) query.set("maxPrice", maxPrice);
  if (isMart) query.set("mart", "true");
  if (sort) query.set("sort", sort);

  const [productsData, categories] = await Promise.all([
    apiFetch<ProductListResponse>(`/api/products?${query.toString()}`).catch(() => null),
    apiFetch<Category[]>("/api/categories").catch(() => []),
  ]);
  const products: Product[] = productsData?.products ?? [];
  const totalCount = productsData?.pagination?.total ?? products.length;

  return (
    <main className="mx-auto w-full max-w-[1440px] flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-9">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[11px] text-muted">
        <Link href="/" className="transition-colors hover:text-dark">Home</Link>
        <ChevronRight className="size-3 text-border-gold" aria-hidden="true" />
        <span className="font-medium text-dark">Products</span>
        {categorySlug && (
          <>
            <ChevronRight className="size-3 text-border-gold" aria-hidden="true" />
            <span className="font-medium capitalize text-deep">{categorySlug.replace(/-/g, " ")}</span>
          </>
        )}
      </nav>

      <header className="flex flex-col justify-between gap-3 border-b border-border-gold/70 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[.16em] text-deep">The collection</p>
          <h1 className="font-serif text-2xl font-semibold tracking-tight text-dark sm:text-3xl">
            {q ? `Results for “${q}”` : categorySlug ? categorySlug.replace(/-/g, " ") : "Explore products"}
          </h1>
          <p className="mt-2 text-xs leading-5 text-muted sm:text-sm">
            Discover products from independent stores across Bangladesh.
          </p>
        </div>
        <p className="text-xs text-muted"><span className="font-semibold text-dark">{totalCount.toLocaleString("en-BD")}</span> products</p>
      </header>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-8">
        <aside className="premily-card space-y-5 p-4 sm:p-5">
          <div className="flex items-center justify-between border-b border-border-gold/70 pb-3">
            <h2 className="flex items-center gap-2 text-xs font-bold text-dark">
              <SlidersHorizontal className="size-4 text-deep" aria-hidden="true" />
              Refine results
            </h2>
            {(q || categorySlug || minPrice || maxPrice || isMart) && (
              <Link href="/products" className="flex items-center gap-1 text-[10px] font-semibold text-deep hover:underline">
                <X className="size-3" aria-hidden="true" /> Clear
              </Link>
            )}
          </div>

          <div className="space-y-2">
            <h3 className="text-[10px] font-bold uppercase tracking-[.12em] text-muted">Official marketplace</h3>
            <Link
              href={isMart ? "/products" : "/products?mart=true"}
              aria-pressed={isMart}
              className={`flex items-center justify-between rounded-lg border px-3 py-2.5 text-xs transition-colors ${isMart ? "border-dark bg-dark text-cream" : "border-border-gold bg-surface-subtle text-dark hover:border-deep"}`}
            >
              <span>PREMILY Mart</span><span className="text-[9px] font-bold tracking-wider">MART</span>
            </Link>
          </div>

          <div className="space-y-2 border-t border-border-gold/60 pt-4">
            <h3 className="text-[10px] font-bold uppercase tracking-[.12em] text-muted">Categories</h3>
            <nav aria-label="Product categories" className="max-h-72 space-y-0.5 overflow-y-auto pr-1">
              <Link href="/products" className={`block rounded-lg px-3 py-2 text-xs transition-colors ${!categorySlug ? "bg-cream font-semibold text-deep" : "text-muted hover:bg-surface-subtle hover:text-dark"}`}>
                All products
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/products?category=${encodeURIComponent(cat.slug)}`}
                  className={`block rounded-lg px-3 py-2 text-xs transition-colors ${categorySlug === cat.slug ? "bg-cream font-semibold text-deep" : "text-muted hover:bg-surface-subtle hover:text-dark"}`}
                >
                  {cat.name}
                </Link>
              ))}
            </nav>
          </div>

          <div className="space-y-2 border-t border-border-gold/60 pt-4">
            <h3 className="text-[10px] font-bold uppercase tracking-[.12em] text-muted">Price range</h3>
            <form action="/products" method="GET" className="space-y-3">
              {categorySlug && <input type="hidden" name="category" value={categorySlug} />}
              {isMart && <input type="hidden" name="mart" value="true" />}
              {q && <input type="hidden" name="q" value={q} />}
              <div className="grid grid-cols-2 gap-2">
                <label className="space-y-1 text-[10px] text-muted">
                  Minimum
                  <input type="number" name="minPrice" min="0" placeholder="৳ Min" defaultValue={minPrice} className="w-full rounded-lg border border-border-gold bg-white px-2.5 py-2 text-xs text-dark outline-none transition focus:border-deep" />
                </label>
                <label className="space-y-1 text-[10px] text-muted">
                  Maximum
                  <input type="number" name="maxPrice" min="0" placeholder="৳ Max" defaultValue={maxPrice} className="w-full rounded-lg border border-border-gold bg-white px-2.5 py-2 text-xs text-dark outline-none transition focus:border-deep" />
                </label>
              </div>
              <button type="submit" className="w-full rounded-lg bg-dark px-3 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#332B25]">
                Apply filters
              </button>
            </form>
          </div>
        </aside>

        <section aria-label="Product results" className="min-w-0 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted">
              {q ? <>Showing matches for <span className="font-semibold text-dark">“{q}”</span></> : "Browse the latest from our stores"}
            </p>
            <div className="flex items-center gap-1 rounded-lg border border-border-gold bg-white p-1 text-[11px]">
              <span className="px-2 text-muted">Sort</span>
              {(["newest", "popular", "rating"] as const).map((value) => (
                <Link
                  key={value}
                  href={`/products?${new URLSearchParams({ ...params, sort: value }).toString()}`}
                  aria-current={sort === value ? "page" : undefined}
                  className={`rounded-md px-2.5 py-1.5 capitalize transition-colors ${sort === value ? "bg-cream font-semibold text-dark" : "text-muted hover:text-dark"}`}
                >
                  {value}
                </Link>
              ))}
            </div>
          </div>

          {products.length === 0 ? (
            <div className="premily-card flex min-h-64 flex-col items-center justify-center gap-3 p-8 text-center">
              <div className="grid size-12 place-items-center rounded-full bg-cream text-deep"><SlidersHorizontal className="size-5" /></div>
              <h2 className="text-sm font-semibold text-dark">No products found</h2>
              <p className="max-w-sm text-xs leading-5 text-muted">Try a different search or remove some filters to see more products.</p>
              <Link href="/products" className="gbtn rounded-full px-5 py-2.5 text-xs">Clear filters</Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
              {products.map((product) => <ProductCard key={product.id} product={product} />)}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
