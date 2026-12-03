"use client";

import { useState } from "react";
import { MapPin, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { DistrictPicker } from "@/components/DistrictPicker";
import { BANGLADESH_DISTRICTS } from "@/lib/bangladesh-districts";
import type { StoreSummary } from "@/types";

export function DeliveryEstimator({ store }: { store: StoreSummary }) {
  const [selectedDistrict, setSelectedDistrict] = useState("Dhaka");

  const homeDistrict = store.homeDistrict?.trim().toLowerCase() ?? "dhaka";
  const isLocal = selectedDistrict.toLowerCase() === homeDistrict;

  const cost = isLocal ? 70 : 150;
  const deliveryTime = isLocal ? "1 - 2 Business Days" : "3 - 5 Business Days";

  return (
    <div className="premily-card space-y-3 rounded-2xl border border-border-gold bg-white p-4 text-xs shadow-xs sm:text-sm">
      <div className="flex items-center gap-1.5 border-b border-border-gold/40 pb-2.5 font-semibold text-dark">
        <Truck className="size-4 text-deep" aria-hidden="true" />
        Delivery Information
      </div>

      <DistrictPicker
        value={selectedDistrict}
        onChange={setSelectedDistrict}
        districts={BANGLADESH_DISTRICTS}
        label="Check delivery to"
        className="w-full"
      />

      <div className="flex items-center gap-1.5 text-xs text-dark">
        <MapPin className="size-3.5 text-deep" aria-hidden="true" />
        <span>Delivery estimate:</span>
        <b className="ml-auto text-right font-semibold">{deliveryTime}</b>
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
