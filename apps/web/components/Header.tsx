"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence, Variants } from "framer-motion";
import {
  ArrowUpRight,
  ChevronDown,
  Heart,
  Menu,
  Package,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useOrders } from "@/hooks/useOrders";
import { useAuthStore } from "@/store/authStore";
import { megaMenus as fallbackMenus } from "@/data/menu";
import { useNavMenus } from "@/hooks/useNavMenus";
import { useCategoryTree, useProductFacets } from "@/hooks/useCategories";
import { cn } from "@/lib/utils";

type ShopDepartment = "men" | "women";

const SHOP_DEPARTMENT_KEY = "sahmlot-shop-department";

const departmentFromPath = (path: string): ShopDepartment | null => {
  const department = path.split("/").filter(Boolean)[1];
  return department === "men" || department === "women" ? department : null;
};

const titleCase = (value: string) =>
  value
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

const Logo = ({ onClick }: { onClick?: () => void }) => (
  <Link
    href="/"
    onClick={onClick}
    className="font-serif text-xl font-semibold tracking-tight inline-flex items-center"
    aria-label="Sahmlot home"
  >
    Sahml
    <span className="mx-[1px] inline-block h-1.5 w-1.5 rounded-full bg-accent" />
    t
  </Link>
);

const menuVariants: Variants = {
  hidden: { opacity: 0, y: -10, transition: { duration: 0.2 } },
  visible: { opacity: 1, y: 0, transition: { duration: 0.25, ease: "easeOut" } },
  exit: { opacity: 0, y: -10, transition: { duration: 0.2 } },
};

const mobileDrawerVariants: Variants = {
  hidden: { x: "-100%" },
  visible: { x: 0, transition: { type: "spring", damping: 25, stiffness: 200 } },
  exit: { x: "-100%", transition: { duration: 0.2 } },
};

const overlayVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.2 } },
};

const searchVariants: Variants = {
  hidden: { opacity: 0, scaleY: 0.8, originY: 0 },
  visible: { opacity: 1, scaleY: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, scaleY: 0.8, transition: { duration: 0.15 } },
};

