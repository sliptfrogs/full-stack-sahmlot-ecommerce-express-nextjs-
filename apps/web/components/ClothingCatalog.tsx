"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CustomSelect } from "@/components/ui/custom-select";
import FilterDrawer, {
  defaultFilters,
  type FilterState,
} from "@/components/FilterDrawer";
import ProductCard from "@/components/ProductCard";
import QuickViewModal from "@/components/QuickViewModal";
import { useProductsDetailed, type Product } from "@/hooks/use-products";
import { useCategoryTree, useProductFacets } from "@/hooks/useCategories";
import { cn } from "@/lib/utils";

type MainCategory = "men" | "women";

type Props = {
  mainCategory: MainCategory;
  childCategory?: string;
  initialQuery: Record<string, string>;
};

const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "popular", label: "Most Popular" },
];

const COLOR_HEX: Record<string, string> = {
  black: "#000000",
  white: "#ffffff",
  blue: "#3b82f6",
  green: "#22c55e",
  red: "#ef4444",
  navy: "#1e3a8a",
  pink: "#ec4899",
  gray: "#6b7280",
  grey: "#6b7280",
};

const titleCase = (value: string) =>
  value
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

const parseList = (value?: string) =>
  value
    ? value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
    : [];

function initialFilters(
  childCategory: string | undefined,
  query: Record<string, string>,
): FilterState {
  const maxPrice = Number(query.max_price || 10000);
  return {
    ...defaultFilters(Number.isFinite(maxPrice) ? maxPrice : 10000),
    sort: query.sort || "recommend",
    price: [Number(query.min_price || 0), maxPrice],
    sizes: parseList(query.size),
    colors: parseList(query.color),
    categories: childCategory ? [childCategory] : [],
    subcategories: [],
    badges: parseList(query.badge),
    brands: parseList(query.brand),
    collections: parseList(query.collection),
    availability: query.availability || "",
    rating: query.rating ? Number(query.rating) : null,
  };
}

