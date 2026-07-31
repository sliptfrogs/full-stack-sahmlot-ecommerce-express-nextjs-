import type { Metadata } from "next";
import { Roboto } from "next/font/google";

import "./globals.css";

import { WishlistProvider } from "@/context/WishlistContext";
import { CartProvider } from "@/context/CartContext";
import { RecentlyViewedProvider } from "@/context/RecentlyViewedContext";

import { Toaster } from "sonner";
import { CustomToaster } from "@/components/ui/custom-toast";
import { Suspense } from "react";

import ClientLayout from "@/components/ClientLayout";
import QueryProvider from "@/components/QueryProvider";

const roboto = Roboto({
  variable: "--font-roboto",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Sahmlot — Natural Fiber Clothing",
  description: "Designed and made in Cambodia.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${roboto.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        <QueryProvider>
          <WishlistProvider>
            <CartProvider>
              <RecentlyViewedProvider>
                <Suspense
                  fallback={
                    <div className="h-16 border-b border-border bg-background" />
                  }
                >
                  <ClientLayout>
                    {children}
                  </ClientLayout>
                </Suspense>

                <Toaster
                  position="bottom-right"
                  richColors
                />
                <CustomToaster />
              </RecentlyViewedProvider>
            </CartProvider>
          </WishlistProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
