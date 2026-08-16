"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAdminLogin } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Loader2, ArrowLeft, Mail, Lock, Eye, EyeOff, ShieldCheck, Sparkles } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const adminLoginMutation = useAdminLogin();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!email || !password) {
      setErrorMessage("Please enter both administrator email and password.");
      return;
    }

    try {
      await adminLoginMutation.mutateAsync({
        email: email.trim(),
        password_hash: password,
      });

      // Navigate to admin portal dashboard
      router.push("/admin");
    } catch (err: unknown) {
      const errorObj = err as { response?: { data?: { message?: string } }; message?: string };
      const msg =
        errorObj.response?.data?.message ||
        errorObj.message ||
        "Invalid administrator credentials.";
      setErrorMessage(msg);
    }
  };

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 bg-background text-foreground font-sans selection:bg-foreground selection:text-background">
      {/* Left Column: Visual Editorial Banner (Hidden on mobile) */}
      <div className="hidden lg:flex lg:col-span-5 xl:col-span-6 relative overflow-hidden bg-muted border-r border-border">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/hero-model.jpg"
          alt="Sahmlot Admin Management"
          className="absolute inset-0 h-full w-full object-cover object-center grayscale contrast-125"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/50 to-black/30" />

        <div className="relative z-10 flex flex-col justify-between p-10 xl:p-14 text-white h-full">
          {/* Top Brand Logo */}
          <Link href="/" className="inline-flex items-center gap-3">
            <span className="h-9 w-9 bg-white text-black font-serif text-lg font-bold flex items-center justify-center rounded-none tracking-tighter">
              S
            </span>
            <span className="font-serif text-xl sm:text-2xl font-bold tracking-[0.2em] text-white uppercase">
              SAHMLOT ADMIN
            </span>
          </Link>

          {/* Editorial Content */}
          <div className="space-y-6 max-w-lg">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 backdrop-blur-md border border-white/20 text-[10px] font-bold uppercase tracking-[0.25em] text-white rounded-none">
              <ShieldCheck className="h-3 w-3 text-emerald-400" /> Authorized Personnel Only
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl xl:text-5xl font-bold leading-none text-white tracking-tight uppercase">
              Architectural Command. Store Management.
            </h2>
            <p className="text-xs sm:text-sm text-white/70 leading-relaxed font-light tracking-wide">
              Sign in with administrative credentials to manage products, categories, collections, marquee brands, and store orders.
            </p>

            <div className="pt-6 grid grid-cols-2 gap-4 border-t border-white/15 text-[11px] uppercase tracking-widest text-white/80 font-medium">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> 256-Bit Encrypted
              </div>
              <div className="flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" /> Admin Privileges
              </div>
            </div>
          </div>

          {/* Footer */}
          <p className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-mono">
            &copy; {new Date().getFullYear()} Sahmlot Atelier. Store Command System.
          </p>
        </div>
      </div>

      {/* Right Column: Authentication Form */}
      <div className="lg:col-span-7 xl:col-span-6 flex flex-col justify-between p-6 sm:p-10 lg:p-14">
        {/* Navigation Bar */}
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground transition-colors px-4 py-2.5 rounded-none bg-secondary border border-border"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Return to Store
          </Link>
          <span className="text-[10px] uppercase font-bold tracking-[0.25em] text-muted-foreground lg:hidden">
            SAHMLOT ADMIN
          </span>
        </div>

        {/* Form Container */}
        <div className="w-full max-w-md mx-auto py-10 sm:py-14 space-y-8 animate-fade-up">
          <div className="space-y-2 border-b border-border pb-6">
            <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-foreground uppercase">
              Admin Sign In
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground tracking-wide">
              Enter authorized administrator security credentials to access dashboard
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-[0.25em] text-foreground/80 mb-2">
                Administrator Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@sahmlot.com"
                  className="w-full bg-background border border-input rounded-none pl-10 pr-4 py-3 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-foreground focus:ring-1 focus:ring-foreground transition-all font-mono"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-[10px] font-bold uppercase tracking-[0.25em] text-foreground/80">
                  Security Password
                </label>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  required
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-background border border-input rounded-none pl-10 pr-11 py-3 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-foreground focus:ring-1 focus:ring-foreground transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {errorMessage && (
              <div className="p-3.5 rounded-none bg-destructive/10 border border-destructive/30 text-destructive text-xs font-mono">
                {errorMessage}
              </div>
            )}

            <Button
              type="submit"
              disabled={adminLoginMutation.isPending}
              className="w-full rounded-none bg-foreground hover:bg-foreground/90 text-background font-bold h-12 text-xs uppercase tracking-[0.25em] transition-all border border-foreground shadow-none cursor-pointer"
            >
              {adminLoginMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Authenticating…
                </>
              ) : (
                "Sign In to Dashboard"
              )}
            </Button>
          </form>

          <div className="pt-6 border-t border-border text-center text-[10px] font-mono uppercase tracking-[0.2em] text-muted-foreground">
            RESTRICTED ACCESS • AUTHORIZED PERSONNEL ONLY
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono">
          &copy; {new Date().getFullYear()} Sahmlot Admin Portal. All rights reserved.
        </div>
      </div>
    </div>
  );
}
