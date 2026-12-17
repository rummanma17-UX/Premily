import Link from "next/link";
import { Mail } from "lucide-react";

const linkClass = "text-cream/70 transition-colors hover:text-gold";
const columnClass = "space-y-3";
const listClass = "space-y-2.5 text-xs";

export function SiteFooter() {
  return (
    <footer className="mt-16 bg-dark text-cream">
      <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-10 px-5 py-12 sm:px-8 md:grid-cols-4 lg:py-14">
        <div className="col-span-2 max-w-sm space-y-4">
          <Link href="/" className="font-serif text-xl font-bold tracking-[.16em] text-gold">
            PREMILY<span className="text-white">.</span>
          </Link>
          <p className="text-xs leading-6 text-cream/65">
            A marketplace connecting shoppers with independent stores across Bangladesh.
            Discover products, meet local businesses and shop with confidence.
          </p>
          <a href="mailto:support@premily.com" className="inline-flex items-center gap-2 text-xs font-medium text-cream transition hover:text-gold">
            <Mail className="size-4" aria-hidden="true" />
            support@premily.com
          </a>
        </div>

        <div className={columnClass}>
          <h2 className="text-[10px] font-bold uppercase tracking-[.16em] text-gold">Discover</h2>
          <ul className={listClass}>
            <li><Link href="/products" className={linkClass}>All products</Link></li>
            <li><Link href="/account/orders" className={linkClass}>Track an order</Link></li>
            <li><Link href="/account" className={linkClass}>My account</Link></li>
          </ul>
        </div>

        <div className={columnClass}>
          <h2 className="text-[10px] font-bold uppercase tracking-[.16em] text-gold">For sellers</h2>
          <ul className={listClass}>
            <li><Link href="/login?tab=signup" className={linkClass}>Create a store</Link></li>
            <li><Link href="/login" className={linkClass}>Seller sign in</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 px-5 py-5 sm:px-8">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-2 text-[11px] text-cream/55 sm:flex-row">
          <p>© {new Date().getFullYear()} PREMILY. All rights reserved.</p>
          <p>Made for independent commerce in Bangladesh.</p>
        </div>
      </div>
    </footer>
  );
}
