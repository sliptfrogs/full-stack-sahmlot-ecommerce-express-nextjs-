"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Lock, Loader2, Package } from "lucide-react";
import { useCreateOrder } from "@/hooks/useOrders";
import { useCreateCheckoutSession } from "@/hooks/usePayment";
import { useAuthStore } from "@/store/authStore";

const Checkout = () => {
    const { itemsDetailed, subtotal, clear } = useCart();
    const { user } = useAuthStore();
    const [placed, setPlaced] = useState(false);
    const [orderId, setOrderId] = useState<string | null>(null);
    const [apiError, setApiError] = useState<string | null>(null);

    const { mutate: createOrder, isPending: creatingOrder } = useCreateOrder();
    const { mutate: createStripeSession, isPending: creatingSession } = useCreateCheckoutSession();

    const loading = creatingOrder || creatingSession;

    const shipping = subtotal > 35 || subtotal === 0 ? 0 : 4;
    const total = subtotal + shipping;

    const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setApiError(null);

        const form = e.currentTarget;
        const data = new FormData(form);

        const orderPayload = {
            items: itemsDetailed.map((i) => ({
                product_id: parseInt(i.productId, 10),
                quantity: i.quantity,
            })),
            payment_method: "STRIPE",
            email: (data.get("email") as string) || user?.email || "",
            phone: data.get("phone") as string,
            shipping_first_name: data.get("firstName") as string,
            shipping_last_name: data.get("lastName") as string,
            shipping_address: data.get("address") as string,
            shipping_city: data.get("city") as string,
            shipping_zip_code: (data.get("postalCode") as string) || undefined,
            shipping_country: data.get("country") as string,
        };

        createOrder(orderPayload, {
            onSuccess: (result: any) => {
                const numericOrderId = Number(result?.orderId || result?.id);
                if (!numericOrderId || isNaN(numericOrderId)) {
                    setApiError("Invalid order ID created. Please try again.");
                    return;
                }
                setOrderId(String(numericOrderId));

                // Attempt Stripe payment session
                createStripeSession(numericOrderId, {
                    onSuccess: (sessionRes) => {
                        clear();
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
                    <div className="rounded-full bg-accent/10 p-5">
                        <CheckCircle2 className="h-12 w-12 text-accent" />
                    </div>
                </div>
                <h1 className="mt-6 font-serif text-3xl">Thank you for your order</h1>
                <p className="mt-3 text-muted-foreground">
                    Your order has been confirmed. We can&apos;t wait for you to wear it.
                </p>
                {orderId && (
                    <div className="mt-6 inline-flex items-center gap-2 rounded border border-border bg-secondary/50 px-4 py-2.5 text-sm">
                        <Package className="h-4 w-4 text-muted-foreground" />
                        <span className="text-muted-foreground">Order ID:</span>
                        <span className="font-mono font-medium">{orderId}</span>
                    </div>
                )}
                <p className="mt-4 text-xs text-muted-foreground">
                    A confirmation has been sent to your email address.
                </p>
                <Button asChild className="mt-8 rounded-none">
                    <Link href="/clothing">Continue Shopping</Link>
                </Button>
            </section>
        );
    }

    if (itemsDetailed.length === 0) {
        return (
            <section className="container-page py-24 max-w-xl text-center mx-auto">
                <h1 className="font-serif text-3xl">Your bag is empty</h1>
                <p className="mt-3 text-muted-foreground">Add some essentials before checking out.</p>
                <Button asChild className="mt-8 rounded-none">
                    <Link href="/clothing">Browse Shop</Link>
                </Button>
            </section>
        );
    }

    const inputClass =
        "w-full border border-border bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring placeholder:text-muted-foreground";

    return (
        <section className="container-page py-12 lg:py-16">
            <h1 className="font-serif text-3xl sm:text-4xl">Checkout</h1>

            <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_420px]">
                <form onSubmit={onSubmit} className="space-y-10">
                    {/* Contact */}
                    <fieldset className="space-y-4">
                        <legend className="font-serif text-xl mb-2">Contact</legend>
                        <input
                            required
                            name="email"
                            type="email"
                            placeholder="Email"
                            defaultValue={user?.email ?? ""}
                            className={inputClass}
                        />
                        <input
                            required
                            name="phone"
                            placeholder="Phone (e.g. +855 ...)"
                            className={inputClass}
                        />
                    </fieldset>

                    {/* Delivery */}
                    <fieldset className="space-y-4">
                        <legend className="font-serif text-xl mb-2">Delivery</legend>
                        <div className="grid grid-cols-2 gap-4">
                            <input required name="firstName" placeholder="First name" defaultValue={user?.profile?.first_name ?? ""} className={inputClass} />
                            <input required name="lastName" placeholder="Last name" defaultValue={user?.profile?.last_name ?? ""} className={inputClass} />
                        </div>
                        <input required name="address" placeholder="Street address" className={inputClass} />
                        <div className="grid grid-cols-2 gap-4">
                            <input required name="city" placeholder="City (e.g. Phnom Penh)" className={inputClass} />
                            <input required name="postalCode" placeholder="Postal code" className={inputClass} />
                        </div>
                        <select required name="country" className={inputClass}>
                            <option value="">Country</option>
                            <option value="KH">Cambodia</option>
                            <option value="VN">Vietnam</option>
                            <option value="TH">Thailand</option>
                            <option value="SG">Singapore</option>
                            <option value="MY">Malaysia</option>
                        </select>
                    </fieldset>

                    {/* Payment */}
                    <fieldset className="space-y-4">
                        <legend className="font-serif text-xl mb-2">
                            Payment <Lock className="inline h-4 w-4 text-muted-foreground" />
                        </legend>
                        <p className="text-sm text-muted-foreground">
                            You will be redirected to Stripe to complete your payment securely.
                        </p>
                    </fieldset>

                    {/* API Error */}
                    {apiError && (
                        <div className="rounded border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                            {apiError}
                        </div>
                    )}

                    <Button
                        type="submit"
                        size="lg"
                        disabled={loading}
                        className="w-full rounded-none"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Processing…
                            </>
                        ) : (
                            `Place Order & Pay — $${total.toFixed(2)}`
                        )}
                    </Button>
                </form>

                {/* Order Summary */}
                <aside className="relative z-base lg:sticky lg:top-28 lg:self-start border border-border p-6 bg-secondary/40 h-fit">
                    <h2 className="font-serif text-xl">Order Summary</h2>
                    <ul className="mt-5 space-y-4 max-h-[360px] overflow-y-auto pr-1">
                        {itemsDetailed.map((i) => (
                            <li key={`${i.productId}-${i.size}-${i.color}`} className="flex gap-3">
                                <div className="relative h-16 w-14 overflow-hidden rounded-sm bg-secondary flex-shrink-0">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={i.product.image} alt={i.product.name} className="h-full w-full object-cover" />
                                    <span className="absolute -top-1 -right-1 grid h-5 w-5 place-items-center rounded-full bg-foreground text-[10px] text-background">
                                        {i.quantity}
                                    </span>
                                </div>
                                <div className="flex-1 text-sm">
                                    <p className="font-medium">{i.product.name}</p>
                                    <p className="text-xs text-muted-foreground">{i.color} · {i.size}</p>
                                </div>
                                <p className="text-sm font-medium">${(i.product.price * i.quantity).toFixed(2)}</p>
                            </li>
                        ))}
                    </ul>

                    <div className="mt-6 border-t border-border pt-4 space-y-2 text-sm">
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Subtotal</span>
                            <span>${subtotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Shipping</span>
                            <span>{shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`}</span>
                        </div>
                        {subtotal < 35 && subtotal > 0 && (
                            <p className="text-xs text-muted-foreground">
                                Add ${(35 - subtotal).toFixed(2)} more for free shipping
                            </p>
                        )}
                        <div className="flex justify-between border-t border-border pt-3 font-semibold text-base">
                            <span>Total</span>
                            <span>${total.toFixed(2)}</span>
                        </div>
                    </div>
                </aside>
            </div>
        </section>
    );
};

export default Checkout;
