import React from "react";
import Link from "next/link";
import type { Product } from "@/types";

function formatTaka(amount: number) {
  return "৳" + amount.toLocaleString("en-BD");
}

export function ProductCard({ product }: { product: Product; rail?: boolean }) {
  const lowestPrice = product.variants.length > 0
    ? Math.min(...product.variants.map((variant) => parseFloat(variant.price)))
    : 0;
  const defaultVariant = product.variants[0];
  const compareAt = defaultVariant?.compareAtPrice
    ? parseFloat(defaultVariant.compareAtPrice)
    : null;
  const discount = compareAt && compareAt > lowestPrice
    ? Math.round((1 - lowestPrice / compareAt) * 100)
    : 0;
  const image = product.images[0]?.url ?? "/placeholder-product.jpg";
  const rating = Number(product.avgRating ?? 0);
  const salesCount = Number(product.salesCount ?? 0);

  return (
    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border-gold/80 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#D7C6A7] hover:shadow-md">
      <Link
        href={`/products/${product.slug}`}
        aria-label={`View ${product.name}`}
        className="relative block aspect-[4/3] w-full overflow-hidden bg-surface-subtle"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- product images are stored as external URLs */}
        <img
          src={image}
          alt={product.images[0]?.altText ?? product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.035]"
        />
        {discount > 0 && (
          <span className="absolute left-3 top-3 rounded-md bg-dark px-2 py-1 text-[10px] font-bold tracking-wide text-cream">
            SAVE {discount}%
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-3.5">
        <Link
          href={`/${product.store.slug}`}
          className="w-fit max-w-full truncate text-[10px] font-semibold uppercase tracking-[.09em] text-muted transition-colors hover:text-deep"
        >
          {product.store.displayName}
        </Link>
        <Link href={`/products/${product.slug}`} className="min-h-9">
          <h3 className="line-clamp-2 text-xs font-semibold leading-5 text-dark transition-colors group-hover:text-deep sm:text-sm">
            {product.name}
          </h3>
        </Link>

        <div className="mt-auto flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="text-sm font-bold text-dark sm:text-base">
            {formatTaka(lowestPrice)}
          </span>
          {compareAt && compareAt > lowestPrice && (
            <span className="text-[11px] text-muted line-through">
              {formatTaka(compareAt)}
            </span>
          )}
        </div>

        <div className="flex min-h-5 flex-wrap items-center gap-1.5">
          {product.store.isPremilyMart && (
            <span className="rounded bg-dark px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-light-gold">
              PREMILY Mart
            </span>
          )}
          {product.store.verificationStatus === "VERIFIED" && (
            <span className="rounded border border-success-border bg-success-bg px-2 py-0.5 text-[9px] font-semibold text-success">
              Verified
            </span>
          )}
        </div>

        {(rating > 0 || salesCount > 0) && (
          <div className="flex items-center gap-2 border-t border-border-gold/60 pt-2 text-[10px] text-muted">
            {rating > 0 && <span aria-label={`Rated ${rating.toFixed(1)} out of 5`}>★ {rating.toFixed(1)}</span>}
            {rating > 0 && salesCount > 0 && <span aria-hidden="true">·</span>}
            {salesCount > 0 && <span>{salesCount.toLocaleString("en-BD")} sold</span>}
          </div>
        )}
      </div>
    </article>
  );
}
