"use client";

import Link from "next/link";
import { Send, ShieldCheck, Truck, RefreshCw, Lock } from "lucide-react";

// Clean SVG Social Icons for maximum visual quality
const InstagramIcon = () => (
  <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

const FacebookIcon = () => (
  <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
    <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H7.5v-3H10V9.5C10 7.01 11.49 5.65 13.75 5.65c1.08 0 2.21.19 2.21.19v2.43h-1.25c-1.23 0-1.61.77-1.61 1.56V12h2.74l-.44 3h-2.3v6.8c4.56-.93 8-4.96 8-9.8z" />
  </svg>
);

const TikTokIcon = () => (
  <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 1 1-2.89-2.89c.27 0 .54.04.79.1V9.41a6.34 6.34 0 1 0 5.55 6.26V9.45a8.28 8.28 0 0 0 4.77 1.49V7.49a4.84 4.84 0 0 1-1-.8z" />
  </svg>
);

const Footer = () => {
  return (
    <footer className="mt-16 border-t border-border bg-secondary/20 text-foreground text-xs">
      {/* Trust Badges */}
      <div className="border-b border-border bg-background/50">
        <div className="container-page py-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div className="flex flex-col items-center">
            <Truck className="h-4 w-4 text-slate-500 mb-1.5" />
            <h5 className="font-medium uppercase tracking-wider text-[10px]">Express Shipping</h5>
            <p className="text-[11px] text-muted-foreground mt-0.5">Complementary on orders over $35</p>
          </div>
          <div className="flex flex-col items-center">
            <RefreshCw className="h-4 w-4 text-slate-500 mb-1.5" />
            <h5 className="font-medium uppercase tracking-wider text-[10px]">Simple Returns</h5>
            <p className="text-[11px] text-muted-foreground mt-0.5">14-day return window</p>
          </div>
          <div className="flex flex-col items-center">
            <ShieldCheck className="h-4 w-4 text-slate-500 mb-1.5" />
            <h5 className="font-medium uppercase tracking-wider text-[10px]">Ethically Crafted</h5>
            <p className="text-[11px] text-muted-foreground mt-0.5">Handcrafted in Phnom Penh</p>
          </div>
          <div className="flex flex-col items-center">
            <Lock className="h-4 w-4 text-slate-500 mb-1.5" />
            <h5 className="font-medium uppercase tracking-wider text-[10px]">Secure Checkout</h5>
            <p className="text-[11px] text-muted-foreground mt-0.5">256-bit encrypted checkout</p>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="container-page grid gap-8 py-12 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3">
          <Link href="/" className="font-serif text-lg font-semibold tracking-tight inline-flex items-center">
            Sahmlot
          </Link>
          <p className="text-xs text-muted-foreground leading-relaxed max-w-xs">
            Modern Cambodian apparel. Natural fiber essentials, designed in Phnom Penh and crafted to last.
          </p>
          <div className="flex items-center gap-2 pt-1">
            <a
              href="#"
              aria-label="Instagram"
              className="grid h-7 w-7 place-items-center rounded border border-border bg-background text-foreground/80 hover:bg-foreground hover:text-background transition-colors"
            >
              <InstagramIcon />
            </a>
            <a
              href="#"
              aria-label="Facebook"
              className="grid h-7 w-7 place-items-center rounded border border-border bg-background text-foreground/80 hover:bg-foreground hover:text-background transition-colors"
            >
              <FacebookIcon />
            </a>
            <a
              href="#"
              aria-label="TikTok"
              className="grid h-7 w-7 place-items-center rounded border border-border bg-background text-foreground/80 hover:bg-foreground hover:text-background transition-colors"
            >
              <TikTokIcon />
            </a>
          </div>
        </div>

        <div>
          <h4 className="font-medium uppercase tracking-wider text-[10px] text-slate-400 mb-3">Catalog</h4>
          <ul className="space-y-2 text-xs text-muted-foreground">
            <li><Link href="/shop?cat=new" className="hover:text-foreground transition-colors">New Drops</Link></li>
            <li><Link href="/shop?cat=men" className="hover:text-foreground transition-colors">Men&apos;s Collection</Link></li>
            <li><Link href="/shop?cat=women" className="hover:text-foreground transition-colors">Women&apos;s Collection</Link></li>
            <li><Link href="/shop?cat=essentials" className="hover:text-foreground transition-colors">Daily Essentials</Link></li>
            <li><Link href="/shop" className="hover:text-foreground transition-colors">All Products</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-medium uppercase tracking-wider text-[10px] text-slate-400 mb-3">Customer Support</h4>
          <ul className="space-y-2 text-xs text-muted-foreground">
            <li><Link href="/orders" className="hover:text-foreground transition-colors">Order Status & Tracking</Link></li>
            <li><Link href="/profile" className="hover:text-foreground transition-colors">Account Dashboard</Link></li>
            <li><Link href="/wishlist" className="hover:text-foreground transition-colors">Saved Wishlist</Link></li>
            <li><Link href="/shop" className="hover:text-foreground transition-colors">Shipping & Returns</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-medium uppercase tracking-wider text-[10px] text-slate-400 mb-3">Stay Connected</h4>
          <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
            Subscribe for exclusive preview access to upcoming seasonal drop releases.
          </p>
          <form onSubmit={(e) => e.preventDefault()} className="flex items-center gap-1.5">
            <input
              type="email"
              placeholder="Enter your email..."
              className="w-full bg-background border border-border rounded px-3 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-slate-400"
            />
            <button
              type="submit"
              className="h-8 px-3 rounded bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 font-medium text-xs uppercase shrink-0 transition"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      </div>

      {/* Copyright Bar */}
      <div className="border-t border-border/60 py-4 bg-background/50 text-[11px] text-muted-foreground text-center">
        <div className="container-page flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>&copy; {new Date().getFullYear()} Sahmlot Atelier. All rights reserved.</span>
          <span className="font-mono text-[10px]">Phnom Penh, Cambodia</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
