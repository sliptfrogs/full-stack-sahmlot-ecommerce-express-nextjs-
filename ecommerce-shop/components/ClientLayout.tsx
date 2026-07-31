"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import AnnouncementBar from "./AnnouncementBar";
import Header from "./Header";
import Footer from "./Footer";
import CartDrawer from "./CartDrawer";

import NavigationProgress from "./NavigationProgress";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Scroll to top on route change (mimics React Router Layout)
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);


  

  const isAdminRoute = pathname?.startsWith("/admin");
  const isAuthRoute = pathname === "/login" || pathname === "/register";

  if (isAdminRoute) {
    return (
      <main className="min-h-screen bg-slate-950 text-slate-100">
        <NavigationProgress />
        {children}
      </main>
    );
  }

  if (isAuthRoute) {
    return (
      <main className="min-h-screen bg-background text-foreground flex flex-col justify-center">
        <NavigationProgress />
        {children}
      </main>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <NavigationProgress />
      <AnnouncementBar />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <CartDrawer />
    </div>
  );
}
