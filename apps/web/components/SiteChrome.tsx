"use client";

import { usePathname } from "next/navigation";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

const standaloneRoots = new Set(["login", "seller", "admin", "api"]);
const marketplaceRoots = new Set(["products", "checkout", "account", ...standaloneRoots]);

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/";
  const firstSegment = pathname.split("/").filter(Boolean)[0];
  const isStandalonePage = Boolean(
    firstSegment && (
      standaloneRoots.has(firstSegment) ||
      !marketplaceRoots.has(firstSegment)
    ),
  );

  if (isStandalonePage) return <>{children}</>;

  return (
    <>
      <SiteHeader />
      {children}
      <SiteFooter />
    </>
  );
}
