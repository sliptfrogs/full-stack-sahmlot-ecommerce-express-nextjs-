'use client';

import { useMemo, useRef, useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ChevronDown, SlidersHorizontal, X, Filter } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import ProductCard from '@/components/ProductCard';
import QuickViewModal from '@/components/QuickViewModal';
import { useProducts, Product } from '@/hooks/use-products';
import { Category, categoryMeta, collections } from '@/data/products';
import FilterDrawer, { defaultFilters, FilterState } from '@/components/FilterDrawer';
import { CustomSelect } from '@/components/ui/custom-select';

// -----------------------------------------------------------------------------
// CategoryFilter – Senior-designed smooth category pills
// -----------------------------------------------------------------------------
type CategoryItem = {
    value: string;
    label: string;
    count?: number;
};

const CategoryFilter = ({
    categories,
    active,
    onChange,
}: {
    categories: CategoryItem[];
    active: string;
    onChange: (value: string) => void;
}) => {
    const scrollRef = useRef<HTMLDivElement>(null);
    const [showLeftShadow, setShowLeftShadow] = useState(false);
    const [showRightShadow, setShowRightShadow] = useState(false);

    const checkScroll = () => {
        if (!scrollRef.current) return;
        const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
        setShowLeftShadow(scrollLeft > 10);
        setShowRightShadow(scrollLeft + clientWidth < scrollWidth - 10);
    };

    useEffect(() => {
        checkScroll();
        window.addEventListener('resize', checkScroll);
        return () => window.removeEventListener('resize', checkScroll);
    }, []);

    return (
        <div className="relative w-full select-none">
            {showLeftShadow && (
                <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-background to-transparent pointer-events-none z-10" />
            )}
            <div
                ref={scrollRef}
                onScroll={checkScroll}
                className="flex overflow-x-auto scrollbar-hide gap-2 py-1 -my-1"
            >
                {categories.map((cat) => {
                    const isActive = active === cat.value;
                    return (
                        <button
                            key={cat.value}
                            onClick={() => onChange(cat.value)}
                            className={cn(
                                'group relative shrink-0 text-xs font-semibold tracking-wide cursor-pointer transition-all duration-200 px-4 py-2 rounded-full border',
                                isActive
                                    ? 'bg-foreground text-background border-foreground shadow-xs'
                                    : 'bg-secondary/40 text-muted-foreground border-border/60 hover:text-foreground hover:bg-secondary'
                            )}
                        >
                            <span className="flex items-center gap-1.5">
                                {cat.label}
                                {cat.count !== undefined && (
                                    <span className={cn(
                                        "text-[10px] font-medium",
                                        isActive ? "text-background/80" : "text-muted-foreground/60"
                                    )}>
                                        ({cat.count})
                                    </span>
                                )}
                            </span>
                        </button>
                    );
                })}
            </div>
            {showRightShadow && (
                <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-background to-transparent pointer-events-none z-10" />
            )}
        </div>
    );
};

// -----------------------------------------------------------------------------
// Sort options & categories data
// -----------------------------------------------------------------------------
const sortOptions = [
    { value: 'featured', label: 'Featured' },
    { value: 'price-asc', label: 'Price: Low to High' },
    { value: 'price-desc', label: 'Price: High to Low' },
    { value: 'name', label: 'Alphabetical' },
];

const allCats: { value: Category | 'all'; label: string }[] = [
    { value: 'all', label: 'All Products' },
    { value: 'new', label: categoryMeta.new.label },
    { value: 'men', label: categoryMeta.men.label },
    { value: 'women', label: categoryMeta.women.label },
    { value: 'essentials', label: categoryMeta.essentials.label },
];

