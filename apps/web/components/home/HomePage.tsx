import { apiFetch } from "@/lib/api";
import type { Category } from "@/types";
import { CategoryGrid } from "./CategorySections";
import { HeroSection } from "./HeroSection";
import { FlashSaleSection, RecommendedProductsSection } from "./ProductSections";

export const dynamic = "force-dynamic";

export async function HomePage() {
  let categories: Category[] = [];
  try {
    categories = await apiFetch<Category[]>("/api/categories");
  } catch (error) {
    console.error("Unable to load marketplace categories:", error);
  }

  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-9 px-4 py-6 sm:px-6 lg:gap-12 lg:px-8 lg:py-8">
      <HeroSection />
      <CategoryGrid categories={categories} />
      <FlashSaleSection />
      <RecommendedProductsSection />
    </main>
  );
}
