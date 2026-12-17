import Link from "next/link";
import { ArrowRight, BadgeCheck, MapPin, Truck } from "lucide-react";

export function HeroSection() {
  return (
    <section className="space-y-4">
      <div className="relative isolate min-h-[330px] overflow-hidden rounded-3xl bg-dark sm:min-h-[410px] lg:min-h-[460px]">
        {/* eslint-disable-next-line @next/next/no-img-element -- remote editorial hero image */}
        <img
          src="https://picsum.photos/id/1068/1800/900"
          alt="Warm, contemporary living space"
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-dark/90 via-dark/65 to-dark/10" />
        <div className="flex min-h-[330px] max-w-2xl flex-col justify-center px-6 py-12 text-cream sm:min-h-[410px] sm:px-12 lg:min-h-[460px] lg:px-16">
          <span className="mb-4 inline-flex w-fit items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.16em] text-cream/90 backdrop-blur-sm">
            <span className="size-1.5 rounded-full bg-gold" />
            PREMILY Marketplace
          </span>
          <h1 className="max-w-xl font-serif text-3xl leading-[1.15] tracking-tight sm:text-5xl lg:text-[3.5rem]">
            Find something worth keeping.
          </h1>
          <p className="mt-4 max-w-md text-sm leading-6 text-cream/80 sm:text-base sm:leading-7">
            Discover considered products from independent stores across Bangladesh.
            Shop directly from the people behind the products.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link href="/products" className="gbtn gap-2 rounded-full px-5 py-3 text-xs">
              Explore products <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link href="/login?tab=signup" className="rounded-full border border-white/45 px-5 py-3 text-xs font-semibold text-white transition hover:bg-white/10">
              Open a store
            </Link>
          </div>
        </div>
        <div className="absolute bottom-5 right-6 hidden items-center gap-2 rounded-xl border border-white/20 bg-dark/35 px-4 py-3 text-[11px] text-white backdrop-blur-md sm:flex">
          <MapPin className="size-4 text-light-gold" aria-hidden="true" />
          Independent stores. Nationwide discovery.
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-border-gold/70 bg-white p-4 shadow-sm sm:grid-cols-3 sm:gap-5 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-cream text-deep"><BadgeCheck className="size-4" /></span>
          <div><p className="text-xs font-semibold text-dark">Verified sellers</p><p className="mt-0.5 text-[10px] text-muted">Clear seller verification</p></div>
        </div>
        <div className="flex items-center gap-3 sm:border-x sm:border-border-gold/70 sm:px-5">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-cream text-deep"><Truck className="size-4" /></span>
          <div><p className="text-xs font-semibold text-dark">Nationwide delivery</p><p className="mt-0.5 text-[10px] text-muted">Delivery across Bangladesh</p></div>
        </div>
        <div className="flex items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-cream text-deep"><MapPin className="size-4" /></span>
          <div><p className="text-xs font-semibold text-dark">Independent stores</p><p className="mt-0.5 text-[10px] text-muted">Shop from local businesses</p></div>
        </div>
      </div>
    </section>
  );
}