const HeaderAvatar = ({
  user,
  isAuthenticated,
  mounted,
}: {
  user: any;
  isAuthenticated: boolean;
  mounted: boolean;
}) => {
  const [imgError, setImgError] = useState(false);

  if (!mounted || !isAuthenticated) {
    return <User className="h-4 w-4" />;
  }

  const avatarUrl = user?.profile?.avatar_url;
  const name = user?.profile?.first_name || user?.email || "";
  const initial = name ? name[0].toUpperCase() : null;

  if (avatarUrl && !imgError) {
    return (
      <div className="relative h-6 w-6 overflow-hidden rounded-full border border-border bg-secondary">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={avatarUrl}
          alt={name}
          onError={() => setImgError(true)}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  if (initial) {
    return (
      <span className="grid h-6 w-6 place-items-center rounded-full bg-foreground text-[10px] font-semibold uppercase text-background">
        {initial}
      </span>
    );
  }

  return <User className="h-4 w-4" />;
};

const Header = () => {
  const { count, openCart } = useCart();
  const { count: wishCount } = useWishlist();
  const { data: rawOrders } = useOrders();
  const ordersCount = Array.isArray(rawOrders) ? rawOrders.length : 0;
  const { isAuthenticated, user } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();
  const { data: navMenus } = useNavMenus();
  const categoryTree = useCategoryTree();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [shopDepartment, setShopDepartment] =
    useState<ShopDepartment>("men");
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const facets = useProductFacets(shopDepartment);

  const selectDepartment = (department: ShopDepartment) => {
    setShopDepartment(department);
    localStorage.setItem(SHOP_DEPARTMENT_KEY, department);
  };

  const megaMenus = useMemo(() => {
    const menus = navMenus || fallbackMenus;
    const selectedRoot = categoryTree.data?.find(
      (category) => category.slug === shopDepartment
    );
    const childLinks = (selectedRoot?.children ?? []).map((category) => ({
      label: category.name,
      slug: category.slug,
    }));
    const departmentLabel = titleCase(shopDepartment);

    return menus.map((menu) => {
      const id = menu.id.toLowerCase();
      const categoryMenu = (badge?: "New" | "Sale") => {
        const destination = `/clothing/${shopDepartment}${badge ? `?badge=${badge}` : ""}`;
        return {
          ...menu,
          to: destination,
          feature: menu.feature
            ? { ...menu.feature, to: destination }
            : undefined,
          columns: [
            {
              heading: `${departmentLabel}${badge ? ` ${badge}` : " Clothing"}`,
              links: [
                {
                  label: `All ${badge ? `${departmentLabel} ${badge}` : departmentLabel}`,
                  to: destination,
                },
                ...childLinks.map((category) => ({
                  label: category.label,
                  to: `/clothing/${shopDepartment}/${category.slug}${badge ? `?badge=${badge}` : ""}`,
                })),
              ],
            },
          ],
        };
      };

      if (id === "new") return categoryMenu("New");
      if (id === "clothing") return categoryMenu();
      if (id === "sale") return categoryMenu("Sale");

      if (id === "collections") {
        return {
          ...menu,
          to: `/clothing/${shopDepartment}`,
          feature: menu.feature
            ? { ...menu.feature, to: `/clothing/${shopDepartment}` }
            : undefined,
          columns: [
            {
              heading: `${departmentLabel} Collections`,
              links: [
                {
                  label: `All ${departmentLabel}`,
                  to: `/clothing/${shopDepartment}`,
                },
                ...(facets.data?.collections ?? []).map((collection) => ({
                  label: collection.name,
                  to: `/clothing/${shopDepartment}?collection=${collection.id}`,
                })),
              ],
            },
          ],
        };
      }

      if (id === "men" || id === "women") {
        const department = id as ShopDepartment;
        const root = categoryTree.data?.find(
          (category) => category.slug === department
        );
        return {
          ...menu,
          to: `/clothing/${department}`,
          columns: [
            {
              heading: `Shop ${titleCase(department)}`,
              links: [
                {
                  label: `All ${titleCase(department)}`,
                  to: `/clothing/${department}`,
                },
                ...(root?.children ?? []).map((category) => ({
                  label: category.name,
                  to: `/clothing/${department}/${category.slug}`,
                })),
              ],
            },
          ],
        };
      }

      return menu;
    });
  }, [categoryTree.data, facets.data?.collections, navMenus, shopDepartment]);

  useEffect(() => {
    setMounted(true);
    const savedDepartment = localStorage.getItem(SHOP_DEPARTMENT_KEY);
    if (savedDepartment === "men" || savedDepartment === "women") {
      setShopDepartment(savedDepartment);
    }
  }, []);

  // Determine active route based on pathname
  const routeActiveId = (() => {
    const segments = pathname.split('/').filter(Boolean);
    if (segments[0] !== 'clothing') return null;

    const category = segments[1];
    if (category === 'new') return 'new';
    if (category === 'men') return 'men';
    if (category === 'women') return 'women';
    if (category === 'sale') return 'sale';
    if (category === 'collections') return 'collections';
    if (category === 'bestsellers' || category === 'limited') return 'clothing';
    return 'clothing';
  })();

  useEffect(() => {
    setActiveMenu(null);
    setMobileOpen(false);
    setSearchOpen(false);

    const routeDepartment = departmentFromPath(pathname);
    if (routeDepartment) {
      setShopDepartment(routeDepartment);
      localStorage.setItem(SHOP_DEPARTMENT_KEY, routeDepartment);
    }
  }, [pathname]);

  useEffect(() => {
    const lock = mobileOpen;
    document.body.style.overflow = lock ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveMenu(null);
        setMobileOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus();
  }, [searchOpen]);

  const enterMenu = (id: string) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setActiveMenu(id);
  };
  const leaveMenu = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setActiveMenu(null), 140);
  };

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    router.push(`/clothing/search/${encodeURIComponent(query.trim())}`);
    setSearchOpen(false);
    setQuery("");
  };

  return (
    <>
      <header
        className={cn(
          "sticky top-0 w-full border-b border-border/40 bg-background/70 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60 transition-all",
          "z-50 shadow-soft"
        )}
      >
        <div className="container-page flex h-14 items-center justify-between gap-4 lg:h-16">
          <button
            type="button"
            aria-label="Open menu"
            className="lg:hidden p-2 -ml-2 text-foreground/70 hover:text-foreground transition-colors"
            onClick={() => setMobileOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex-1 flex justify-center lg:flex-none lg:justify-start">
            <Logo />
          </div>

          {/* Desktop navigation */}
          <nav className="hidden lg:flex items-center" aria-label="Primary" onMouseLeave={leaveMenu}>
            {megaMenus.map((m) => {
              const isHover = activeMenu === m.id;
              const isRouteActive = routeActiveId === m.id;
              const isActive = isHover || isRouteActive;
              return (
                <div
                  key={m.id}
                  className="relative"
                  onMouseEnter={() => enterMenu(m.id)}
                  onFocus={() => enterMenu(m.id)}
                >
                  <Link
                    href={m.to}
                    onClick={() => {
                      setActiveMenu(null);
                      if (m.id === "men" || m.id === "women") {
                        selectDepartment(m.id);
                      }
                    }}
                    aria-current={isRouteActive ? "page" : undefined}
                    className={cn(
                      "group relative inline-flex items-center gap-1.5 px-4 py-2 text-[12px] font-medium uppercase tracking-[0.2em] transition-colors duration-200",
                      m.accent
                        ? "text-accent"
                        : isActive
                          ? "text-foreground"
                          : "text-foreground/65 hover:text-foreground"
                    )}
                  >
                    <span className="relative">
                      {m.label}
                      <span
                        aria-hidden="true"
                        className={cn(
                          "pointer-events-none absolute -bottom-1 left-0 h-px w-full origin-center bg-current transition-transform duration-300 ease-out",
                          isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                        )}
                      />
                    </span>
                    {m.columns?.length > 0 && (
                      <ChevronDown
                        className={cn(
                          "h-3 w-3 transition-all duration-300 ease-out",
                          isHover ? "rotate-180 opacity-90" : "opacity-50"
                        )}
                        aria-hidden="true"
                      />
                    )}
                  </Link>
                </div>
              );
            })}
          </nav>

          {/* Right icons */}
          <div className="flex items-center gap-0.5">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Search"
              className="h-9 w-9 text-foreground/70 hover:text-foreground"
              onClick={() => setSearchOpen((s) => !s)}
            >
              <Search className="h-4 w-4" />
            </Button>
            <Button
              asChild
              variant="ghost"
              size="icon"
              aria-label="Account"
              className="hidden sm:inline-flex h-9 w-9 text-foreground/70 hover:text-foreground"
            >
              <Link href={mounted && isAuthenticated ? "/profile" : "/login"}>
                <HeaderAvatar user={user} isAuthenticated={isAuthenticated} mounted={mounted} />
              </Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              size="icon"
              aria-label="Order History"
              title="My Orders"
              className="hidden sm:inline-flex relative h-9 w-9 text-foreground/70 hover:text-foreground"
            >
              <Link href="/orders">
                <Package className="h-4 w-4 text-primary" />
                {mounted && isAuthenticated && ordersCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 grid h-4 w-4 place-items-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
                    {ordersCount}
                  </span>
                )}
              </Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              size="icon"
              aria-label="Wishlist"
              className="relative h-9 w-9 text-foreground/70 hover:text-foreground"
            >
              <Link href="/wishlist">
                <Heart 
                  className={cn(
                    "h-4 w-4 transition-colors",
                    mounted && wishCount > 0 ? "fill-red-500 text-red-500" : ""
                  )} 
                />
                {mounted && wishCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 grid h-4 w-4 place-items-center rounded-full bg-accent text-[10px] font-semibold text-accent-foreground">
                    {wishCount}
                  </span>
                )}
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Cart"
              onClick={openCart}
              className="relative h-9 w-9 text-foreground/70 hover:text-foreground"
            >
              <ShoppingBag className="h-4 w-4" />
              {mounted && count > 0 && (
                <span className="absolute -top-0.5 -right-0.5 grid h-4 w-4 place-items-center rounded-full bg-foreground text-[10px] font-semibold text-background">
                  {count}
                </span>
              )}
            </Button>
          </div>
        </div>

        {/* Animated Mega‑menu panel with Glass Backdrop */}
        <AnimatePresence>
          {activeMenu && (
            <>
              <motion.div
                key="mega-menu-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 top-[64px] bg-black/40 backdrop-blur-sm z-40 hidden lg:block pointer-events-none"
              />
              <motion.div
                key="mega-menu"
                variants={menuVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="absolute left-0 right-0 top-full hidden lg:block border-b border-border/50 bg-background/95 backdrop-blur-2xl origin-top shadow-2xl z-50"
                onMouseEnter={() => activeMenu && enterMenu(activeMenu)}
                onMouseLeave={leaveMenu}
              >
              {megaMenus.map((m) => {
                if (m.id !== activeMenu || !m.columns) return null;
                return (
                  <div key={m.id} className="container-page py-10">
                    {["new", "clothing", "collections", "sale"].includes(
                      m.id
                    ) && (
                      <div className="mb-8 flex items-center justify-between border-b border-border/60 pb-5">
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-muted-foreground">
                            Shopping for
                          </p>
                          <p className="mt-1 text-sm font-medium">
                            Showing {titleCase(shopDepartment)} categories
                          </p>
                        </div>
                        <div
                          className="inline-flex border border-border/80 bg-secondary/30 p-1"
                          aria-label="Choose shopping department"
                        >
                          {(["men", "women"] as const).map((department) => (
                            <button
                              key={department}
                              type="button"
                              onClick={() => selectDepartment(department)}
                              className={cn(
                                "px-5 py-2 text-[10px] font-bold uppercase tracking-[0.18em] transition-colors",
                                shopDepartment === department
                                  ? "bg-foreground text-background"
                                  : "text-muted-foreground hover:text-foreground"
                              )}
                              aria-pressed={shopDepartment === department}
                            >
                              {department}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                    <div
                      className={cn(
                        "grid gap-12",
                        m.feature ? "lg:grid-cols-[1fr_320px]" : "grid-cols-1"
                      )}
                    >
                      <div
                        className="grid gap-x-10 gap-y-8"
                        style={{
                          gridTemplateColumns: `repeat(${Math.min(
                            m.columns.length,
                            4
                          )}, minmax(0, 1fr))`,
                        }}
                      >
                        {m.columns.map((col, idx) => (
                          <div
                            key={col.heading}
                            className="animate-fade-up"
                            style={{
                              animationDelay: `${idx * 70}ms`,
                              animationFillMode: "backwards",
                            }}
                          >
                            <div className="flex items-center gap-2 mb-5">
                              <span className="h-px w-5 bg-foreground/40" />
                              <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-muted-foreground">
                                {col.heading}
                              </p>
                            </div>
                            <ul className="grid grid-cols-3 gap-x-8 gap-y-1">
                              {col.links.map((l) => (
                                <li key={l.label}>
                                  <Link
                                    href={l.to}
                                    onClick={() => setActiveMenu(null)}
                                    className="group flex items-center gap-2 py-2 text-[13.5px] text-foreground/75 hover:text-foreground transition-colors"
                                  >
                                    <span className="relative">
                                      {l.label}
                                      <span className="absolute left-0 -bottom-0.5 h-px w-full origin-left scale-x-0 bg-foreground transition-transform duration-300 ease-out group-hover:scale-x-100" />
                                    </span>
                                    {l.tag && (
                                      <span
                                        className={cn(
                                          "rounded-full px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-[0.18em]",
                                          l.tag === "new"
                                            ? "bg-foreground text-background"
                                            : "bg-accent/15 text-accent"
                                        )}
                                      >
                                        {l.tag}
                                      </span>
                                    )}
                                    <ArrowUpRight className="h-3 w-3 opacity-0 -translate-x-1 transition-all duration-300 ease-out group-hover:opacity-60 group-hover:translate-x-0" />
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>

                      {m.feature && (
                        <Link
                          href={m.feature.to}
                          onClick={() => setActiveMenu(null)}
                          className="group relative block overflow-hidden rounded-sm bg-secondary aspect-[4/5] animate-fade-up"
                          style={{
                            animationDelay: "200ms",
                            animationFillMode: "backwards",
                          }}
                        >
                          <img
                            src={m.feature.image}
                            alt={m.feature.title}
                            loading="lazy"
                            width={800}
                            height={1024}
                            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-foreground/75 via-foreground/20 to-transparent" />
                          <div className="absolute inset-0 p-6 flex flex-col justify-end text-background">
                            <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-background/15 backdrop-blur-sm px-2.5 py-1 text-[9px] uppercase tracking-[0.28em]">
                              <span className="h-1 w-1 rounded-full bg-background animate-pulse" />
                              Featured
                            </span>
                            <h4 className="mt-3 font-serif text-2xl leading-tight">
                              {m.feature.title}
                            </h4>
                            <p className="mt-1.5 text-xs opacity-90 leading-relaxed">
                              {m.feature.copy}
                            </p>
                            <p className="mt-4 inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.22em] font-medium">
                              {m.feature.cta}
                              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                            </p>
                          </div>
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Animated Search bar */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              variants={searchVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="border-t border-border bg-background origin-top"
            >
              <form
                onSubmit={submitSearch}
                className="container-page flex items-center gap-3 py-3"
              >
                <Search className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                <input
                  ref={searchInputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search shirts, polos, linen…"
                  className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                  aria-label="Search products"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="text-muted-foreground hover:text-foreground"
                  aria-label="Close search"
                >
                  <X className="h-4 w-4" />
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile overlay - same as before */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            variants={overlayVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-overlay bg-foreground/40 backdrop-blur-sm lg:hidden"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Mobile drawer - same as before */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.aside
            variants={mobileDrawerVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed left-0 top-0 z-drawer h-full w-[85%] max-w-[340px] bg-background flex flex-col lg:hidden shadow-card"
            aria-label="Mobile navigation"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <Logo onClick={() => setMobileOpen(false)} />
              <button
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="p-1.5 text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="border-b border-border px-5 py-4">
              <p className="mb-2 text-[9px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                Shopping for
              </p>
              <div
                className="grid grid-cols-2 border border-border/80 bg-secondary/30 p-1"
                aria-label="Choose shopping department"
              >
                {(["men", "women"] as const).map((department) => (
                  <button
                    key={department}
                    type="button"
                    onClick={() => selectDepartment(department)}
                    className={cn(
                      "px-4 py-2 text-[10px] font-bold uppercase tracking-[0.18em] transition-colors",
                      shopDepartment === department
                        ? "bg-foreground text-background"
                        : "text-muted-foreground"
                    )}
                    aria-pressed={shopDepartment === department}
                  >
                    {department}
                  </button>
                ))}
              </div>
            </div>
            <nav className="flex-1 overflow-y-auto px-5 py-2">
              {megaMenus.map((m) => {
                const open = mobileExpanded === m.id;
                const isRouteActive = routeActiveId === m.id;
                if (!m.columns) return null;
                return (
                  <div key={m.id} className="border-b border-border last:border-b-0">
                    <button
                      type="button"
                      onClick={() => setMobileExpanded(open ? null : m.id)}
                      className={cn(
                        "flex items-center justify-between w-full py-4 text-sm font-medium uppercase tracking-[0.2em] transition-colors",
                        m.accent
                          ? "text-accent"
                          : open || isRouteActive
                            ? "text-foreground"
                            : "text-foreground/80 hover:text-foreground"
                      )}
                      aria-expanded={open}
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className={cn(
                            "h-1.5 w-1.5 rounded-full bg-current transition-all duration-300",
                            open || isRouteActive
                              ? "opacity-100 scale-100"
                              : "opacity-0 scale-50"
                          )}
                        />
                        {m.label}
                      </span>
                      <ChevronDown
                        className={cn(
                          "h-4 w-4 text-muted-foreground transition-transform duration-300",
                          open && "rotate-180 text-foreground"
                        )}
                      />
                    </button>
                    {open && (
                      <div className="pb-5 pl-4 space-y-4 animate-accordion-down">
                        {m.columns.map((col) => (
                          <div key={col.heading}>
                            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-muted-foreground mb-2">
                              {col.heading}
                            </p>
                            <ul className="space-y-0.5 border-l border-border/60 pl-3">
                              {col.links.map((l) => (
                                <li key={l.label}>
                                  <Link
                                    href={l.to}
                                    onClick={() => setMobileOpen(false)}
                                    className="flex items-center gap-2 py-2 text-sm text-foreground/75 hover:text-foreground hover:translate-x-1 transition-all duration-200"
                                  >
                                    {l.label}
                                    {l.tag && (
                                      <span
                                        className={cn(
                                          "rounded-full px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-[0.18em]",
                                          l.tag === "new"
                                            ? "bg-foreground text-background"
                                            : "bg-accent/15 text-accent"
                                        )}
                                      >
                                        {l.tag}
                                      </span>
                                    )}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>
            <div className="px-5 py-4 border-t border-border space-y-2">
              <Link
                href="/wishlist"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 text-sm text-foreground/75 hover:text-foreground"
              >
                <Heart 
                  className={cn(
                    "h-4 w-4 transition-colors",
                    mounted && wishCount > 0 ? "fill-red-500 text-red-500" : ""
                  )} 
                /> 
                Wishlist{" "}
                {mounted && wishCount > 0 && `(${wishCount})`}
              </Link>
              <Link
                href="/orders"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 text-sm text-foreground/75 hover:text-foreground"
              >
                <Package className="h-4 w-4 text-primary" />
                My Orders{" "}
                {mounted && isAuthenticated && ordersCount > 0 && `(${ordersCount})`}
              </Link>
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 text-sm text-foreground/75 hover:text-foreground"
              >
                <User className="h-4 w-4" /> Admin
              </Link>
              <p className="pt-2 text-[10px] text-muted-foreground tracking-wide">
                Made in Cambodia · Natural fibers
              </p>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
};

export default Header;
