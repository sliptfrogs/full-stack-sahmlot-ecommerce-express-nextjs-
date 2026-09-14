"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Lock, Loader2, Package, ArrowRight, Navigation } from "lucide-react";
import { useCreateOrder } from "@/hooks/useOrders";
import { useCreateCheckoutSession } from "@/hooks/usePayment";
import { useAuthStore } from "@/store/authStore";

const Checkout = () => {
    const { itemsDetailed, subtotal, clear } = useCart();
    const { user } = useAuthStore();
    const [placed, setPlaced] = useState(false);
    const [orderId, setOrderId] = useState<string | null>(null);
    const [apiError, setApiError] = useState<string | null>(null);

    // Controlled delivery location fields for instant auto-fill via GPS
    const [city, setCity] = useState("Phnom Penh");
    const [district, setDistrict] = useState("");
    const [sangkat, setSangkat] = useState("");
    const [address, setAddress] = useState("");
    const [postalCode, setPostalCode] = useState("12000");
    const [landmark, setLandmark] = useState("");
    const [deliveryNotes, setDeliveryNotes] = useState("");
    const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);

    const [isLocating, setIsLocating] = useState(false);
    const [locationNotice, setLocationNotice] = useState<{ text: string; isError?: boolean } | null>(null);

    const { mutate: createOrder, isPending: creatingOrder } = useCreateOrder();
    const { mutate: createStripeSession, isPending: creatingSession } = useCreateCheckoutSession();

    const loading = creatingOrder || creatingSession;

    const shipping = subtotal > 35 || subtotal === 0 ? 0 : 4;
    const total = subtotal + shipping;

    const handleShareLocation = () => {
        if (typeof window === "undefined" || !navigator.geolocation) {
            setLocationNotice({ text: "Geolocation is not supported by your browser.", isError: true });
            return;
        }

        setIsLocating(true);
        setLocationNotice({ text: "Accessing GPS sensor & retrieving satellite coordinates…" });

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                setCoords({ lat: latitude, lng: longitude });

                let detectedCity = "Phnom Penh";
                let detectedDistrict = "";
                let detectedSangkat = "";
                let detectedAddress = "";
                let detectedLandmark = "";
                let detectedPostcode = "12000";
                let isKh = true;
                let success = false;

                // 1. Primary: OpenStreetMap Nominatim reverse geocode (in English)
                try {
                    const res = await fetch(
                        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&addressdetails=1&accept-language=en`,
                        {
                            headers: {
                                Accept: "application/json",
                            },
                        }
                    );

                    if (res.ok) {
                        const data = await res.json();
                        const addr = data?.address || {};

                        if (addr.country_code && addr.country_code.toLowerCase() !== "kh") {
                            isKh = false;
                        }

                        // City / Province (e.g. Phnom Penh, Siem Reap, Battambang, Kandal)
                        detectedCity =
                            addr.city ||
                            addr.state ||
                            addr.province ||
                            "Phnom Penh";

                        // District / Khan (e.g. Khan Daun Penh, Khan Chamkar Mon, Krong Siem Reap)
                        detectedDistrict =
                            addr.county ||
                            addr.district ||
                            addr.city_district ||
                            addr.town ||
                            addr.municipality ||
                            "";

                        // Sangkat / Commune (e.g. Sangkat Phsar Thmei 1, Sangkat BKK 1)
                        detectedSangkat =
                            addr.suburb ||
                            addr.village ||
                            addr.quarter ||
                            addr.neighbourhood ||
                            addr.subdivision ||
                            "";

                        // Road / House / Building
                        const roadPart = [addr.house_number, addr.road || addr.pedestrian || addr.street]
                            .filter(Boolean)
                            .join(" ");
                        detectedAddress = roadPart || data?.display_name?.split(",")[0] || "";

                        // Landmark / POI
                        detectedLandmark =
                            data?.name ||
                            addr.amenity ||
                            addr.building ||
                            addr.shop ||
                            addr.tourism ||
                            "";

                        detectedPostcode = addr.postcode || "12000";
                        success = true;
                    }
                } catch {
                    // Fall back to secondary provider
                }

                // 2. Secondary: BigDataCloud free client-side reverse geocoding API
                if (!success) {
                    try {
                        const res = await fetch(
                            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
                        );
                        if (res.ok) {
                            const bdcData = await res.json();
                            if (bdcData.countryCode && bdcData.countryCode.toLowerCase() !== "kh") {
                                isKh = false;
                            }

                            detectedCity = bdcData.principalSubdivision || bdcData.city || "Phnom Penh";
                            detectedDistrict = bdcData.locality || "";

                            if (Array.isArray(bdcData.localityInfo?.administrative)) {
                                for (const item of bdcData.localityInfo.administrative) {
                                    if (item.adminLevel === 4 && item.name) detectedCity = item.name;
                                    if (item.adminLevel === 6 && item.name) detectedDistrict = item.name;
                                    if (item.adminLevel === 8 && item.name) detectedSangkat = item.name;
                                }
                            }

                            if (Array.isArray(bdcData.localityInfo?.informative)) {
                                const roadItem = bdcData.localityInfo.informative.find((i: { description?: string; name?: string }) =>
                                    ["street", "road", "route"].includes(i.description?.toLowerCase() ?? "")
                                );
                                if (roadItem?.name) {
                                    detectedAddress = roadItem.name;
                                }
                            }

                            detectedPostcode = bdcData.postcode || "12000";
                            success = true;
                        }
                    } catch {
                        // Geocoding network failed
                    }
                }

                // Clean detected values
                if (detectedCity) {
                    setCity(detectedCity.replace(/\s+(Municipality|Province)$/i, "").trim());
                }
                if (detectedDistrict) {
                    setDistrict(detectedDistrict);
                }
                if (detectedSangkat && detectedSangkat !== detectedDistrict) {
                    setSangkat(detectedSangkat);
                }
                if (detectedAddress) {
                    setAddress(detectedAddress);
                } else {
                    setAddress(`Location: ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
                }
                if (detectedPostcode) {
                    setPostalCode(detectedPostcode);
                }
                if (detectedLandmark && detectedLandmark !== detectedAddress) {
                    setLandmark(detectedLandmark);
                }

                // Courier Map Pin for Telegram / Delivery dispatchers in Cambodia
                const mapPin = `https://maps.google.com/?q=${latitude.toFixed(6)},${longitude.toFixed(6)}`;
                setDeliveryNotes((prev) => {
                    if (prev && prev.includes("maps.google.com")) return prev;
                    return prev ? `${prev} | Courier GPS: ${mapPin}` : `Courier GPS: ${mapPin}`;
                });

                setIsLocating(false);

                if (!isKh) {
                    setLocationNotice({
                        text: `Coordinates detected outside Cambodia (${detectedCity}). Note: Delivery is strictly available within Cambodia (KH).`,
                        isError: true,
                    });
                } else {
                    const areaSummary = [detectedDistrict, detectedCity].filter(Boolean).join(", ");
                    setLocationNotice({
                        text: areaSummary
                            ? `✓ Auto-filled location: ${areaSummary}. Delivery GPS coordinates attached.`
                            : "✓ Current location auto-filled successfully. Delivery GPS attached.",
                        isError: false,
                    });
                }
            },
            (error) => {
                setIsLocating(false);
                let msg = "Could not retrieve your location.";
                if (error.code === error.PERMISSION_DENIED) {
                    msg = "Location permission denied in browser settings. Please allow access or fill details manually.";
                } else if (error.code === error.POSITION_UNAVAILABLE) {
                    msg = "GPS location is currently unavailable.";
                } else if (error.code === error.TIMEOUT) {
                    msg = "Location request timed out. Please try again.";
                }
                setLocationNotice({ text: msg, isError: true });
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 60000,
            }
        );
    };

    const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setApiError(null);

        const form = e.currentTarget;
        const data = new FormData(form);

        const formCity = (data.get("city") as string)?.trim() || city;
        const formDistrict = (data.get("district") as string)?.trim() || district;
        const formSangkat = (data.get("sangkat") as string)?.trim() || sangkat;
        const formStreet = (data.get("address") as string)?.trim() || address;
        const formLandmark = (data.get("landmark") as string)?.trim() || landmark;
        const formPostalCode = (data.get("postalCode") as string)?.trim() || postalCode;
        const formNotes = (data.get("deliveryNotes") as string)?.trim() || deliveryNotes || undefined;
        // Structured address format for local couriers without duplicated prefixes
        const cleanStreet = formStreet;
        const cleanSangkat = formSangkat
            ? formSangkat.toLowerCase().startsWith("sangkat") || formSangkat.toLowerCase().startsWith("khum")
                ? formSangkat
                : `Sangkat ${formSangkat}`
            : null;
        const cleanDistrict = formDistrict
            ? formDistrict.toLowerCase().startsWith("khan") ||
              formDistrict.toLowerCase().startsWith("srok") ||
              formDistrict.toLowerCase().startsWith("krong") ||
              formDistrict.toLowerCase().startsWith("district")
                ? formDistrict
                : `Khan ${formDistrict}`
            : null;
        const cleanLandmark = formLandmark ? `(Near ${formLandmark})` : null;

        const addressParts = [cleanStreet, cleanSangkat, cleanDistrict, cleanLandmark].filter(Boolean);
        const fullShippingAddress = (addressParts.join(", ") || formStreet).slice(0, 250);

        const orderPayload = {
            items: itemsDetailed.map((i) => ({
                product_id: parseInt(i.productId, 10),
                quantity: i.quantity,
            })),
            payment_method: "STRIPE",
            email: (data.get("email") as string)?.trim() || user?.email || "",
            phone: (data.get("phone") as string)?.trim(),
            shipping_first_name: (data.get("firstName") as string)?.trim(),
            shipping_last_name: (data.get("lastName") as string)?.trim(),
            shipping_address: fullShippingAddress,
            shipping_city: formCity,
            shipping_state: formDistrict || undefined,
            shipping_zip_code: formPostalCode,
            shipping_country: "KH",
            notes: formNotes,
        };

        createOrder(orderPayload, {
            onSuccess: (result: any) => {
                const numericOrderId = Number(result?.orderId || result?.id);
                if (!numericOrderId || isNaN(numericOrderId)) {
                    setApiError("Invalid order ID created. Please try again.");
                    return;
                }
                setOrderId(String(numericOrderId));

                // Launch Stripe payment session
                createStripeSession(numericOrderId, {
                    onSuccess: (sessionRes) => {
                        clear();
                        if (typeof window !== "undefined") {
                            try {
                                sessionStorage.setItem("last_order_id", String(numericOrderId));
                            } catch {
                                // ignore storage errors
                            }
                        }
                        if (sessionRes?.checkoutUrl && typeof window !== "undefined") {
                            window.location.href = sessionRes.checkoutUrl;
                        }
                    },
                    onError: (err: unknown) => {
                        const message =
                            err && typeof err === "object" && "response" in err
                                ? ((err as { response?: { data?: { message?: string } } }).response?.data?.message ??
                                  "Failed to launch Stripe payment session.")
                                : "Failed to initiate Stripe payment.";
                        setApiError(message);
                    },
                });
            },
            onError: (err: unknown) => {
                const message =
                    err && typeof err === "object" && "response" in err
                        ? ((err as { response?: { data?: { message?: string } } }).response?.data?.message ??
                          "Something went wrong creating order. Please try again.")
                        : "Network error. Please check your connection.";
                setApiError(message);
            },
        });
    };

    if (placed) {
        return (
            <section className="container-page py-24 max-w-xl text-center mx-auto">
                <div className="flex justify-center">
                    <div className="rounded-none border border-border bg-secondary/40 p-5">
                        <CheckCircle2 className="h-10 w-10 text-foreground" />
                    </div>
                </div>
                <h1 className="mt-6 font-serif text-3xl">Thank you for your order</h1>
                <p className="mt-3 text-muted-foreground text-sm">
                    Your order has been placed. We are preparing it for delivery in Cambodia.
                </p>
                {orderId && (
                    <div className="mt-6 inline-flex items-center gap-2 border border-border bg-secondary/30 px-4 py-2 text-xs">
                        <Package className="h-4 w-4 text-muted-foreground" />
                        <span className="text-muted-foreground uppercase font-mono text-[10px] tracking-wider">Order ID</span>
                        <span className="font-mono font-semibold">#{orderId}</span>
                    </div>
                )}
                <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
                    {orderId && (
                        <Button asChild variant="outline" className="rounded-none font-mono text-xs uppercase tracking-widest px-8 border-border hover:bg-secondary">
                            <Link href={`/orders/${orderId}`}>View Order</Link>
                        </Button>
                    )}
                    <Button asChild className="rounded-none font-mono text-xs uppercase tracking-widest px-8 bg-foreground text-background hover:bg-foreground/90">
                        <Link href="/clothing">Continue Shopping</Link>
                    </Button>
                </div>
            </section>
        );
    }

    if (itemsDetailed.length === 0) {
        return (
            <section className="container-page py-24 max-w-xl text-center mx-auto">
                <h1 className="font-serif text-3xl">Your bag is empty</h1>
                <p className="mt-3 text-muted-foreground text-sm">Add some items to your bag before checking out.</p>
                <Button asChild className="mt-8 rounded-none font-mono text-xs uppercase tracking-widest px-8">
                    <Link href="/clothing">Browse Collection</Link>
                </Button>
            </section>
        );
    }

    const inputClass =
        "w-full rounded-none border border-border bg-background px-3.5 py-3 text-sm text-foreground placeholder:text-muted-foreground/45 focus:border-foreground focus:outline-none transition-colors";

    const labelClass =
        "block text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-1.5";

    return (
        <section className="container-page py-12 lg:py-16">
            <div className="border-b border-border pb-6">
                <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground block mb-1">
                    Checkout / Cambodia Domestic
                </span>
                <h1 className="font-serif text-3xl sm:text-4xl">Order Details</h1>
            </div>

            <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_400px]">
                <form onSubmit={onSubmit} className="space-y-12">
                    {/* ── 01: Contact Information ──────────────────────────── */}
                    <div className="space-y-5">
                        <div className="flex items-center justify-between pb-3 border-b border-border">
                            <h2 className="text-xs font-mono uppercase tracking-widest text-foreground font-semibold">
                                01 / Contact Details
                            </h2>
                            <span className="text-[10px] font-mono text-muted-foreground">Required</span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className={labelClass}>
                                    Email Address *
                                </label>
                                <input
                                    required
                                    name="email"
                                    type="email"
                                    placeholder="your@email.com"
                                    defaultValue={user?.email ?? ""}
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Phone Number (Calls & Telegram) *
                                </label>
                                <input
                                    required
                                    name="phone"
                                    placeholder="012 345 678"
                                    className={inputClass}
                                />
                            </div>
                        </div>
                    </div>

                    {/* ── 02: Delivery Location (Cambodia Only) ─────────────── */}
                    <div className="space-y-5">
                        <div className="flex items-center justify-between pb-3 border-b border-border">
                            <div>
                                <h2 className="text-xs font-mono uppercase tracking-widest text-foreground font-semibold">
                                    02 / Delivery Address (Cambodia)
                                </h2>
                                <span className="text-[10px] font-mono text-muted-foreground">Domestic Courier Delivery</span>
                            </div>
                            <span className="text-[10px] font-mono text-muted-foreground">Door-to-door</span>
                        </div>

                        {/* Instant Address Auto-Fill Card (Square Minimalist Design) */}
                        <div className="border border-border bg-secondary/20 p-4 sm:p-5">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        <Navigation className="h-3.5 w-3.5 text-foreground" />
                                        <span className="text-xs font-mono font-semibold uppercase tracking-wider text-foreground">
                                            Instant Address Auto-Fill
                                        </span>
                                    </div>
                                    <p className="text-xs text-muted-foreground max-w-md">
                                        Share your current location to automatically fill your City, Khan/District, Sangkat, Street, and courier coordinates.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleShareLocation}
                                    disabled={isLocating}
                                    className="inline-flex items-center justify-center gap-2.5 rounded-none border border-foreground bg-foreground text-background hover:bg-foreground/90 text-xs font-mono uppercase tracking-widest px-5 py-3 cursor-pointer transition-all disabled:opacity-50 disabled:cursor-not-allowed shrink-0 font-medium"
                                >
                                    {isLocating ? (
                                        <>
                                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                            <span>Detecting Location…</span>
                                        </>
                                    ) : (
                                        <>
                                            <Navigation className="h-3.5 w-3.5" />
                                            <span>Share My Location</span>
                                        </>
                                    )}
                                </button>
                            </div>

                            {/* Detected Coordinates Bar */}
                            {coords && (
                                <div className="mt-3 pt-3 border-t border-border/60 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-muted-foreground">
                                    <span className="flex items-center gap-1.5">
                                        <span className="inline-block h-1.5 w-1.5 bg-emerald-500 rounded-none" />
                                        <span>GPS: {coords.lat.toFixed(5)}° N, {coords.lng.toFixed(5)}° E</span>
                                    </span>
                                    <a
                                        href={`https://maps.google.com/?q=${coords.lat},${coords.lng}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="underline hover:text-foreground transition-colors"
                                    >
                                        View Pin on Google Maps ↗
                                    </a>
                                </div>
                            )}
                        </div>

                        {/* Location Auto-fill Status Banner */}
                        {locationNotice && (
                            <div
                                className={`border px-4 py-3 text-xs font-mono flex items-center justify-between transition-all ${
                                    locationNotice.isError
                                        ? "border-destructive/60 bg-destructive/10 text-destructive"
                                        : "border-emerald-600/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                                }`}
                            >
                                <span>{locationNotice.text}</span>
                                <button
                                    type="button"
                                    onClick={() => setLocationNotice(null)}
                                    className="text-[10px] uppercase font-mono tracking-wider opacity-70 hover:opacity-100 ml-3 underline"
                                >
                                    Dismiss
                                </button>
                            </div>
                        )}

                        {/* Country Display: Strictly Cambodia */}
                        <div className="border border-border p-3.5 bg-secondary/15 flex items-center justify-between">
                            <div>
                                <span className={labelClass}>
                                    Shipping Country
                                </span>
                                <span className="text-sm font-medium text-foreground">
                                    Cambodia (ព្រះរាជាណាចក្រកម្ពុជា)
                                </span>
                            </div>
                            <span className="font-mono text-xs px-2.5 py-1 border border-border bg-background text-foreground font-semibold">
                                KH
                            </span>
                        </div>

                        {/* Recipient Full Name */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className={labelClass}>
                                    First Name *
                                </label>
                                <input
                                    required
                                    name="firstName"
                                    placeholder="First name"
                                    defaultValue={user?.profile?.first_name ?? ""}
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label className={labelClass}>
                                    Last Name *
                                </label>
                                <input
                                    required
                                    name="lastName"
                                    placeholder="Last name"
                                    defaultValue={user?.profile?.last_name ?? ""}
                                    className={inputClass}
                                />
                            </div>
                        </div>

                        {/* City / Province & Khan / District */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className={labelClass}>
                                    City / Province (រាជធានី / ខេត្ត) *
                                </label>
                                <input
                                    required
                                    name="city"
                                    value={city}
                                    onChange={(e) => setCity(e.target.value)}
                                    placeholder="e.g. Phnom Penh, Siem Reap, Battambang..."
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Khan / District (ខណ្ឌ / ស្រុក) *
                                </label>
                                <input
                                    required
                                    name="district"
                                    value={district}
                                    onChange={(e) => setDistrict(e.target.value)}
                                    placeholder="e.g. Chamkar Mon, BKK, Daun Penh, etc."
                                    className={inputClass}
                                />
                            </div>
                        </div>

                        {/* Commune / Sangkat & Postal Code */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className={labelClass}>
                                    Sangkat / Commune (សង្កាត់ / ឃុំ)
                                </label>
                                <input
                                    name="sangkat"
                                    value={sangkat}
                                    onChange={(e) => setSangkat(e.target.value)}
                                    placeholder="e.g. Sangkat BKK 1, Phsar Thmei..."
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Postal Code (Optional)
                                </label>
                                <input
                                    name="postalCode"
                                    value={postalCode}
                                    onChange={(e) => setPostalCode(e.target.value)}
                                    placeholder="12000"
                                    className={inputClass}
                                />
                            </div>
                        </div>

                        {/* Street Address & House / Building */}
                        <div>
                            <label className={labelClass}>
                                House No., Building & Street (ផ្ទះលេខ, អាគារ និង ផ្លូវ) *
                            </label>
                            <input
                                required
                                name="address"
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                                placeholder="e.g. House #24B, Street 310 / Borey Name"
                                className={inputClass}
                            />
                        </div>

                        {/* Nearby Landmark */}
                        <div>
                            <label className={labelClass}>
                                Nearby Landmark / Delivery Reference (ចំណាំជិត)
                            </label>
                            <input
                                name="landmark"
                                value={landmark}
                                onChange={(e) => setLandmark(e.target.value)}
                                placeholder="e.g. Near Russian Market, opposite ABA Bank, behind Brown Coffee"
                                className={inputClass}
                            />
                        </div>

                        {/* Delivery Instructions */}
                        <div>
                            <label className={labelClass}>
                                Delivery Instructions (Optional)
                            </label>
                            <input
                                name="deliveryNotes"
                                value={deliveryNotes}
                                onChange={(e) => setDeliveryNotes(e.target.value)}
                                placeholder="e.g. Leave with receptionist or call upon arrival at front gate"
                                className={inputClass}
                            />
                        </div>
                    </div>

                    {/* ── 03: Payment Method ───────────────────────────────── */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between pb-3 border-b border-border">
                            <h2 className="text-xs font-mono uppercase tracking-widest text-foreground font-semibold">
                                03 / Payment
                            </h2>
                            <span className="text-[10px] font-mono text-muted-foreground flex items-center gap-1">
                                <Lock className="h-3 w-3" /> Stripe Secure
                            </span>
                        </div>
                        <div className="border border-border p-4 bg-secondary/10">
                            <p className="text-xs text-muted-foreground leading-relaxed">
                                You will be redirected to Stripe Checkout to securely pay with credit card or debit card.
                            </p>
                        </div>
                    </div>

                    {/* Error Display */}
                    {apiError && (
                        <div className="border border-destructive/60 bg-destructive/5 px-4 py-3 text-xs text-destructive font-mono">
                            {apiError}
                        </div>
                    )}

                    <Button
                        type="submit"
                        size="lg"
                        disabled={loading}
                        className="w-full rounded-none font-mono text-xs uppercase tracking-widest py-6 bg-foreground text-background hover:bg-foreground/90 font-semibold cursor-pointer transition-all"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Processing Order…
                            </>
                        ) : (
                            <span className="inline-flex items-center gap-2">
                                Place Order & Pay — ${total.toFixed(2)}
                                <ArrowRight className="h-4 w-4" />
                            </span>
                        )}
                    </Button>
                </form>

                {/* ── Order Summary Sidebar (Square Minimalist) ───────────── */}
                <aside className="relative z-base lg:sticky lg:top-28 lg:self-start border border-border p-6 bg-secondary/20 h-fit">
                    <div className="flex items-center justify-between pb-3 border-b border-border">
                        <h2 className="font-serif text-lg">Order Summary</h2>
                        <span className="text-[10px] font-mono text-muted-foreground uppercase">
                            {itemsDetailed.reduce((sum, item) => sum + item.quantity, 0)} Items
                        </span>
                    </div>

                    <ul className="mt-5 space-y-4 max-h-[360px] overflow-y-auto pr-1 divide-y divide-border/40">
                        {itemsDetailed.map((i) => (
                            <li key={`${i.productId}-${i.size}-${i.color}`} className="flex gap-3 pt-3 first:pt-0">
                                <div className="relative h-16 w-14 overflow-hidden rounded-none border border-border bg-secondary flex-shrink-0">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={i.product.image} alt={i.product.name} className="h-full w-full object-cover" />
                                    <span className="absolute top-0 right-0 font-mono text-[9px] bg-foreground text-background px-1 leading-tight">
                                        {i.quantity}
                                    </span>
                                </div>
                                <div className="flex-1 text-xs">
                                    <p className="font-medium text-foreground">{i.product.name}</p>
                                    <p className="text-muted-foreground text-[11px] mt-0.5">{i.color} · {i.size}</p>
                                </div>
                                <p className="text-xs font-mono font-medium text-foreground">
                                    ${(i.product.price * i.quantity).toFixed(2)}
                                </p>
                            </li>
                        ))}
                    </ul>

                    <div className="mt-6 border-t border-border pt-4 space-y-2 text-xs">
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Subtotal</span>
                            <span className="font-mono">${subtotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Delivery (Cambodia)</span>
                            <span className="font-mono">{shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`}</span>
                        </div>
                        {subtotal < 35 && subtotal > 0 && (
                            <p className="text-[11px] font-mono text-muted-foreground pt-1">
                                Free delivery applies on orders over $35
                            </p>
                        )}
                        <div className="flex justify-between border-t border-border pt-3 font-semibold text-sm">
                            <span>Total</span>
                            <span className="font-mono text-base">${total.toFixed(2)}</span>
                        </div>
                    </div>
                </aside>
            </div>
        </section>
    );
};

export default Checkout;
