"use client";

import { useState, useRef, useEffect, ReactNode } from "react";
import { ChevronDown, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string | number;
  label: ReactNode;
}

interface CustomSelectProps {
  options: SelectOption[];
  value: string | number;
  onChange: (value: any) => void;
  placeholder?: string;
  className?: string;
  triggerClassName?: string;
  dropdownClassName?: string;
  size?: "sm" | "md";
  direction?: "down" | "up";
}

export function CustomSelect({
  options,
  value,
  onChange,
  placeholder = "Select option...",
  className,
  triggerClassName,
  dropdownClassName,
  size = "md",
  direction = "down",
}: CustomSelectProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((o) => String(o.value) === String(value));

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleEscape);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  const isUp = direction === "up";

  return (
    <div ref={containerRef} className={cn("relative inline-block w-full text-left select-none", className)}>
      {/* Square Trigger Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "w-full inline-flex items-center justify-between gap-2.5 rounded-none border border-border/80 bg-background px-3.5 text-xs font-mono font-bold uppercase tracking-wider text-foreground shadow-2xs hover:bg-secondary focus:outline-none focus:border-foreground transition-all cursor-pointer",
          size === "sm" ? "h-8 py-1 px-3 text-[10px]" : "min-h-10 py-2",
          open && "border-foreground bg-secondary/50",
          triggerClassName
        )}
      >
        <div className="flex-1 text-left truncate">
          {selectedOption ? selectedOption.label : placeholder}
        </div>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 text-muted-foreground shrink-0 transition-transform duration-200",
            open && "rotate-180 text-foreground"
          )}
        />
      </button>

      {/* Square Animated Dropdown Menu Box */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={isUp ? { opacity: 0, y: 4 } : { opacity: 0, y: -4 }}
            animate={isUp ? { opacity: 1, y: -2 } : { opacity: 1, y: 2 }}
            exit={isUp ? { opacity: 0, y: 4 } : { opacity: 0, y: -4 }}
            transition={{ duration: 0.12, ease: "easeOut" }}
            className={cn(
              "absolute left-0 z-[100] min-w-[170px] max-h-56 w-full overflow-y-auto rounded-none border border-border/80 bg-popover text-popover-foreground shadow-2xl p-1 scrollbar-thin focus:outline-none",
              isUp ? "bottom-full mb-1" : "top-full mt-1",
              dropdownClassName
            )}
          >
            {options.map((opt) => {
              const isSelected = String(opt.value) === String(value);
              return (
                <button
                  key={String(opt.value)}
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={cn(
                    "w-full flex items-center justify-between gap-2 px-3 py-2 text-[11px] font-mono font-bold uppercase tracking-wider rounded-none transition-colors text-left cursor-pointer",
                    isSelected
                      ? "bg-foreground text-background"
                      : "text-foreground hover:bg-secondary"
                  )}
                >
                  <div className="flex-1 min-w-0">{opt.label}</div>
                  {isSelected && <Check className="h-3.5 w-3.5 shrink-0" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
