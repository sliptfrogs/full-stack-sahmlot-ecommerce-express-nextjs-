"use client";

import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Store,
  Shield,
  Award,
  Menu as MenuIcon,
  FolderTree,
  Layers,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export type AdminTab = "overview" | "products" | "orders" | "brands" | "menus" | "categories" | "collections";
export type AdminTheme = "classic" | "dark";

interface AdminSidebarProps {
  activeTab: AdminTab;
  setActiveTab: (tab: AdminTab) => void;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  theme?: AdminTheme;
  setTheme?: (theme: AdminTheme) => void;
  pendingOrdersCount?: number;
  totalProductsCount?: number;
  userName?: string;
  userEmail?: string;
  onSignOut: () => void;
}

interface NavItem {
  id: AdminTab;
  label: string;
  icon: any;
  badge?: number;
}

export const AdminSidebar = ({
  activeTab,
  setActiveTab,
  collapsed,
  setCollapsed,
  pendingOrdersCount = 0,
  totalProductsCount = 0,
  userName = "Admin User",
  userEmail = "admin@sahmlot.com",
  onSignOut,
}: AdminSidebarProps) => {
  const navSections: { title: string; items: NavItem[] }[] = [
    {
      title: "Core",
      items: [
        {
          id: "overview",
          label: "Overview",
          icon: LayoutDashboard,
        },
      ],
    },
    {
      title: "Store & Catalog",
      items: [
        {
          id: "products",
          label: "Products",
          icon: Package,
          badge: totalProductsCount > 0 ? totalProductsCount : undefined,
        },
        {
          id: "orders",
          label: "Orders",
          icon: ShoppingBag,
          badge: pendingOrdersCount > 0 ? pendingOrdersCount : undefined,
        },
        {
          id: "brands",
          label: "Collab Brands",
          icon: Award,
        },
      ],
    },
    {
      title: "Navigation & Taxonomy",
      items: [
        {
          id: "menus",
          label: "Navigation Menus",
          icon: MenuIcon,
        },
        {
          id: "categories",
          label: "Categories",
          icon: FolderTree,
        },
        {
          id: "collections",
          label: "Collections",
          icon: Layers,
        },
      ],
    },
  ];

  return (
    <aside
      className={cn(
        "sticky top-0 h-screen flex flex-col justify-between transition-all duration-200 z-40 select-none border-r rounded-none bg-slate-900 text-slate-300 border-slate-800",
        collapsed ? "w-16" : "w-60"
      )}
    >
      {/* Top Header Section */}
      <div>
        {/* Brand Header */}
        <div
          className={cn(
            "h-14 px-4 flex items-center justify-between border-b border-slate-800/80",
            collapsed && "justify-center"
          )}
        >
          <Link
            href="/"
            className={cn(
              "flex items-center gap-2.5 transition-opacity",
              collapsed && "justify-center w-full"
            )}
          >
            <div className="h-7 w-7 rounded-none bg-slate-800 border border-slate-700/60 flex items-center justify-center text-slate-200 shrink-0">
              <Shield className="h-4 w-4" />
            </div>
            {!collapsed && (
              <div className="overflow-hidden">
                <span className="font-semibold text-xs text-slate-100 tracking-tight block uppercase font-mono">
                  Sahmlot Admin
                </span>
              </div>
            )}
          </Link>

          {!collapsed && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setCollapsed(true)}
              className="h-7 w-7 rounded-none text-slate-400 hover:text-slate-200 hover:bg-slate-800 cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>

        {/* Collapsed Toggle Button */}
        {collapsed && (
          <div className="py-2 flex justify-center border-b border-slate-800/60">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setCollapsed(false)}
              className="h-7 w-7 rounded-none text-slate-400 hover:text-slate-200 hover:bg-slate-800 cursor-pointer"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        )}

        {/* Navigation Section */}
        <div className="px-2.5 py-4 space-y-4 overflow-y-auto max-h-[calc(100vh-10rem)]">
          {navSections.map((section, idx) => (
            <div key={idx} className="space-y-0.5">
              {!collapsed && (
                <p className="px-2.5 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 mb-1">
                  {section.title}
                </p>
              )}
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    title={collapsed ? item.label : undefined}
                    className={cn(
                      "w-full flex items-center gap-2.5 px-2.5 py-2 rounded-none text-xs font-medium transition-colors cursor-pointer relative",
                      isActive
                        ? "bg-slate-800 text-slate-100 font-semibold border-l-2 border-slate-100"
                        : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-4 w-4 shrink-0",
                        isActive ? "text-slate-100" : "text-slate-400"
                      )}
                    />

                    {!collapsed && (
                      <span className="truncate flex-1 text-left uppercase font-mono text-[11px]">{item.label}</span>
                    )}

                    {!collapsed && item.badge !== undefined && (
                      <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold rounded-none bg-slate-800 text-slate-400 border border-slate-700/50">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Footer Section */}
      <div className="p-2.5 border-t border-slate-800/80 space-y-1.5">
        {/* Storefront Link */}
        <Link
          href="/"
          target="_blank"
          className={cn(
            "flex items-center gap-2.5 px-2.5 py-1.5 rounded-none text-xs font-mono uppercase tracking-wider text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 transition-colors",
            collapsed && "justify-center px-0"
          )}
          title={collapsed ? "Live Storefront" : undefined}
        >
          <Store className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          {!collapsed && <span className="truncate flex-1 text-[11px]">View Store</span>}
        </Link>

        {/* User Card (Square Design) */}
        <div
          className={cn(
            "flex items-center gap-2.5 p-2 rounded-none bg-slate-800/40 border border-slate-800/60 mt-1",
            collapsed && "justify-center p-1.5"
          )}
        >
          <div className="h-6 w-6 rounded-none bg-slate-700 flex items-center justify-center text-slate-200 font-mono font-bold text-xs shrink-0">
            {userName.charAt(0).toUpperCase()}
          </div>

          {!collapsed && (
            <div className="overflow-hidden flex-1">
              <p className="text-xs font-medium text-slate-200 truncate leading-tight">{userName}</p>
              <p className="text-[10px] text-slate-400 font-mono truncate">{userEmail}</p>
            </div>
          )}

          {!collapsed && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onSignOut}
              title="Sign Out"
              className="h-6 w-6 rounded-none text-slate-400 hover:text-rose-400 hover:bg-slate-800 cursor-pointer"
            >
              <LogOut className="h-3 w-3" />
            </Button>
          )}
        </div>
      </div>
    </aside>
  );
};
