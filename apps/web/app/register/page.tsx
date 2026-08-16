"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRegister, useLogin } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Loader2, ArrowLeft, Mail, Lock, Eye, EyeOff, User, Phone, Sparkles, CheckCircle2 } from "lucide-react";
import { registerSchema } from "@/lib/validations";

const RegisterPage = () => {
  const router = useRouter();
  const { mutate: register, isPending: isRegistering, error: registerError } = useRegister();
  const { mutate: login, isPending: isLoggingIn } = useLogin();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const isPending = isRegistering || isLoggingIn;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const rawData = {
      first_name: firstName.trim(),
      last_name: lastName.trim(),
      email: email.trim(),
      password_hash: password,
      ...(phone.trim() ? { phone_number: phone.trim() } : {}),
    };

    const result = registerSchema.safeParse(rawData);
    if (!result.success) {
      const firstError = result.error.issues[0]?.message ?? "Invalid form input";
      setValidationError(firstError);
      return;
    }

    register(result.data, {
      onSuccess: () => {
        login(
          { email: result.data.email, password_hash: result.data.password_hash },
          {
            onSuccess: () => router.push("/"),
          }
        );
      },
    });
  };

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 bg-background text-foreground font-sans selection:bg-foreground selection:text-background">
      {/* Left Column: Visual Editorial Banner (Hidden on mobile) */}
      <div className="hidden lg:flex lg:col-span-5 xl:col-span-6 relative overflow-hidden bg-muted border-r border-border">
        <img
          src="/assets/category-women.jpg"
          alt="Sahmlot Architectural Collection"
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
              SAHMLOT
            </span>
          </Link>

          {/* Editorial Content */}
          <div className="space-y-6 max-w-lg">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 backdrop-blur-md border border-white/20 text-[10px] font-bold uppercase tracking-[0.25em] text-white rounded-none">
              <Sparkles className="h-3 w-3 text-amber-300" /> Create Account
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl xl:text-5xl font-bold leading-none text-white tracking-tight uppercase">
              Pure Geometry. Luxury Wardrobe.
            </h2>
            <p className="text-xs sm:text-sm text-white/70 leading-relaxed font-light tracking-wide">
              Join the Sahmlot community to unlock priority fulfillment, seasonal lookbook previews, and global express shipping.
            </p>

            <div className="pt-6 space-y-3 border-t border-white/15 text-[11px] uppercase tracking-widest text-white/80 font-medium">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Instant Express Checkout
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Real-time Order & Ship Updates
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Member Rewards & Drop Invitations
              </div>
            </div>
          </div>

          {/* Footer */}
          <p className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-mono">
            &copy; {new Date().getFullYear()} Sahmlot Atelier. Square Architecture.
          </p>
        </div>
      </div>

      {/* Right Column: Registration Form */}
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
            SAHMLOT
          </span>
        </div>

        {/* Form Container */}
        <div className="w-full max-w-md mx-auto py-10 sm:py-14 space-y-8 animate-fade-up">
          <div className="space-y-2 border-b border-border pb-6">
            <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-foreground uppercase">
              Create Account
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground tracking-wide">
              Fill in your information to create a Sahmlot account
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-[0.25em] text-foreground/80 mb-2">
                  First Name *
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    required
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="John"
                    className="w-full bg-background border border-input rounded-none pl-10 pr-4 py-3 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-foreground focus:ring-1 focus:ring-foreground transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-[0.25em] text-foreground/80 mb-2">
                  Last Name *
                </label>
                <input
                  required
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Doe"
                  className="w-full bg-background border border-input rounded-none px-4 py-3 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-foreground focus:ring-1 focus:ring-foreground transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-[0.25em] text-foreground/80 mb-2">
                Email Address *
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-background border border-input rounded-none pl-10 pr-4 py-3 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-foreground focus:ring-1 focus:ring-foreground transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-[0.25em] text-foreground/80 mb-2">
                Password *
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  required
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-background border border-input rounded-none pl-10 pr-11 py-3 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-foreground focus:ring-1 focus:ring-foreground transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-[0.25em] text-foreground/80 mb-2">
                Phone Number (Optional)
              </label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+855 12 345 678"
                  className="w-full bg-background border border-input rounded-none pl-10 pr-4 py-3 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-foreground focus:ring-1 focus:ring-foreground transition-all"
                />
              </div>
            </div>

            {(validationError || registerError) && (
              <div className="p-3.5 rounded-none bg-destructive/10 border border-destructive/30 text-destructive text-xs font-mono">
                {validationError ?? (registerError instanceof Error ? registerError.message : "Registration failed")}
              </div>
            )}

            <Button
              type="submit"
              disabled={isPending}
              className="w-full rounded-none bg-foreground hover:bg-foreground/90 text-background font-bold h-12 text-xs uppercase tracking-[0.25em] transition-all border border-foreground shadow-none"
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Creating Account…
                </>
              ) : (
                "Create Account"
              )}
            </Button>
          </form>

          <div className="pt-6 border-t border-border text-center text-xs text-muted-foreground tracking-wide">
            Already have an account?{" "}
            <Link href="/login" className="font-bold text-foreground uppercase tracking-wider underline underline-offset-4 hover:text-primary transition-colors">
              Sign In
            </Link>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono">
          &copy; {new Date().getFullYear()} Sahmlot Shop. All rights reserved.
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
