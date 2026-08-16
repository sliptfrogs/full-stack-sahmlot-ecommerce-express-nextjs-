"use client";

import { useState, useRef, useEffect } from "react";
import {
  Search,
  Bell,
  RefreshCw,
  Plus,
  ChevronDown,
  Package,
  Award,
  Layers,
  FolderPlus,
  Menu,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { AdminTab, AdminTheme } from "./AdminSidebar";

interface AdminHeaderProps {
  activeTabTitle: string;
  activeTabSubtitle: string;
  theme: AdminTheme;
  setTheme: (theme: AdminTheme) => void;
  onRefresh: () => void;
  onOpenCreateProduct: () => void;
  onNavigateTab?: (tab: AdminTab) => void;
  isRefreshing?: boolean;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

export const AdminHeader = ({
  activeTabTitle,
  activeTabSubtitle,
  onRefresh,
  onOpenCreateProduct,
  onNavigateTab,
  isRefreshing = false,
  searchQuery,
  setSearchQuery,
}: AdminHeaderProps) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showQuickCreate, setShowQuickCreate] = useState(false);

  const quickCreateRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);

  // Click outside to close dropdowns
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (quickCreateRef.current && !quickCreateRef.current.contains(e.target as Node)) {
        setShowQuickCreate(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const sampleNotifications = [
    { id: 1, title: "New Order Received", desc: "Order #1042 placed for $149.99", time: "5m ago", unread: true },
    { id: 2, title: "Inventory Low Warning", desc: "Oxford Shirt is below 5 units", time: "1h ago", unread: true },
    { id: 3, title: "System Sync Complete", desc: "Database synced with Express API", time: "3h ago", unread: false },
  ];

  const unreadCount = sampleNotifications.filter((n) => n.unread).length;

  return (
    <header className="sticky top-0 z-30 h-14 border-b border-border/80 bg-card text-card-foreground px-4 sm:px-6 flex items-center justify-between gap-4 select-none shadow-2xs font-sans antialiased">
      {/* Left Title & Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <div>
          <h1 className="text-sm sm:text-base font-serif font-extrabold uppercase tracking-tight text-foreground flex items-center gap-2 truncate">
            {activeTabTitle}
          </h1>
          <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider truncate hidden sm:block">
            {activeTabSubtitle}
          </p>
        </div>
      </div>

      {/* Center Search Input (Square Design) */}
      <div className="flex items-center gap-3 flex-1 max-w-sm mx-4">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="SEARCH PRODUCTS, ORDERS..."
            className="w-full bg-background border border-border/80 rounded-none pl-8 pr-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground font-mono uppercase focus:outline-none focus:border-foreground transition"
          />
        </div>
      </div>

      {/* Right Controls (Square Design) */}
      <div className="flex items-center gap-2">
        {/* Sync API Refresh */}
        <Button
          variant="outline"
          size="sm"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="h-8 px-3 rounded-none text-xs font-mono font-bold uppercase tracking-widest border-border/80 bg-background text-foreground hover:bg-secondary cursor-pointer shadow-2xs"
        >
          <RefreshCw className={cn("h-3.5 w-3.5 mr-1.5 text-muted-foreground", isRefreshing && "animate-spin")} />
          <span>Sync</span>
        </Button>

        {/* Quick Create Multi-Option Dropdown */}
        <div className="relative" ref={quickCreateRef}>
          <Button
            onClick={() => {
              setShowQuickCreate((s) => !s);
              setShowNotifications(false);
            }}
            size="sm"
            className="h-8 px-3 rounded-none text-xs font-mono font-bold uppercase tracking-widest bg-foreground text-background hover:opacity-90 cursor-pointer shadow-2xs flex items-center gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Create</span>
            <ChevronDown className={cn("h-3.5 w-3.5 transition-transform duration-200 opacity-80", showQuickCreate && "rotate-180")} />
          </Button>

          {/* Square Quick Create Options Menu */}
          {showQuickCreate && (
            <div className="absolute right-0 mt-2 w-72 rounded-none border border-border/80 bg-popover text-popover-foreground shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95 font-sans">
              <div className="px-2.5 py-1.5 border-b border-border/80 font-mono text-[10px] uppercase font-bold text-muted-foreground tracking-wider flex items-center justify-between">
                <span className="text-foreground">Quick Action Menu</span>
                <Sparkles className="h-3 w-3 text-amber-500" />
              </div>

              <div className="mt-1 space-y-1">
                {/* 1. Create Product */}
                <button
                  type="button"
                  onClick={() => {
                    setShowQuickCreate(false);
                    onOpenCreateProduct();
                    if (onNavigateTab) onNavigateTab("products");
                  }}
                  className="w-full text-left p-2.5 rounded-none flex items-start gap-3 hover:bg-secondary/80 transition-colors group cursor-pointer border border-transparent hover:border-border/60"
                >
                  <div className="p-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 shrink-0">
                    <Package className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold font-mono text-foreground uppercase tracking-tight group-hover:text-emerald-500 transition-colors">
                      Create Product
                    </div>
                    <p className="text-[10px] text-muted-foreground font-mono leading-tight mt-0.5">
                      Post a new apparel product item
                    </p>
                  </div>
                </button>

                {/* 2. Create Collab Brand */}
                <button
                  type="button"
                  onClick={() => {
                    setShowQuickCreate(false);
                    if (onNavigateTab) onNavigateTab("brands");
                  }}
                  className="w-full text-left p-2.5 rounded-none flex items-start gap-3 hover:bg-secondary/80 transition-colors group cursor-pointer border border-transparent hover:border-border/60"
                >
                  <div className="p-1.5 bg-amber-500/10 border border-amber-500/20 text-amber-500 shrink-0">
                    <Award className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold font-mono text-foreground uppercase tracking-tight group-hover:text-amber-500 transition-colors">
                      Create Collab Brand
                    </div>
                    <p className="text-[10px] text-muted-foreground font-mono leading-tight mt-0.5">
                      Add partner brand or logo marquee
                    </p>
                  </div>
                </button>

                {/* 3. Create Category */}
                <button
                  type="button"
                  onClick={() => {
                    setShowQuickCreate(false);
                    if (onNavigateTab) onNavigateTab("categories");
                  }}
                  className="w-full text-left p-2.5 rounded-none flex items-start gap-3 hover:bg-secondary/80 transition-colors group cursor-pointer border border-transparent hover:border-border/60"
                >
                  <div className="p-1.5 bg-blue-500/10 border border-blue-500/20 text-blue-500 shrink-0">
                    <Layers className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold font-mono text-foreground uppercase tracking-tight group-hover:text-blue-500 transition-colors">
                      Create Category
                    </div>
                    <p className="text-[10px] text-muted-foreground font-mono leading-tight mt-0.5">
                      Manage product taxonomy categories
                    </p>
                  </div>
                </button>

                {/* 4. Create Collection */}
                <button
                  type="button"
                  onClick={() => {
                    setShowQuickCreate(false);
                    if (onNavigateTab) onNavigateTab("collections");
                  }}
                  className="w-full text-left p-2.5 rounded-none flex items-start gap-3 hover:bg-secondary/80 transition-colors group cursor-pointer border border-transparent hover:border-border/60"
                >
                  <div className="p-1.5 bg-purple-500/10 border border-purple-500/20 text-purple-500 shrink-0">
                    <FolderPlus className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold font-mono text-foreground uppercase tracking-tight group-hover:text-purple-500 transition-colors">
                      Create Collection
                    </div>
                    <p className="text-[10px] text-muted-foreground font-mono leading-tight mt-0.5">
                      Create seasonal capsule or lookbook
                    </p>
                  </div>
                </button>

                {/* 5. Create Menu Item */}
                <button
                  type="button"
                  onClick={() => {
                    setShowQuickCreate(false);
                    if (onNavigateTab) onNavigateTab("menus");
                  }}
                  className="w-full text-left p-2.5 rounded-none flex items-start gap-3 hover:bg-secondary/80 transition-colors group cursor-pointer border border-transparent hover:border-border/60"
                >
                  <div className="p-1.5 bg-rose-500/10 border border-rose-500/20 text-rose-500 shrink-0">
                    <Menu className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold font-mono text-foreground uppercase tracking-tight group-hover:text-rose-500 transition-colors">
                      Create Menu Item
                    </div>
                    <p className="text-[10px] text-muted-foreground font-mono leading-tight mt-0.5">
                      Configure navigation bar links
                    </p>
                  </div>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Notifications Drawer Toggle */}
        <div className="relative" ref={notificationsRef}>
          <Button
            variant="outline"
            size="icon"
            onClick={() => {
              setShowNotifications((s) => !s);
              setShowQuickCreate(false);
            }}
            className="relative h-8 w-8 rounded-none border-border/80 bg-background text-foreground hover:bg-secondary cursor-pointer"
          >
            <Bell className="h-3.5 w-3.5 text-muted-foreground" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 h-2 w-2 rounded-none bg-rose-500" />
            )}
          </Button>

          {/* Square Notifications Dropdown Panel */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 rounded-none border border-border/80 bg-popover text-popover-foreground shadow-2xl p-3 space-y-2 z-50 animate-in fade-in zoom-in-95 font-sans">
              <div className="flex items-center justify-between pb-2 border-b border-border/80 font-mono text-[10px] uppercase font-bold text-muted-foreground">
                <span className="text-foreground">Notifications</span>
                <span>{unreadCount} UNREAD</span>
              </div>
              <div className="space-y-1.5 max-h-60 overflow-y-auto text-xs font-mono">
                {sampleNotifications.map((n) => (
                  <div
                    key={n.id}
                    className={cn(
                      "p-2.5 rounded-none border transition-colors",
                      n.unread
                        ? "bg-secondary/50 border-border/80"
                        : "border-transparent opacity-60"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-foreground text-[11px] uppercase">
                        {n.title}
                      </span>
                      <span className="text-[9px] text-muted-foreground">{n.time}</span>
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-0.5 leading-snug">
                      {n.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
