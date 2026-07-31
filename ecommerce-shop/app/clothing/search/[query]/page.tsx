"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Search, Loader2, ArrowLeft } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import QuickViewModal from "@/components/QuickViewModal";
import { Button } from "@/components/ui/button";
import type { StoreProduct } from "@/lib/store";
import { useProductsDetailed } from "@/hooks/use-products";

const SearchPage = () => {
    const { query } = useParams() as { query: string };
    const decoded = decodeURIComponent(query || "");

    const { products, loading } = useProductsDetailed({ search: decoded });
    const [quickView, setQuickView] = useState<StoreProduct | null>(null);

    const total = products.length;

    return (
        <>
            {/* Header */}
            <section className="border-b border-border/40 bg-background py-6 lg:py-8">
                <div className="container-page space-y-2">
                    <p className="text-[11px] font-medium tracking-wider uppercase text-muted-foreground">
                        Search Results
                    </p>
                    <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-extrabold text-foreground tracking-tight">
                        &ldquo;{decoded}&rdquo;
                    </h1>
                    {!loading && (
                        <p className="text-xs sm:text-sm text-muted-foreground">
                            {total > 0
                                ? `${total} item${total === 1 ? "" : "s"} found`
                                : "No results found"}
                        </p>
                    )}
                </div>
            </section>

            {/* Results */}
            <section className="container-page py-12">
                {loading ? (
                    <div className="flex items-center justify-center py-24">
                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                    </div>
                ) : products.length === 0 ? (
                    <div className="py-24 text-center max-w-md mx-auto">
                        <Search className="mx-auto h-10 w-10 text-muted-foreground" />
                        <h2 className="mt-4 font-serif text-2xl">Nothing matched</h2>
                        <p className="mt-2 text-muted-foreground">
                            Try a different search term or browse our full collection.
                        </p>
                        <Button asChild className="mt-6 rounded-none">
                            <Link href="/clothing">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Browse all
                            </Link>
                        </Button>
                    </div>
                ) : (
                    <div className="grid gap-x-4 gap-y-10 grid-cols-2 lg:grid-cols-4">
                        {products.map((p) => (
                            <ProductCard key={p.id} product={p} onQuickView={setQuickView} />
                        ))}
                    </div>
                )}
            </section>

            <QuickViewModal
                product={quickView}
                onClose={() => setQuickView(null)}
            />
        </>
    );
};

export default SearchPage;
