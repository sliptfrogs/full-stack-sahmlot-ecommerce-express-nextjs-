"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const CartDrawer = () => {
  const {
    isOpen,
    closeCart,
    itemsDetailed,
    updateQuantity,
    removeItem,
    subtotal,
    count,
  } = useCart();

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Lock body scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeCart();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closeCart]);

  const displayCount = mounted ? count : 0;
  const displaySubtotal = mounted ? subtotal : 0;

  const renderCartContent = () => {
    if (!mounted || itemsDetailed.length === 0) {
      return (
        <div className="flex h-full flex-col items-center justify-center text-center p-6 space-y-3">
          <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center text-muted-foreground">
            <ShoppingBag className="h-5 w-5" />
          </div>
          <p className="font-semibold text-sm text-foreground">Your shopping bag is empty</p>
          <p className="text-xs text-muted-foreground max-w-xs">
            Explore our handcrafted collections and discover your daily essentials.
          </p>
          <Button asChild size="sm" className="mt-2 rounded-md font-medium text-xs uppercase tracking-wider px-5 cursor-pointer" onClick={closeCart}>
            <Link href="/shop">Start Browsing</Link>
          </Button>
        </div>
      );
    }

    return (
      <ul className="space-y-4">
        {itemsDetailed.map((item) => (
          <li
            key={`${item.productId}-${item.size}-${item.color}`}
            className="flex gap-3.5 pb-4 border-b border-border/50 last:border-b-0 last:pb-0"
          >
            <Link
              href={`/product/${item.product.slug}`}
              onClick={closeCart}
              className="block w-20 h-24 shrink-0 overflow-hidden rounded-md border border-border/60 bg-secondary/30 cursor-pointer"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.product.image}
                alt={item.product.name}
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </Link>
            <div className="flex flex-1 flex-col text-xs">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-medium text-foreground text-xs truncate">{item.product.name}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Color: {item.color} · Size: {item.size}
                  </p>
                </div>
                <button
                  onClick={() =>
                    removeItem(item.productId, item.size, item.color)
                  }
                  className="cursor-pointer text-muted-foreground hover:text-rose-600 transition-colors p-1 -mr-1"
                  aria-label="Remove item"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="mt-auto flex items-center justify-between pt-2">
                <div className="flex items-center rounded border border-border bg-secondary/30">
                  <button
                    onClick={() =>
                      updateQuantity(
                        item.productId,
                        item.size,
                        item.color,
                        item.quantity - 1
                      )
                    }
                    className="cursor-pointer grid h-7 w-7 place-items-center text-muted-foreground hover:text-foreground transition"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="w-7 text-center text-xs font-mono font-medium">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() =>
                      updateQuantity(
                        item.productId,
                        item.size,
                        item.color,
                        item.quantity + 1
                      )
                    }
                    className="cursor-pointer grid h-7 w-7 place-items-center text-muted-foreground hover:text-foreground transition"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
                <p className="font-semibold text-foreground text-xs">
                  ${(item.product.price * item.quantity).toFixed(2)}
                </p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div
      className={cn(
        "fixed inset-0 transition-opacity duration-300",
        isOpen
          ? "opacity-100 pointer-events-auto"
          : "opacity-0 pointer-events-none"
      )}
      style={{ zIndex: 100 }}
      aria-hidden={!isOpen}
    >
      {/* Dim Overlay */}
      <div
        className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs cursor-pointer"
        style={{ zIndex: 90 }}
        onClick={closeCart}
      />
      <aside
        className={cn(
          "absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-background border-l border-border shadow-xl transition-transform duration-300",
          isOpen ? "translate-x-0" : "translate-x-full"
        )}
        style={{ zIndex: 100 }}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-foreground" />
            <h2 className="font-semibold text-sm tracking-tight text-foreground">Shopping Bag ({displayCount})</h2>
          </div>
          <button
            onClick={closeCart}
            aria-label="Close cart"
            className="cursor-pointer p-1 text-muted-foreground hover:text-foreground transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {renderCartContent()}
        </div>

        {/* Footer */}
        {mounted && itemsDetailed.length > 0 && (
          <div className="border-t border-border p-5 space-y-3 bg-secondary/20">
            <div className="flex justify-between text-xs font-medium">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-semibold text-foreground">
                ${displaySubtotal.toFixed(2)}
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground">
              Shipping & taxes calculated at checkout.
            </p>
            <Button
              asChild
              className="w-full cursor-pointer rounded-md h-10 font-medium text-xs uppercase tracking-wider bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 shadow-none"
              onClick={closeCart}
            >
              <Link href="/checkout">
                Proceed to Checkout — ${displaySubtotal.toFixed(2)}
              </Link>
            </Button>
            <button
              onClick={closeCart}
              className="cursor-pointer w-full text-center text-[11px] uppercase tracking-wider text-muted-foreground hover:text-foreground transition"
            >
              Continue Browsing
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};

export default CartDrawer;
