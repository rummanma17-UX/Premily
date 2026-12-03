"use client";

import { useEffect, useRef, useState } from "react";
import {
  Check,
  MapPin,
  RotateCcw,
  Search,
  ShieldCheck,
  Truck,
  X,
} from "lucide-react";
import { BANGLADESH_DISTRICTS } from "@/lib/bangladesh-districts";
import type { StoreSummary } from "@/types";

export function DeliveryEstimator({ store }: { store: StoreSummary }) {
  const [selectedDistrict, setSelectedDistrict] = useState("Dhaka");
  const [isChanging, setIsChanging] = useState(false);
  const [districtQuery, setDistrictQuery] = useState("");
  const selectorRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const homeDistrict = store.homeDistrict?.trim().toLowerCase() ?? "dhaka";
  const isLocal = selectedDistrict.toLowerCase() === homeDistrict;

  const cost = isLocal ? 70 : 150;
  const deliveryTime = isLocal ? "1 - 2 Business Days" : "3 - 5 Business Days";

  const filteredDistricts = BANGLADESH_DISTRICTS.filter((district) => {
    const query = districtQuery.trim().toLocaleLowerCase();
    return (
      !query ||
      district.name.toLocaleLowerCase().includes(query) ||
      district.division.toLocaleLowerCase().includes(query)
    );
  });

  const closeSelector = () => {
    setIsChanging(false);
    setDistrictQuery("");
  };

  const selectDistrict = (districtName: string) => {
    setSelectedDistrict(districtName);
    closeSelector();
  };

  useEffect(() => {
    if (!isChanging) return;

    searchRef.current?.focus();

    const dismissSelector = () => {
      setIsChanging(false);
      setDistrictQuery("");
    };

    const handleDocumentClick = (event: MouseEvent) => {
      if (!selectorRef.current?.contains(event.target as Node)) {
        dismissSelector();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        dismissSelector();
      }
    };

    // Let the tapped control receive its click before dismissing this picker.
    document.addEventListener("click", handleDocumentClick);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("click", handleDocumentClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isChanging]);

  return (
    <div className="premily-card space-y-3 rounded-2xl border border-border-gold bg-white p-4 text-xs shadow-xs sm:text-sm">
      <div ref={selectorRef} className="relative">
        <div className="flex items-center justify-between border-b border-border-gold/40 pb-2.5">
          <span className="flex items-center gap-1.5 font-semibold text-dark">
            <Truck className="size-4 text-deep" aria-hidden="true" />
            Delivery Information
          </span>
          <button
            type="button"
            onClick={() => {
              if (isChanging) closeSelector();
              else setIsChanging(true);
            }}
            aria-expanded={isChanging}
            aria-controls="product-delivery-district-picker"
            className="cursor-pointer text-xs font-semibold text-deep transition hover:underline"
          >
            {isChanging ? "Close" : "Change District"}
          </button>
        </div>

        {isChanging && (
          <div
            id="product-delivery-district-picker"
            role="dialog"
            aria-label="Choose destination district"
            className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-border-gold/70 bg-white p-3 shadow-xl"
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold text-dark">Choose a district</h3>
                <p className="mt-0.5 text-[10px] text-muted">
                  Search all 64 districts in Bangladesh.
                </p>
              </div>
              <button
                type="button"
                onClick={closeSelector}
                aria-label="Close district selector"
                className="grid size-7 shrink-0 place-items-center rounded-lg text-muted transition hover:bg-cream hover:text-dark"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            <label htmlFor="product-district-search" className="sr-only">
              Search districts
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                ref={searchRef}
                id="product-district-search"
                type="search"
                value={districtQuery}
                onChange={(event) => setDistrictQuery(event.target.value)}
                autoComplete="off"
                placeholder="Search district or division…"
                className="w-full rounded-xl border border-border-gold/70 bg-white py-2 pl-9 pr-3 text-xs text-dark outline-none transition placeholder:text-muted focus:border-deep focus:ring-2 focus:ring-deep/10"
              />
            </div>

            <div className="mb-2 mt-3 flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-muted">
                Districts
              </span>
              <span className="text-[10px] tabular-nums text-muted">
                {filteredDistricts.length} of {BANGLADESH_DISTRICTS.length}
              </span>
            </div>

            <div className="grid max-h-56 grid-cols-1 gap-1 overflow-y-auto overscroll-contain pr-1 sm:grid-cols-2">
              {filteredDistricts.length > 0 ? (
                filteredDistricts.map((district) => {
                  const isSelected = district.name === selectedDistrict;

                  return (
                    <button
                      key={district.name}
                      type="button"
                      onClick={() => selectDistrict(district.name)}
                      aria-pressed={isSelected}
                      className={`flex min-h-12 items-center justify-between gap-2 rounded-xl border px-2.5 py-2 text-left transition ${
                        isSelected
                          ? "border-deep bg-cream"
                          : "border-transparent hover:border-border-gold/70 hover:bg-cream/60"
                      }`}
                    >
                      <span className="min-w-0">
                        <span className={`block truncate text-xs font-semibold ${
                          isSelected ? "text-deep" : "text-dark"
                        }`}>
                          {district.name}
                        </span>
                        <span className="mt-0.5 block truncate text-[10px] text-muted">
                          {district.division} Division
                        </span>
                      </span>
                      {isSelected && (
                        <Check
                          className="size-3.5 shrink-0 text-deep"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })
              ) : (
                <p className="col-span-full rounded-xl bg-cream/60 px-3 py-4 text-center text-xs text-muted">
                  No districts match “{districtQuery}”.
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-1.5 text-xs text-dark">
        <MapPin className="size-3.5 text-deep" aria-hidden="true" />
        <span>Deliver to:</span>
        <b className="font-semibold">{selectedDistrict}</b>
        <span className="ml-auto text-muted">({deliveryTime})</span>
      </div>

      <div className="flex items-center justify-between border-t border-border-gold/30 py-1 text-xs">
        <span className="text-muted">Standard Shipping Fee:</span>
        <span className="font-bold text-deep">৳{cost}</span>
      </div>

      <div className="space-y-1.5 border-t border-border-gold/30 pt-1 text-[11px] text-muted">
        <div className="flex items-center gap-1.5 text-dark">
          <ShieldCheck className="size-3.5 text-emerald-600" aria-hidden="true" />
          <span>Cash on Delivery Available</span>
        </div>
        <div className="flex items-center gap-1.5 text-dark">
          <RotateCcw className="size-3.5 text-deep" aria-hidden="true" />
          <span>7-Day Return & Replacement Policy</span>
        </div>
      </div>
    </div>
  );
}
