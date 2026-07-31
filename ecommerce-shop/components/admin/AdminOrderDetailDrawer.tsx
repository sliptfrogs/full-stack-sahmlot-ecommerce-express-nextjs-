"use client";

import { X, ShoppingBag, User, Mail, Phone, MapPin, Package, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { StoreOrder } from "@/lib/store";
import { CustomSelect } from "@/components/ui/custom-select";

interface AdminOrderDetailDrawerProps {
  order: StoreOrder | null;
  onClose: () => void;
  onUpdateOrderStatus: (orderId: string, status: string) => void;
}

export const AdminOrderDetailDrawer = ({
  order,
  onClose,
  onUpdateOrderStatus,
}: AdminOrderDetailDrawerProps) => {
  if (!order) return null;

  const STATUS_OPTIONS = [
    { value: "pending", label: "Pending" },
    { value: "paid", label: "Paid" },
    { value: "shipped", label: "Shipped" },
    { value: "delivered", label: "Delivered" },
    { value: "cancelled", label: "Cancelled" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs animate-in fade-in duration-150 select-none font-sans antialiased">
      {/* Square Architectural Drawer Container */}
      <div className="w-full max-w-lg h-full bg-card text-card-foreground border-l border-border/80 shadow-2xl flex flex-col animate-in slide-in-from-right duration-200">
        {/* Top Header */}
        <div className="p-4 px-6 border-b border-border/80 flex items-center justify-between bg-secondary/30">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-none bg-secondary border border-border/80 flex items-center justify-center text-foreground shrink-0">
              <ShoppingBag className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-serif font-extrabold uppercase text-foreground">ORDER #{order.id}</h2>
              <p className="text-[10px] font-mono text-muted-foreground uppercase">
                PLACED ON {new Date(order.createdAt).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "numeric" })}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-none text-muted-foreground hover:text-foreground hover:bg-secondary transition cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 text-xs">
          {/* Status Update Control */}
          <div className="p-4 rounded-none bg-secondary/30 border border-border/80 flex items-center justify-between gap-4">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-muted-foreground">FULFILLMENT STATUS</span>
            <CustomSelect
              options={STATUS_OPTIONS}
              value={order.status.toLowerCase()}
              onChange={(val) => onUpdateOrderStatus(order.id, val)}
              size="sm"
              triggerClassName="h-8 rounded-none font-mono font-bold"
            />
          </div>

          {/* Customer & Shipping Info */}
          <div className="space-y-2">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-foreground flex items-center gap-1.5">
              <User className="h-3.5 w-3.5 text-muted-foreground" /> CUSTOMER & SHIPPING DESTINATION
            </h3>

            <div className="p-4 rounded-none bg-background border border-border/80 space-y-2 text-foreground">
              <div className="font-bold text-foreground text-xs uppercase tracking-tight">
                {order.delivery.firstName} {order.delivery.lastName}
              </div>
              <div className="flex items-center gap-2 text-muted-foreground font-mono text-xs">
                <Mail className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                <span>{order.contact.email}</span>
              </div>
              {order.contact.phone && (
                <div className="flex items-center gap-2 text-muted-foreground font-mono text-xs">
                  <Phone className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  <span>{order.contact.phone}</span>
                </div>
              )}
              {order.delivery.address && (
                <div className="flex items-start gap-2 text-muted-foreground font-mono text-xs pt-2 border-t border-border/60">
                  <MapPin className="h-3.5 w-3.5 text-muted-foreground shrink-0 mt-0.5" />
                  <span>
                    {order.delivery.address}, {order.delivery.city} {order.delivery.postalCode}, {order.delivery.country}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Line Items List */}
          <div className="space-y-2">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-foreground flex items-center gap-1.5">
              <Package className="h-3.5 w-3.5 text-muted-foreground" /> PURCHASED ITEMS ({order.items.length})
            </h3>

            <div className="p-4 rounded-none bg-background border border-border/80 divide-y divide-border/40">
              {order.items.map((item, idx) => (
                <div key={idx} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-foreground uppercase tracking-tight text-xs">{item.productName}</p>
                    <p className="text-[10px] font-mono text-muted-foreground mt-0.5">
                      SIZE: {item.size} · COLOR: {item.color} · QTY: {item.quantity}
                    </p>
                  </div>
                  <span className="font-mono font-bold text-foreground text-xs">
                    ${(item.unitPrice * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Total Breakdown */}
          <div className="p-4 rounded-none bg-secondary/20 border border-border/80 space-y-2 text-foreground font-mono text-xs">
            <div className="flex justify-between text-muted-foreground">
              <span>SUBTOTAL</span>
              <span className="font-bold text-foreground">${order.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>SHIPPING</span>
              <span className="font-bold text-foreground">FREE EXPRESS</span>
            </div>
            <div className="flex justify-between text-xs font-bold text-foreground pt-2.5 border-t border-border/80">
              <span>TOTAL PAID</span>
              <span className="text-sm font-serif">${order.total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 px-6 border-t border-border/80 flex items-center justify-end bg-secondary/30">
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            className="h-9 rounded-none text-xs font-bold uppercase tracking-wider border-border/80 px-6 cursor-pointer"
          >
            Close Drawer
          </Button>
        </div>
      </div>
    </div>
  );
};
