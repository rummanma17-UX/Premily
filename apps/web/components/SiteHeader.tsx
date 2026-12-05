"use client";

import { CartDrawer } from "@/components/cart/CartDrawer";
import { BrandLogo } from "@/components/BrandLogo";
import { apiFetch } from "@/lib/api";
import { CartService } from "@/lib/cart-service";
import type { DistrictShippingInfo } from "@/types";
import { matchesDistrictSearch } from "@/lib/district-search";
import {
  Check,
  ChevronDown,
  ExternalLink,
  Languages,
  LogOut,
  MapPin,
  Search,
  ShoppingBag,
  Settings,
  ShoppingCart,
  SlidersHorizontal,
  Store,
  UserRound,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

function subscribeToDeliveryDistrict(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("premily_delivery_change", callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("premily_delivery_change", callback);
  };
}

function getDeliveryDistrictSnapshot(): string {
  try {
    return localStorage.getItem("premily_delivery_district") || "Dhaka";
  } catch {
    return "Dhaka";
  }
}

function getServerDeliveryDistrictSnapshot(): string {
  return "Dhaka";
}

type AuthUser = {
  id: string;
  name: string;
  phone?: string | null;
  email?: string | null;
  role?: "CUSTOMER" | "SELLER" | "ADMIN";
  avatarUrl?: string | null;
};

export function SiteHeader() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [deliveryOpen, setDeliveryOpen] = useState(false);
  const [districtQuery, setDistrictQuery] = useState("");
  const [districts, setDistricts] = useState<DistrictShippingInfo[]>([]);

  // Initialize state directly from localStorage to prevent synchronous setState in useEffect
  const selectedDistrict = useSyncExternalStore(
    subscribeToDeliveryDistrict,
    getDeliveryDistrictSnapshot,
    getServerDeliveryDistrictSnapshot,
  );
  const menuRef = useRef<HTMLDivElement>(null);
  const deliveryPopoverRef = useRef<HTMLDivElement>(null);
  const desktopDeliveryButtonRef = useRef<HTMLButtonElement>(null);
  const mobileDeliveryButtonRef = useRef<HTMLButtonElement>(null);
  const districtSearchRef = useRef<HTMLInputElement>(null);

  const closeDeliverySelector = () => {
    setDeliveryOpen(false);
    setDistrictQuery("");
  };

  const filteredDistricts = districts.filter((district) =>
    matchesDistrictSearch(district.districtName, district.division, districtQuery),
  );

  const selectedDistrictInfo = districts.find(
    (district) => district.districtName === selectedDistrict,
  );

  const selectDeliveryDistrict = (districtName: string) => {
    try {
      localStorage.setItem("premily_delivery_district", districtName);
      window.dispatchEvent(new Event("premily_delivery_change"));
      closeDeliverySelector();
    } catch (error) {
      console.error("Unable to save delivery district:", error);
    }
  };

  useEffect(() => {
    const loadUser = async () => {
      try {
        const data = await apiFetch<{ user: AuthUser }>("/api/auth/me");
        setUser(data.user);
        localStorage.setItem("premily_user", JSON.stringify(data.user));
      } catch {
        setUser(null);
        localStorage.removeItem("premily_user");
      }
    };

    void loadUser();

    apiFetch<DistrictShippingInfo[]>("/api/shipping/districts")
      .then((records) => {
        setDistricts(records);
        const saved = localStorage.getItem("premily_delivery_district");
        if (
          saved &&
          !records.some((district) => district.districtName === saved)
        ) {
          localStorage.removeItem("premily_delivery_district");
          window.dispatchEvent(new Event("premily_delivery_change"));
        }
      })
      .catch((error) =>
        console.error("Unable to load delivery districts:", error),
      );

    const handleCartUpdate = () => setCartCount(CartService.getItemCount());
    const initialCartSync = window.setTimeout(handleCartUpdate, 0);

    window.addEventListener("premily_auth_change", loadUser);
    window.addEventListener("premily_cart_change", handleCartUpdate);
    window.addEventListener("storage", loadUser);

    return () => {
      window.removeEventListener("premily_auth_change", loadUser);
      window.removeEventListener("premily_cart_change", handleCartUpdate);
      window.removeEventListener("storage", loadUser);
      window.clearTimeout(initialCartSync);
    };
  }, []);

  // Only listen while a popup is open. Dismiss on click (after the target
  // control's own onClick), so outside taps do not interfere with interactions.
  useEffect(() => {
    if (!menuOpen && !deliveryOpen) return;

    const handleDocumentClick = (event: MouseEvent) => {
      const target = event.target as Node;

      if (menuOpen && menuRef.current && !menuRef.current.contains(target)) {
        setMenuOpen(false);
      }

      const clickedInsideDeliverySelector =
        deliveryPopoverRef.current?.contains(target) ||
        desktopDeliveryButtonRef.current?.contains(target) ||
        mobileDeliveryButtonRef.current?.contains(target);

      if (deliveryOpen && !clickedInsideDeliverySelector) {
        setDeliveryOpen(false);
        setDistrictQuery("");
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setDeliveryOpen(false);
        setDistrictQuery("");
      }
    };

    document.addEventListener("click", handleDocumentClick);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("click", handleDocumentClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen, deliveryOpen]);

  useEffect(() => {
    if (deliveryOpen) {
      districtSearchRef.current?.focus();
    }
  }, [deliveryOpen]);

  const handleLogout = async () => {
    try {
      await apiFetch<void>("/api/auth/logout", { method: "POST" });
    } catch {
      // The session may already have expired; clear the local display state anyway.
    }
    localStorage.removeItem("premily_user");
    setUser(null);
    setMenuOpen(false);
    window.dispatchEvent(new Event("premily_auth_change"));
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-surface shadow-xs border-b border-border-gold/40">
        {/* Top utility bar */}
        <div className="bg-dark text-cream text-[11px] py-1 px-4 border-b border-gold/20">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className="text-light-gold hidden sm:inline">
                PREMILY · Seller-Focused Architectural E-Commerce Bangladesh
              </span>
              <span className="text-cream/70">
                Inside Dhaka: ৳70 (1–2 days) · Outside Dhaka: ৳150 (3–5 days)
              </span>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/seller"
                className="text-light-gold hover:text-gold flex items-center gap-1 font-semibold transition"
              >
                <Store className="w-3 h-3 text-gold" />
                <span>Seller Center</span>
              </Link>
              <span className="text-gold/40">|</span>
              <Link
                href="/admin"
                className="text-cream/80 hover:text-gold flex items-center gap-1 transition"
              >
                <SlidersHorizontal className="w-3 h-3 text-gold" />
                <span>Admin</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 sm:gap-6">
          {/* Brand Logo */}
          <Link
            href="/"
            aria-label="PREMILY home"
            className="inline-flex shrink-0 items-center"
          >
            <BrandLogo width={140} height={50} />
          </Link>

          {/* Mobile Language Toggle */}
          <button
            type="button"
            className="ml-auto flex cursor-pointer items-center gap-1 rounded-full border border-gold/60 px-3 py-1 text-xs sm:hidden text-dark"
            aria-label="Choose language"
          >
            <Languages className="size-3.5 text-deep" aria-hidden="true" />
            বাংলা
          </button>

          {/* Delivery district selector */}
          <button
            type="button"
            ref={desktopDeliveryButtonRef}
            onClick={() => {
              if (deliveryOpen) closeDeliverySelector();
              else setDeliveryOpen(true);
            }}
            aria-expanded={deliveryOpen}
            aria-controls="delivery-district-popover"
            aria-haspopup="dialog"
            aria-label="Choose delivery district"
            className="hidden cursor-pointer items-center gap-2 rounded-xl border border-gold/40 px-3 py-1.5 transition hover:bg-cream md:flex"
          >
            <MapPin className="size-5 text-deep" aria-hidden="true" />
            <span className="text-left leading-tight">
              <span className="block text-[10px] text-muted">Deliver to</span>
              <span className="block text-sm font-semibold text-dark">
                {selectedDistrict}{" "}
                <ChevronDown
                  className={`ml-1 inline size-3 transition-transform ${deliveryOpen ? "rotate-180" : ""}`}
                />
              </span>
            </span>
          </button>

          {/* Marketplace Search Form */}
          <form
            action="/products"
            method="get"
            role="search"
            className="order-last flex w-full min-w-0 overflow-hidden rounded-full border-2 border-gold bg-surface sm:order-0 sm:w-auto sm:flex-1"
          >
            <label htmlFor="site-search" className="sr-only">
              Search products
            </label>
            <span className="hidden items-center border-r border-gold/40 bg-cream px-4 text-xs sm:flex text-muted font-medium">
              All Stores
            </span>
            <input
              id="site-search"
              name="q"
              type="search"
              className="min-w-0 flex-1 px-4 py-2.5 text-sm outline-none text-dark bg-white"
              placeholder="Search luxury furniture, decor, lighting…"
            />
            <button
              type="submit"
              className="gbtn grid place-items-center px-5 cursor-pointer"
              aria-label="Search"
            >
              <Search className="size-4" aria-hidden="true" />
            </button>
          </form>

          {/* User Auth Section */}
          <div className="flex items-center gap-3">
            {user ? (
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="flex items-center gap-2 p-1.5 rounded-xl border border-border-gold hover:border-deep bg-cream/30 hover:bg-cream/60 transition cursor-pointer"
                >
                  <div className="w-7 h-7 rounded-full bg-deep text-white font-bold grid place-items-center text-xs shrink-0 shadow-xs">
                    {user.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={user.avatarUrl!}
                        alt={user.name}
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      user.name?.charAt(0).toUpperCase() || "U"
                    )}
                  </div>
                  <div className="hidden sm:block text-left">
                    <span className="block max-w-25 truncate text-xs font-bold text-dark leading-tight">
                      {user.name}
                    </span>
                    <span className="block text-[9px] font-semibold text-deep uppercase tracking-wider">
                      {user.role || "CUSTOMER"}
                    </span>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-muted" />
                </button>

                {/* Dropdown Menu */}
                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white border border-border-gold rounded-2xl shadow-xl py-2 z-50 text-xs animate-in fade-in duration-150">
                    <div className="px-4 py-2.5 border-b border-border-gold/50 bg-cream/40">
                      <div className="font-bold text-dark truncate">
                        {user.name}
                      </div>
                      <div className="text-[11px] text-muted truncate">
                        {user.email || user.phone}
                      </div>
                      {user.phone && (
                        <div className="text-[10px] text-deep font-mono mt-0.5">
                          BD: {user.phone}
                        </div>
                      )}
                    </div>

                    <div className="py-1">
                      {user.role === "SELLER" && (
                        <>
                          <Link
                            href="/seller"
                            onClick={() => setMenuOpen(false)}
                            className="flex items-center gap-2 px-4 py-2 hover:bg-cream text-dark font-medium"
                          >
                            <Store className="w-4 h-4 text-deep" />
                            <span>Seller Operations Panel</span>
                          </Link>
                          <Link
                            href="/aura-home"
                            onClick={() => setMenuOpen(false)}
                            className="flex items-center gap-2 px-4 py-2 hover:bg-cream text-dark"
                          >
                            <ExternalLink className="w-4 h-4 text-muted" />
                            <span>My Dedicated Storefront</span>
                          </Link>
                        </>
                      )}

                      {user.role === "ADMIN" && (
                        <Link
                          href="/admin"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 hover:bg-cream text-dark font-medium"
                        >
                          <SlidersHorizontal className="w-4 h-4 text-deep" />
                          <span>PREMILY Superadmin Panel</span>
                        </Link>
                      )}

                      <Link
                        href="/account"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 hover:bg-cream text-dark"
                      >
                        <Settings className="w-4 h-4 text-muted" />
                        <span>Account Settings</span>
                      </Link>

                      <Link
                        href="/account/orders"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 hover:bg-cream text-dark"
                      >
                        <ShoppingBag className="w-4 h-4 text-muted" />
                        <span>My Order History</span>
                      </Link>

                      <Link
                        href="/checkout"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 hover:bg-cream text-dark"
                      >
                        <ShoppingCart className="w-4 h-4 text-muted" />
                        <span>Checkout & Delivery</span>
                      </Link>
                    </div>

                    <div className="pt-1 border-t border-border-gold/40">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-4 py-2 text-rose-600 hover:bg-rose-50 text-left cursor-pointer font-medium"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="flex items-center gap-1.5 text-xs sm:text-sm font-medium text-dark hover:text-deep transition py-1.5 px-2.5 rounded-xl border border-transparent hover:border-border-gold hover:bg-cream"
                >
                  <UserRound
                    className="size-4 sm:size-5 text-deep"
                    aria-hidden="true"
                  />
                  <span className="hidden sm:inline">Sign In</span>
                  <span className="sm:hidden font-semibold">Login</span>
                </Link>
              </div>
            )}

            {/* Cart Icon Button */}
            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              aria-label="Shopping cart"
              className="relative p-2 hover:text-deep transition text-dark cursor-pointer"
            >
              <ShoppingCart className="size-5 sm:size-6" aria-hidden="true" />
              {cartCount > 0 && (
                <span className="gbtn absolute -right-0.5 -top-0.5 grid size-5 place-items-center rounded-full text-[10px] font-bold">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Sub-header District Delivery Notice for Mobile */}
        <button
          type="button"
          ref={mobileDeliveryButtonRef}
          onClick={() => {
            if (deliveryOpen) closeDeliverySelector();
            else setDeliveryOpen(true);
          }}
          aria-expanded={deliveryOpen}
          aria-controls="delivery-district-popover"
          aria-haspopup="dialog"
          aria-label="Choose delivery district"
          className="flex w-full items-center gap-1 border-t border-border-gold/40 bg-cream px-4 py-2 text-left text-xs text-muted md:hidden"
        >
          <MapPin className="size-3.5 text-deep" aria-hidden="true" />
          <span>Deliver to:</span>
          <b className="text-dark">{selectedDistrict}</b>
          <ChevronDown
            className={`size-3 text-deep transition-transform ${deliveryOpen ? "rotate-180" : ""}`}
          />
        </button>
        {deliveryOpen && (
          <div
            ref={deliveryPopoverRef}
            id="delivery-district-popover"
            role="dialog"
            aria-label="Choose delivery district"
            className="absolute left-4 right-4 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-border-gold/70 bg-white shadow-2xl md:left-44 md:right-auto md:w-[410px]"
          >
            <div className="flex items-start justify-between gap-3 border-b border-border-gold/50 bg-cream/50 px-4 py-4">
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-deep shadow-xs">
                  <MapPin className="size-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-sm font-bold text-dark">Delivery location</h2>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-muted">
                    Choose a district to see its delivery estimate.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeDeliverySelector}
                aria-label="Close district selector"
                className="grid size-8 shrink-0 place-items-center rounded-lg text-muted transition hover:bg-white hover:text-dark"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-4">
              <label htmlFor="delivery-district-search" className="sr-only">
                Search districts
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
                <input
                  ref={districtSearchRef}
                  id="delivery-district-search"
                  type="search"
                  value={districtQuery}
                  onChange={(event) => setDistrictQuery(event.target.value)}
                  autoComplete="off"
                  placeholder="Search district or division…"
                  className="w-full rounded-xl border border-border-gold/70 bg-white py-2.5 pl-9 pr-3 text-sm text-dark outline-none transition placeholder:text-muted/80 focus:border-deep focus:ring-2 focus:ring-deep/10"
                />
              </div>

              <div className="mb-2 mt-3 flex items-center justify-between gap-3">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                  Bangladesh districts
                </span>
                <span className="text-[10px] tabular-nums text-muted">
                  {filteredDistricts.length} of {districts.length}
                </span>
              </div>

              <div className="grid max-h-64 grid-cols-1 gap-1.5 overflow-y-auto overscroll-contain pr-1">
                {districts.length === 0 ? (
                  <p className="col-span-full rounded-xl bg-cream/60 px-3 py-5 text-center text-xs text-muted">
                    Loading available districts…
                  </p>
                ) : filteredDistricts.length > 0 ? (
                  filteredDistricts.map((district) => {
                    const isSelected = district.districtName === selectedDistrict;

                    return (
                      <button
                        key={district.districtName}
                        type="button"
                        onClick={() => selectDeliveryDistrict(district.districtName)}
                        aria-pressed={isSelected}
                        className={`group flex min-h-14 items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition ${
                          isSelected
                            ? "border-deep bg-cream shadow-xs"
                            : "border-transparent hover:border-border-gold/70 hover:bg-cream/60"
                        }`}
                      >
                        <span className="min-w-0">
                          <span className={`block truncate text-sm font-semibold ${
                            isSelected ? "text-deep" : "text-dark"
                          }`}>
                            {district.districtName}
                          </span>
                          <span className="mt-0.5 block truncate text-[10px] text-muted">
                            {district.division} Division
                          </span>
                        </span>
                        {isSelected && (
                          <Check
                            className="size-4 shrink-0 text-deep"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })
                ) : (
                  <p className="col-span-full rounded-xl bg-cream/60 px-3 py-5 text-center text-xs text-muted">
                    No districts match “{districtQuery}”.
                  </p>
                )}
              </div>

              {selectedDistrictInfo && (
                <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-cream/70 px-3 py-2.5">
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
                      Estimated delivery to {selectedDistrict}
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-dark">
                      {selectedDistrictInfo.estimatedDaysMin}–{selectedDistrictInfo.estimatedDaysMax} days
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-bold tabular-nums text-deep">
                    ৳{Number(selectedDistrictInfo.baseCost).toLocaleString("en-BD")}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Cart Drawer Slide-Over */}
      <CartDrawer
        isOpen={cartDrawerOpen}
        onClose={() => setCartDrawerOpen(false)}
        isAuthenticated={Boolean(user)}
      />
    </>
  );
}
