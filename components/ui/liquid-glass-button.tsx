import * as React from "react";
import { Slot, Slottable } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export function GlassFilter() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none fixed size-0 opacity-0"
      focusable="false"
    >
      <filter id="liquid-glass-filter">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.009 0.018"
          numOctaves="2"
          seed="8"
          result="noise"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="noise"
          scale="14"
          xChannelSelector="R"
          yChannelSelector="G"
          result="distorted"
        />
        <feGaussianBlur in="distorted" stdDeviation="0.6" />
      </filter>
    </svg>
  );
}

const liquidButtonVariants = cva(
  "group relative isolate inline-flex items-center justify-center overflow-hidden rounded-full border border-blue-500/30 bg-white/5 font-medium text-slate-50 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_16px_40px_rgba(15,23,42,0.28)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-400/60 hover:bg-blue-500/10 hover:shadow-blue-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-background active:translate-y-0 disabled:pointer-events-none disabled:opacity-50 light:bg-slate-950/5 light:text-slate-950",
  {
    variants: {
      size: {
        default: "h-11 px-5 text-sm",
        lg: "h-12 px-6 text-base",
        xl: "h-14 px-7 text-base sm:px-8",
      },
    },
    defaultVariants: {
      size: "default",
    },
  },
);

export interface LiquidButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof liquidButtonVariants> {
  asChild?: boolean;
}

export const LiquidButton = React.forwardRef<HTMLButtonElement, LiquidButtonProps>(
  ({ className, size, asChild = false, children, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";

    return (
      <Comp
        ref={ref}
        className={cn(liquidButtonVariants({ size }), className)}
        {...props}
      >
        <span
          aria-hidden="true"
          className="absolute inset-0 -z-10 opacity-80 [filter:url(#liquid-glass-filter)]"
        >
          <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(96,165,250,0.42),transparent_34%),linear-gradient(135deg,rgba(255,255,255,0.18),rgba(255,255,255,0.04))]" />
        </span>
        <span className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent" />
        <Slottable child={children}>
          {(slottable) => (
            <span className="relative z-10 inline-flex items-center justify-center gap-2">
              {slottable}
            </span>
          )}
        </Slottable>
      </Comp>
    );
  },
);
LiquidButton.displayName = "LiquidButton";

const metalButtonVariants = cva(
  "group relative isolate inline-flex items-center justify-center overflow-hidden rounded-full border font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-background active:translate-y-px disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "border-slate-600/50 bg-[linear-gradient(180deg,rgba(248,250,252,0.12),rgba(15,23,42,0.76))] text-slate-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_14px_34px_rgba(2,6,23,0.28)] hover:border-blue-400/60 hover:text-white light:border-slate-300 light:bg-[linear-gradient(180deg,#ffffff,#e2e8f0)] light:text-slate-950",
        primary:
          "border-blue-400/50 bg-[linear-gradient(180deg,#60a5fa,#2563eb_54%,#1e40af)] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.36),0_16px_36px_rgba(37,99,235,0.24)] hover:border-blue-200 hover:brightness-110",
        ghost:
          "border-slate-700/60 bg-slate-950/20 text-slate-300 hover:border-blue-400/50 hover:text-white light:border-slate-200 light:bg-white light:text-slate-800",
      },
      size: {
        default: "h-11 px-5 text-sm",
        lg: "h-12 px-6 text-base",
        xl: "h-14 px-7 text-base sm:px-8",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface MetalButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof metalButtonVariants> {
  asChild?: boolean;
}

export const MetalButton = React.forwardRef<HTMLButtonElement, MetalButtonProps>(
  ({ className, variant, size, asChild = false, children, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";

    return (
      <Comp
        ref={ref}
        className={cn(metalButtonVariants({ variant, size }), className)}
        {...props}
      >
        <span className="absolute inset-x-5 top-px h-px bg-gradient-to-r from-transparent via-white/70 to-transparent opacity-70" />
        <Slottable child={children}>
          {(slottable) => (
            <span className="relative z-10 inline-flex items-center justify-center gap-2">
              {slottable}
            </span>
          )}
        </Slottable>
      </Comp>
    );
  },
);
MetalButton.displayName = "MetalButton";