export default function ClothingCatalog({
  mainCategory,
  childCategory,
  initialQuery,
}: Props) {
  const router = useRouter();
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [filters] = useState(() =>
    initialFilters(childCategory, initialQuery),
  );
  const [quickView, setQuickView] = useState<Product | null>(null);

  const treeQuery = useCategoryTree();
  const facetQuery = useProductFacets(mainCategory, childCategory);
  const root = treeQuery.data?.find((item) => item.slug === mainCategory);
  const childIsValid =
    !childCategory ||
    root?.children?.some((item) => item.slug === childCategory);

  useEffect(() => {
    if (!treeQuery.isLoading && childCategory && !childIsValid) {
      router.replace(`/clothing/${mainCategory}`);
    }
  }, [childCategory, childIsValid, mainCategory, router, treeQuery.isLoading]);

  const priceWasSet =
    initialQuery.min_price !== undefined ||
    initialQuery.max_price !== undefined;
  const productQuery = useProductsDetailed({
    category: mainCategory,
    subcategory: childCategory,
    sort: initialQuery.sort,
    minPrice: priceWasSet ? filters.price[0] : undefined,
    maxPrice: priceWasSet ? filters.price[1] : undefined,
    sizes: filters.sizes.length ? filters.sizes : undefined,
    colors: filters.colors.length ? filters.colors : undefined,
    badges: filters.badges.length ? filters.badges : undefined,
    brands: filters.brands.length ? filters.brands : undefined,
    collectionId: filters.collections.at(-1),
    availability: filters.availability || undefined,
    minRating: filters.rating ?? undefined,
    limit: 100,
  });

  const facets = useMemo(() => {
    const data = facetQuery.data;
    return {
      priceMin: data?.priceRange.min_price ?? 0,
      priceMax: data?.priceRange.max_price ?? 500,
      sizes: data?.sizes ?? [],
      colors: (data?.colors ?? []).map((name) => ({
        name,
        hex: COLOR_HEX[name.toLowerCase()] || "#888888",
      })),
      categories: (data?.categories ?? []).map((category) => ({
        value: category.slug,
        label: category.name,
      })),
      subcategories: [],
      badges: data?.badges ?? [],
      brands: (data?.brands ?? []).map((brand) => ({
        value: String(brand.id),
        label: brand.name,
      })),
      collections: (data?.collections ?? []).map((collection) => ({
        value: String(collection.id),
        label: collection.name,
      })),
      availability: data?.availability,
    };
  }, [facetQuery.data]);

  const filterValue = useMemo<FilterState>(
    () =>
      priceWasSet
        ? filters
        : { ...filters, price: [facets.priceMin, facets.priceMax] },
    [facets.priceMax, facets.priceMin, filters, priceWasSet],
  );

  const navigateWithFilters = (next: FilterState) => {
    const selectedChild = next.categories.at(-1);
    const params = new URLSearchParams();
    if (next.sort !== "recommend") params.set("sort", next.sort);
    if (next.sizes.length) params.set("size", next.sizes.join(","));
    if (next.colors.length) params.set("color", next.colors.join(","));
    if (next.badges.length) params.set("badge", next.badges[0]);
    if (next.brands.length) params.set("brand", next.brands.join(","));
    if (next.collections.length)
      params.set("collection", next.collections.at(-1) || "");
    if (next.availability) params.set("availability", next.availability);
    if (next.rating) params.set("rating", String(next.rating));
    const priceChanged =
      next.price[0] !== filterValue.price[0] ||
      next.price[1] !== filterValue.price[1];
    if (priceWasSet || priceChanged) {
      params.set("min_price", String(next.price[0]));
      params.set("max_price", String(next.price[1]));
    }

    const path = `/clothing/${mainCategory}${selectedChild ? `/${selectedChild}` : ""}`;
    router.push(`${path}${params.size ? `?${params}` : ""}`);
  };

  const switchParent = (parent: MainCategory) => {
    setFilterDrawerOpen(false);
    router.push(`/clothing/${parent}`);
  };

  const loading =
    productQuery.loading ||
    facetQuery.isLoading ||
    treeQuery.isLoading ||
    !childIsValid;
  const heading = childCategory
    ? `${titleCase(childCategory)}`
    : `${titleCase(mainCategory)}'s Clothing`;

  return (
    <div className="min-h-screen select-none bg-background pb-20">
      <section className="border-b border-border/40 bg-background py-6 lg:py-8">
        <div className="container-page space-y-3">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground"
          >
            <Link href="/" className="transition-colors hover:text-foreground">
              Home
            </Link>
            <span>/</span>
            <Link
              href={`/clothing/${mainCategory}`}
              className="transition-colors hover:text-foreground"
            >
              {titleCase(mainCategory)}
            </Link>
            {childCategory && (
              <>
                <span>/</span>
                <span className="font-semibold text-foreground">
                  {titleCase(childCategory)}
                </span>
              </>
            )}
          </nav>
          <h1 className="font-serif text-3xl font-extrabold tracking-tight text-foreground lg:text-4xl">
            {heading}
          </h1>
          <p className="text-sm text-muted-foreground">
            Shop only {titleCase(mainCategory)} products and available filters.
          </p>
        </div>
      </section>

      <section className="container-page space-y-6 py-8">
        <div className="flex flex-col gap-4 border-b border-border/60 pb-5">
          <div className="flex items-center justify-between gap-4">
            <div className="inline-flex border border-border/80 bg-secondary/30 p-1">
              {(["men", "women"] as const).map((parent) => (
                <button
                  key={parent}
                  onClick={() => switchParent(parent)}
                  className={cn(
                    "px-7 py-2 text-xs font-bold uppercase tracking-[0.2em] transition-colors",
                    mainCategory === parent
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {parent}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setFilterDrawerOpen(true)}
                className="h-9 rounded-full px-4"
              >
                <SlidersHorizontal className="mr-2 h-3.5 w-3.5" /> Filter
              </Button>
              <span className="whitespace-nowrap text-xs text-muted-foreground">
                {loading ? "—" : productQuery.total} products
              </span>
              <CustomSelect
                options={SORT_OPTIONS}
                value={initialQuery.sort || "featured"}
                onChange={(sort) =>
                  navigateWithFilters({ ...filterValue, sort })
                }
                size="sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => router.push(`/clothing/${mainCategory}`)}
              className={cn(
                "border px-4 py-2 text-xs font-semibold uppercase tracking-wider",
                !childCategory
                  ? "border-foreground bg-foreground text-background"
                  : "border-border hover:border-foreground",
              )}
            >
              All {titleCase(mainCategory)}
            </button>
            {(root?.children ?? []).map((child) => (
              <button
                key={child.id}
                onClick={() =>
                  router.push(`/clothing/${mainCategory}/${child.slug}`)
                }
                className={cn(
                  "border px-4 py-2 text-xs font-semibold uppercase tracking-wider",
                  childCategory === child.slug
                    ? "border-foreground bg-foreground text-background"
                    : "border-border hover:border-foreground",
                )}
              >
                {child.name}
              </button>
            ))}
          </div>

          {childCategory && (
            <button
              onClick={() => router.push(`/clothing/${mainCategory}`)}
              className="flex w-fit items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs"
            >
              Category: {titleCase(childCategory)} <X className="h-3 w-3" />
            </button>
          )}
        </div>

        {loading ? (
          <CatalogSkeleton />
        ) : productQuery.error ? (
          <EmptyState message={productQuery.error} />
        ) : productQuery.products.length === 0 ? (
          <EmptyState message="No products exist in this category yet." />
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
            {productQuery.products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={setQuickView}
              />
            ))}
          </div>
        )}
      </section>

      <FilterDrawer
        open={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
        value={filterValue}
        onApply={navigateWithFilters}
        facets={facets}
        resultCount={productQuery.total}
        mainCategory={titleCase(mainCategory)}
      />
      <QuickViewModal product={quickView} onClose={() => setQuickView(null)} />
    </div>
  );
}

function CatalogSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
      {Array.from({ length: 8 }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse space-y-3 rounded-xl border border-border/60 bg-card p-3.5"
        >
          <div className="aspect-[4/5] rounded-lg bg-secondary/60" />
          <div className="h-4 w-3/4 rounded bg-secondary/80" />
          <div className="h-3 w-1/2 rounded bg-secondary/60" />
        </div>
      ))}
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="space-y-3 border border-border/60 bg-card px-8 py-20 text-center">
      <h2 className="font-serif text-2xl font-bold">No Products Found</h2>
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  );
}
