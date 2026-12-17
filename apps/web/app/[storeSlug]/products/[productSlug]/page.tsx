import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { apiFetch } from "@/lib/api";
import type { Product } from "@/types";
import { ImageGallery } from "@/components/product/ImageGallery";
import { ProductBuyBox } from "@/components/product/ProductBuyBox";
import { DeliveryEstimator } from "@/components/product/DeliveryEstimator";
import { ReviewsSection } from "@/components/product/ReviewsSection";
import { ChevronRight } from "lucide-react";

export default async function StoreProductPage({
  params,
}: {
  params: Promise<{ storeSlug: string; productSlug: string }>;
}) {
  const { storeSlug, productSlug } = await params;

  // First attempt backend fetch
  const product = await apiFetch<Product>(
    `/api/products/${storeSlug}/products/${productSlug}`
  ).catch(() => null);



  if (!product) {
    notFound();
  }

  return (
    <main className="mx-auto w-full max-w-[1440px] space-y-7 px-4 py-6 sm:px-6 lg:px-8 lg:py-9">
      {/* Store Breadcrumb Navigation */}
      <nav className="text-xs text-muted flex items-center flex-wrap gap-1.5">
        <Link href="/" className="hover:text-dark">Marketplace</Link>
        <ChevronRight className="w-3 h-3 text-border-gold" />
        <Link href={`/${product.store.slug}`} className="hover:text-dark font-medium text-deep">
          {product.store.displayName}
        </Link>
        <ChevronRight className="w-3 h-3 text-border-gold" />
        <span className="text-dark font-medium truncate max-w-200px sm:max-w-xs">
          {product.name}
        </span>
      </nav>

      {/* Main 3-Column Product Section */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2 xl:grid-cols-[minmax(340px,420px)_minmax(0,1fr)_280px] xl:gap-7">
        {/* Left Column: Multi-Image Gallery */}
        <div>
          <ImageGallery images={product.images} productName={product.name} />
        </div>

        {/* Center Column: Interactive Product Buy Box */}
        <ProductBuyBox product={product} />

        {/* Right Column: Delivery Estimator & Dedicated Storefront Profile */}
        <aside className="space-y-4">
          <DeliveryEstimator store={product.store} />

          <div className="premily-card p-4 rounded-2xl border border-border-gold bg-white shadow-xs space-y-3 text-xs">
            <span className="text-[11px] text-muted uppercase tracking-wider font-semibold block">
              Store Owner
            </span>
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-full bg-cream border border-border-gold grid place-items-center font-serif font-bold text-deep text-sm">
                {product.store.displayName.charAt(0)}
              </div>
              <div>
                <h4 className="font-semibold text-dark text-sm leading-tight">
                  {product.store.displayName}
                </h4>
                <Link
                  href={`/${product.store.slug}`}
                  className="text-[11px] text-deep font-semibold hover:underline block mt-0.5"
                >
                  Visit Dedicated Storefront →
                </Link>
              </div>
            </div>
          </div>
        </aside>
      </div>

      <section className="premily-card space-y-3 p-5 sm:p-6" aria-labelledby="store-product-description">
        <h2 id="store-product-description" className="border-b border-border-gold/70 pb-3 font-serif text-lg font-semibold text-dark">
          About this product
        </h2>
        <p className="whitespace-pre-line text-sm leading-7 text-dark/85">
          {product.description || "The seller has not added a product description yet."}
        </p>
      </section>

      {/* Verified Reviews Section */}
      <div className="pt-1">
        <ReviewsSection
          productId={product.id}
          initialReviews={product.reviews}
          avgRating={Number(product.avgRating ?? 0)}
          reviewCount={product.reviewCount ?? 0}
        />
      </div>
    </main>
  );
}