// -----------------------------------------------------------------------------
// Clothing Component — Senior Senior Luxury Design
// -----------------------------------------------------------------------------
const ClothingPage = () => {
    const params = useParams();
    const router = useRouter();

    const [sort, setSort] = useState('featured');

    const slug = params.slug as string[] || [];
    const [category, subcategory, collectionType, collectionSlug] = slug;

    const activeCategory = category || 'all';
    const activeSubcategory = subcategory || null;
    const activeCollection = collectionSlug || null;
    const isCollectionPage = category === 'collections';

    const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
    const [filters, setFilters] = useState<FilterState>(() => defaultFilters(500));

    const isPriceCustomized = filters.price && (filters.price[0] > 0 || filters.price[1] < 500);

    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        setMounted(true);
    }, []);

    const products = useProducts({
        category: activeCategory !== 'all' && !isCollectionPage ? activeCategory : undefined,
        sort: filters.sort !== 'recommend' ? filters.sort : sort,
        collection: activeCollection || undefined,
        minPrice: isPriceCustomized ? filters.price[0] : undefined,
        maxPrice: isPriceCustomized ? filters.price[1] : undefined,
        sizes: filters.sizes.length > 0 ? filters.sizes : undefined,
        colors: filters.colors.length > 0 ? filters.colors : undefined,
    });
    const [quickView, setQuickView] = useState<Product | null>(null);

    const filtered = useMemo(() => {
        let list = products.slice();

        if (activeCategory !== 'all' && !isCollectionPage) {
            if (activeCategory === 'sale') {
                list = list.filter((p) => p.badge?.toLowerCase() === 'sale');
            } else if (activeCategory === 'new') {
                list = list.filter((p) => p.badge?.toLowerCase() === 'new');
            } else if (activeCategory === 'bestsellers') {
                list = list.filter((p) => p.badge?.toLowerCase() === 'bestseller' || p.badge?.toLowerCase() === 'hot');
            } else if (activeCategory === 'limited') {
                list = list.filter((p) => p.badge?.toLowerCase() === 'limited');
            } else if (activeCategory === 'tops' || activeCategory === 'shirts') {
                if (activeSubcategory) {
                    list = list.filter((p) =>
                        p.categories.includes(activeCategory as Category) &&
                        p.name.toLowerCase().includes(activeSubcategory)
                    );
                } else {
                    list = list.filter((p) => p.categories.includes(activeCategory as Category));
                }
            } else {
                list = list.filter((p) => p.categories.includes(activeCategory as Category));
            }
        }

        if (activeCollection && (isCollectionPage || activeCategory)) {
            const target = collections.find((c) => c.slug === activeCollection);
            if (target) {
                list = list.filter((p) => p.collection === target.name);
            }
        }

        if (isPriceCustomized) {
            list = list.filter((p) => p.price >= filters.price[0] && p.price <= filters.price[1]);
        }

        if (filters.sizes && filters.sizes.length > 0) {
            list = list.filter((p) =>
                p.sizes.some((s) => filters.sizes.includes(s))
            );
        }

        if (filters.colors && filters.colors.length > 0) {
            const lowerColors = filters.colors.map((c) => c.toLowerCase());
            list = list.filter((p) =>
                p.colors.some((c) => lowerColors.includes(c.name.toLowerCase()))
            );
        }

        if (filters.categories && filters.categories.length > 0) {
            list = list.filter((p) =>
                p.categories.some((c) => filters.categories.includes(c))
            );
        }

        if (filters.badges && filters.badges.length > 0) {
            list = list.filter((p) => p.badge && filters.badges.includes(p.badge));
        }

        const effectiveSort = filters.sort !== 'recommend' ? filters.sort : sort;

        switch (effectiveSort) {
            case 'price-asc':
            case 'price-low':
                list.sort((a, b) => a.price - b.price);
                break;
            case 'price-desc':
            case 'price-high':
                list.sort((a, b) => b.price - a.price);
                break;
            case 'new':
                list.sort((a, b) => (b.badge === 'New' ? 1 : 0) - (a.badge === 'New' ? 1 : 0));
                break;
            case 'popular':
            case 'rating':
                list.sort((a, b) => (b.badge === 'Bestseller' ? 1 : 0) - (a.badge === 'Bestseller' ? 1 : 0));
                break;
            case 'discount-high':
                list.sort((a, b) => {
                    const discA = a.compareAt ? (a.compareAt - a.price) / a.compareAt : 0;
                    const discB = b.compareAt ? (b.compareAt - b.price) / b.compareAt : 0;
                    return discB - discA;
                });
                break;
            case 'discount-low':
                list.sort((a, b) => {
                    const discA = a.compareAt ? (a.compareAt - a.price) / a.compareAt : 0;
                    const discB = b.compareAt ? (b.compareAt - b.price) / b.compareAt : 0;
                    return discA - discB;
                });
                break;
            case 'name':
                list.sort((a, b) => a.name.localeCompare(b.name));
                break;
        }
        return list;
    }, [activeCategory, activeSubcategory, activeCollection, isCollectionPage, sort, filters, products]);

    const setCategory = (value: string) => {
        if (value === 'all') {
            router.push('/clothing');
        } else {
            router.push(`/clothing/${value}`);
        }
    };

    const clearFilter = (type: string) => {
        if (type === 'category') {
            router.push('/clothing');
        } else if (type === 'collection') {
            router.push(`/clothing/${activeCategory}`);
        }
    };

    const resetAllFilters = () => {
        router.push('/clothing');
    };

    const getHeading = () => {
        if (activeCategory === 'sale') return 'Sale';
        if (activeCategory === 'new') return 'New Arrivals';
        if (activeCategory === 'bestsellers') return 'Bestsellers';
        if (activeCategory === 'limited') return 'Limited Editions';
        if (isCollectionPage && activeCollection) {
            return collections.find(c => c.slug === activeCollection)?.name || 'Collections';
        }
        if (activeCategory !== 'all' && activeCategory !== 'collections') {
            if (activeSubcategory) {
                return `${activeSubcategory.charAt(0).toUpperCase() + activeSubcategory.slice(1)}`;
            }
            return categoryMeta[activeCategory as Category]?.label || 'All Products';
        }
        return 'All Products';
    };

    const getSubheading = () => {
        if (activeCategory === 'sale') return 'Great deals on your favorite atelier styles.';
        if (activeCategory === 'new') return 'Fresh seasonal styles just dropped in store.';
        if (activeCategory === 'bestsellers') return 'Our most popular, high-demand core pieces.';
        if (activeCategory === 'limited') return 'Exclusive limited edition artisan drops.';
        if (isCollectionPage && activeCollection) {
            return collections.find(c => c.slug === activeCollection)?.tagline || '';
        }
        if (activeCategory !== 'all' && activeCategory !== 'collections') {
            if (activeSubcategory) {
                return `Explore our ${activeSubcategory} collection.`;
            }
            return categoryMeta[activeCategory as Category]?.description || '';
        }
        return 'Every Sahmlot atelier piece, in one place.';
    };

    const heading = getHeading();
    const subheading = getSubheading();

    const getCategoryLabel = () => {
        if (activeCategory === 'sale') return 'Sale';
        if (activeCategory === 'new') return 'New';
        if (activeCategory === 'bestsellers') return 'Bestsellers';
        if (activeCategory === 'limited') return 'Limited';
        if (activeCategory !== 'all' && activeCategory !== 'collections') {
            return categoryMeta[activeCategory as Category]?.label || activeCategory;
        }
        return null;
    };

    const categoryLabel = getCategoryLabel();
    const collectionLabel = activeCollection ? collections.find(c => c.slug === activeCollection)?.name : null;

    const categoriesWithCounts = allCats.map((catItem) => ({
        ...catItem,
        count:
            catItem.value === 'all'
                ? products.length
                : products.filter((p) => p.categories.includes(catItem.value as Category)).length,
    }));

    const facets = useMemo(() => {
        const allSizes = new Set<string>();
        const allColors: { name: string; hex: string }[] = [];
        const allCategories = new Set<string>();
        const allBadges = new Set<string>();
        let priceMin = Infinity;
        let priceMax = -Infinity;

        products.forEach((p) => {
            priceMin = Math.min(priceMin, p.price);
            priceMax = Math.max(priceMax, p.price);
            p.sizes.forEach(s => allSizes.add(s));
            p.colors.forEach(c => {
                if (!allColors.some(ex => ex.name === c.name)) {
                    allColors.push({ name: c.name, hex: c.hex });
                }
            });
            p.categories.forEach(c => allCategories.add(c));
            if (p.badge) allBadges.add(p.badge);
        });

        return {
            priceMin: priceMin === Infinity ? 0 : priceMin,
            priceMax: priceMax === -Infinity ? 500 : priceMax,
            sizes: Array.from(allSizes).sort(),
            colors: allColors,
            categories: Array.from(allCategories).map(c => ({
                value: c,
                label: categoryMeta[c as Category]?.label || c
            })),
            badges: Array.from(allBadges),
        };
    }, [products]);

    return (
        <div className="select-none min-h-screen bg-background pb-20">
            {/* Sleek Category Header */}
            <section className="border-b border-border/40 bg-background py-6 lg:py-8">
                <div className="container-page space-y-2">
                    {/* Clean Minimal Breadcrumb without icon */}
                    <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[11px] font-medium tracking-wider uppercase text-muted-foreground">
                        <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
                        <span>/</span>
                        <Link href="/clothing" className="hover:text-foreground transition-colors">Catalog</Link>
                        {activeCategory !== 'all' && (
                            <>
                                <span>/</span>
                                <span className="text-foreground font-semibold">{heading}</span>
                            </>
                        )}
                    </nav>

                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-1">
                        <div>
                            <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-extrabold text-foreground tracking-tight">
                                {heading}
                            </h1>
                            {subheading && (
                                <p className="text-xs sm:text-sm text-muted-foreground mt-1 max-w-xl leading-relaxed">
                                    {subheading}
                                </p>
                            )}
                        </div>

                        {(categoryLabel || collectionLabel) && (
                            <div className="flex flex-wrap items-center gap-2 text-xs pt-1 sm:pt-0">
                                {categoryLabel && (
                                    <button
                                        onClick={() => clearFilter('category')}
                                        className="inline-flex items-center gap-1.5 border border-border/80 bg-secondary/40 px-3 py-1 rounded-full text-xs font-medium hover:border-foreground transition-colors cursor-pointer"
                                    >
                                        Category: <span className="font-semibold text-foreground">{categoryLabel}</span> <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                                    </button>
                                )}
                                {collectionLabel && (
                                    <button
                                        onClick={() => clearFilter('collection')}
                                        className="inline-flex items-center gap-1.5 border border-border/80 bg-secondary/40 px-3 py-1 rounded-full text-xs font-medium hover:border-foreground transition-colors cursor-pointer"
                                    >
                                        Collection: <span className="font-semibold text-foreground">{collectionLabel}</span> <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {/* Catalog Filter Pills & Toolbar */}
            <section className="container-page py-8 space-y-6">
                <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 border-b border-border/60 pb-5">
                    {/* Smooth Pill Categories */}
                    <div className="w-full md:flex-1">
                        <CategoryFilter
                            categories={categoriesWithCounts}
                            active={activeCategory}
                            onChange={setCategory}
                        />
                    </div>

                    {/* Filter & Sort Controls */}
                    <div className="flex items-center gap-3 text-xs ml-auto shrink-0">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setFilterDrawerOpen(true)}
                            className="flex cursor-pointer items-center gap-2 rounded-full h-9 border-border/80 font-medium px-4 hover:bg-secondary shadow-2xs"
                        >
                            <SlidersHorizontal className="h-3.5 w-3.5" />
                            Filter
                        </Button>

                        <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">
                            {filtered.length} products
                        </span>

                        <CustomSelect
                            options={sortOptions}
                            value={sort}
                            onChange={(val) => setSort(val)}
                            size="sm"
                        />
                    </div>
                </div>

                {/* Product Cards Grid */}
                {!mounted ? (
                    <div className="grid gap-x-4 gap-y-8 grid-cols-2 lg:grid-cols-4">
                        {Array.from({ length: 8 }).map((_, i) => (
                            <div
                                key={i}
                                className="rounded-xl border border-border/60 bg-card p-3.5 space-y-3 animate-pulse"
                            >
                                <div className="aspect-[4/5] w-full rounded-lg bg-secondary/60" />
                                <div className="h-4 w-3/4 bg-secondary/80 rounded" />
                                <div className="h-3 w-1/2 bg-secondary/60 rounded" />
                                <div className="h-4 w-1/3 bg-secondary/80 rounded" />
                            </div>
                        ))}
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="py-20 text-center border border-border/60 bg-card rounded-2xl space-y-4 p-8">
                        <h2 className="font-serif text-2xl font-bold tracking-tight text-foreground">No Products Found</h2>
                        <p className="text-xs text-muted-foreground max-w-sm mx-auto leading-relaxed">
                            No items match your active filters. Try clearing your selected options or searching again.
                        </p>
                        <Button onClick={resetAllFilters} className="rounded-full h-10 px-6 text-xs font-semibold">
                            Reset All Filters
                        </Button>
                    </div>
                ) : (
                    <div className="grid gap-x-4 gap-y-8 grid-cols-2 lg:grid-cols-4">
                        {filtered.map((p) => (
                            <ProductCard key={p.id} product={p} onQuickView={setQuickView} />
                        ))}
                    </div>
                )}
            </section>

            <FilterDrawer
                open={filterDrawerOpen}
                onClose={() => setFilterDrawerOpen(false)}
                value={filters}
                onApply={(newFilters) => {
                    setFilters(newFilters);
                    setFilterDrawerOpen(false);
                }}
                facets={facets}
                resultCount={filtered.length}
            />

            <QuickViewModal product={quickView} onClose={() => setQuickView(null)} />
        </div>
    );
};

export default ClothingPage;
