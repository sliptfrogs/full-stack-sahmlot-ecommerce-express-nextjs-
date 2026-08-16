"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, AlertCircle, Info, XCircle, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type ToastType = "success" | "error" | "info" | "warning";

export interface ToastItem {
  id: string;
  title?: string;
  message: string;
  type?: ToastType;
  duration?: number; // duration in ms, default 4000ms (4 seconds)
}

let toastListeners: Array<(toasts: ToastItem[]) => void> = [];
let toastQueue: ToastItem[] = [];

function notifyListeners() {
  toastListeners.forEach((listener) => listener([...toastQueue]));
}

export const customToast = {
  show: (msg: string | { title?: string; message: string; type?: ToastType; duration?: number }) => {
    const id = Math.random().toString(36).substring(2, 9);
    const item: ToastItem =
      typeof msg === "string"
        ? { id, message: msg, type: "success", duration: 4000 }
        : { id, title: msg.title, message: msg.message, type: msg.type || "success", duration: msg.duration || 4000 };

    toastQueue = [item, ...toastQueue.slice(0, 4)];
    notifyListeners();
  },
  success: (message: string, title?: string) => customToast.show({ message, title, type: "success" }),
  error: (message: string, title?: string) => customToast.show({ message, title, type: "error" }),
  info: (message: string, title?: string) => customToast.show({ message, title, type: "info" }),
  warning: (message: string, title?: string) => customToast.show({ message, title, type: "warning" }),
  dismiss: (id: string) => {
    toastQueue = toastQueue.filter((t) => t.id !== id);
    notifyListeners();
  },
};

export function CustomToaster() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    const listener = (newToasts: ToastItem[]) => setToasts(newToasts);
    toastListeners.push(listener);
    return () => {
      toastListeners = toastListeners.filter((l) => l !== listener);
    };
  }, []);

  return (
    <div className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none select-none">
      <AnimatePresence>
        {toasts.map((t) => (
          <ToastCard key={t.id} toast={t} onDismiss={() => customToast.dismiss(t.id)} />
        ))}
      </AnimatePresence>
    </div>
  );
}

function ToastCard({ toast, onDismiss }: { toast: ToastItem; onDismiss: () => void }) {
  const duration = toast.duration || 4000;
  const type = toast.type || "success";

  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss();
    }, duration);
    return () => clearTimeout(timer);
  }, [duration, onDismiss]);

  const icons = {
    success: <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />,
    error: <XCircle className="h-4 w-4 text-rose-500 shrink-0" />,
    info: <Info className="h-4 w-4 text-sky-500 shrink-0" />,
    warning: <AlertCircle className="h-4 w-4 text-amber-500 shrink-0" />,
  };

  const lineColors = {
    success: "bg-emerald-500",
    error: "bg-rose-500",
    info: "bg-sky-500",
    warning: "bg-amber-500",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 50, scale: 0.9 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="pointer-events-auto relative w-full bg-card text-card-foreground border border-border/80 rounded-none shadow-2xl overflow-hidden"
    >
      {/* Toast Content Container */}
      <div className="p-4 flex items-start gap-3">
        {icons[type]}

        <div className="flex-1 min-w-0 pr-2">
          {toast.title && (
            <h4 className="font-serif font-extrabold text-xs uppercase tracking-wider text-foreground mb-0.5">
              {toast.title}
            </h4>
          )}
          <p className="font-mono text-xs text-muted-foreground leading-snug uppercase tracking-tight">
            {toast.message}
          </p>
        </div>

        <button
          onClick={onDismiss}
          className="p-1 text-muted-foreground hover:text-foreground transition cursor-pointer shrink-0"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* ── Shrinking Line Border Progress Bar ──────────────────────────────── */}
      <div className="w-full h-1 bg-secondary/60 relative overflow-hidden">
        <motion.div
          initial={{ width: "100%" }}
          animate={{ width: "0%" }}
          transition={{ duration: duration / 1000, ease: "linear" }}
          className={cn("h-full", lineColors[type])}
        />
      </div>
    </motion.div>
  );
}
