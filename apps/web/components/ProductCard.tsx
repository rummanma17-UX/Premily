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

  return (
    <article className="w-full min-w-0 max-w-[240px] overflow-hidden rounded-2xl border border-[#EADFCD] bg-white shadow-sm transition-shadow duration-200 hover:shadow-md">
      <Link
        href={`/products/${product.slug}`}
        className="relative block aspect-[4/3] w-full overflow-hidden bg-gray-100"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- external product images */}
        <img
          src={image}
          alt={product.images[0]?.altText ?? product.name}
          loading="lazy"
          className="h-full w-full object-cover"
        />
        {discount > 0 && (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-[#E3C793] px-2 py-0.5 text-[11px] font-semibold italic text-[#1E1916] shadow-sm">
            -{discount}%
          </span>
        )}
      </Link>

      <div className="flex flex-col gap-1.5 p-3">
        <Link href={`/products/${product.slug}`}>
          <h3 className="line-clamp-2 text-sm font-medium leading-snug text-[#1E1916] sm:text-base">
            {product.name}
          </h3>
        </Link>

        <div className="flex items-baseline gap-2">
          <span className="text-base font-bold text-[#B8924B] sm:text-lg">
            {formatTaka(lowestPrice)}
          </span>
          {compareAt && compareAt > lowestPrice && (
            <span className="text-xs text-[#68605B] line-through">
              {formatTaka(compareAt)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 pt-0.5">
          {product.store.isPremilyMart && (
            <span className="select-none rounded bg-[#1E1916] px-2 py-0.5 text-[10px] font-semibold italic text-[#E3C793]">
              Mart
            </span>
          )}
          {product.store.verificationStatus === "VERIFIED" && (
            <span className="flex items-center gap-0.5 rounded border border-[#A7F3D0] bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-semibold italic text-[#047857]">
              ✓Verified
            </span>
          )}
        </div>

        <div className="pt-0.5 text-[11px] font-normal text-[#68605B]">
          {rating > 0 ? `★ ${rating.toFixed(1)}` : "No ratings yet"}
          {product.salesCount && product.salesCount > 0 ? ` · ${product.salesCount} sold` : ""}
        </div>
      </div>
    </article>
  );
}
