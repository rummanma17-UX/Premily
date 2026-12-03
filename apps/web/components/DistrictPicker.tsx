"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown, MapPin, Search, X } from "lucide-react";

export type DistrictPickerOption = {
  name: string;
  division?: string;
};

type DistrictPickerProps = {
  value: string;
  onChange: (district: string) => void;
  districts: readonly DistrictPickerOption[];
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
  buttonClassName?: string;
  emptyMessage?: string;
};

export function DistrictPicker({
  value,
  onChange,
  districts,
  label,
  placeholder = "Choose a district",
  disabled = false,
  id,
  className = "",
  buttonClassName = "",
  emptyMessage = "No districts match your search.",
}: DistrictPickerProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const generatedId = useId();
  const triggerId = id ? `${id}-trigger` : `district-picker-${generatedId}`;
  const searchInputId = id ? `${id}-search` : `district-search-${generatedId}`;

  const selectedDistrict = districts.find((district) => district.name === value);
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const filteredDistricts = districts.filter((district) => (
    !normalizedQuery ||
    district.name.toLocaleLowerCase().includes(normalizedQuery) ||
    (district.division ?? "").toLocaleLowerCase().includes(normalizedQuery)
  ));

  const close = () => {
    setOpen(false);
    setQuery("");
  };

  const choose = (district: DistrictPickerOption) => {
    onChange(district.name);
    close();
  };

  useEffect(() => {
    if (!open) return;

    const dismiss = () => {
      setOpen(false);
      setQuery("");
    };

    const handleDocumentClick = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        dismiss();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismiss();
    };

    document.addEventListener("click", handleDocumentClick);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("click", handleDocumentClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={`relative min-w-0 ${className}`}>
      {label && (
        <label htmlFor={triggerId} className="mb-1.5 block text-xs font-semibold text-dark">
          {label}
        </label>
      )}

      <button
        id={triggerId}
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        disabled={disabled}
        aria-expanded={open}
        aria-haspopup="dialog"
        className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border border-border-gold bg-white px-3.5 py-2.5 text-left text-sm text-dark outline-none transition hover:border-deep focus-visible:border-deep focus-visible:ring-2 focus-visible:ring-deep/15 disabled:cursor-not-allowed disabled:opacity-50 ${buttonClassName}`}
      >
        <span className="flex min-w-0 items-center gap-2">
          <MapPin className="size-4 shrink-0 text-deep" aria-hidden="true" />
          <span className="min-w-0">
            <span className={`block truncate font-semibold ${value ? "text-dark" : "text-muted"}`}>
              {selectedDistrict?.name || value || placeholder}
            </span>
            {selectedDistrict?.division && (
              <span className="block truncate text-[10px] text-muted">
                {selectedDistrict.division} Division
              </span>
            )}
          </span>
        </span>
        <ChevronDown
          className={`size-4 shrink-0 text-muted transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-label="Close district picker"
            onClick={close}
            className="fixed inset-0 z-[60] bg-dark/20 sm:hidden"
          />

          <div
            role="dialog"
            aria-label={label ?? "Choose a district"}
            className="fixed inset-x-3 top-[16vh] z-[70] mx-auto max-h-[68vh] max-w-lg overflow-hidden rounded-2xl border border-border-gold/70 bg-white shadow-2xl sm:absolute sm:inset-x-0 sm:top-full sm:mx-0 sm:mt-2 sm:w-full sm:max-h-[min(26rem,65vh)] sm:max-w-none"
          >
            <div className="flex items-center justify-between gap-3 border-b border-border-gold/50 bg-cream/50 px-4 py-3">
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-dark">Choose a district</h3>
                <p className="mt-0.5 text-[10px] text-muted">
                  Search by district or division
                </p>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Close district picker"
                className="grid size-8 shrink-0 place-items-center rounded-lg text-muted transition hover:bg-white hover:text-dark"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-3 sm:p-4">
              <label htmlFor={searchInputId} className="sr-only">
                Search districts
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
                <input
                  id={searchInputId}
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  autoComplete="off"
                  placeholder="Search district or division…"
                  className="w-full rounded-xl border border-border-gold/70 bg-white py-2.5 pl-9 pr-3 text-sm text-dark outline-none transition placeholder:text-muted focus:border-deep focus:ring-2 focus:ring-deep/10"
                />
              </div>

              <div className="mb-2 mt-3 flex items-center justify-between gap-3">
                <span className="text-[10px] font-semibold uppercase tracking-wide text-muted">
                  Bangladesh districts
                </span>
                <span className="text-[10px] tabular-nums text-muted">
                  {filteredDistricts.length} of {districts.length}
                </span>
              </div>

              <div className="grid max-h-[min(42vh,20rem)] grid-cols-1 gap-1 overflow-y-auto overscroll-contain pr-1 sm:max-h-64 sm:grid-cols-2">
                {filteredDistricts.length > 0 ? (
                  filteredDistricts.map((district) => {
                    const selected = district.name === value;

                    return (
                      <button
                        key={district.name}
                        type="button"
                        onClick={() => choose(district)}
                        aria-pressed={selected}
                        className={`flex min-h-12 items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition active:scale-[0.99] ${
                          selected
                            ? "border-deep bg-cream"
                            : "border-transparent hover:border-border-gold/70 hover:bg-cream/60"
                        }`}
                      >
                        <span className="min-w-0">
                          <span className={`block truncate text-sm font-semibold ${selected ? "text-deep" : "text-dark"}`}>
                            {district.name}
                          </span>
                          {district.division && (
                            <span className="mt-0.5 block truncate text-[10px] text-muted">
                              {district.division} Division
                            </span>
                          )}
                        </span>
                        {selected && (
                          <Check className="size-4 shrink-0 text-deep" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })
                ) : (
                  <p className="col-span-full rounded-xl bg-cream/60 px-3 py-5 text-center text-xs text-muted">
                    {emptyMessage}
                  </p>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
