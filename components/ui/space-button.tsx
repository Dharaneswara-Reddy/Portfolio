import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * Restrained, instrument-panel buttons: a hairline border and a fill that
 * sweeps in on hover. The sweep is an animated background-size rather than a
 * pseudo-element or extra node, so `asChild` can still pass a single link
 * through to Radix's Slot.
 */
const spaceButton = cva(
  [
    "group relative inline-flex items-center justify-center gap-2.5 whitespace-nowrap rounded-full font-medium",
    "bg-gradient-to-r bg-[length:0%_100%] bg-left bg-no-repeat",
    "transition-[background-size,color,border-color] duration-500 ease-out hover:bg-[length:100%_100%]",
    "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-sky-400/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#03050f]",
    "disabled:pointer-events-none disabled:opacity-50",
  ],
  {
    variants: {
      variant: {
        primary:
          "border border-sky-400/45 from-sky-400/20 via-indigo-400/12 to-transparent text-sky-100 hover:border-sky-300/80 hover:text-white",
        outline:
          "border border-slate-100/15 from-slate-100/10 via-slate-100/5 to-transparent text-slate-300 hover:border-slate-100/35 hover:text-slate-50",
        ghost:
          "from-sky-400/12 via-transparent to-transparent text-slate-400 hover:text-sky-200",
      },
      size: {
        sm: "px-4 py-2 text-[0.72rem]",
        md: "px-6 py-3 text-[0.8rem]",
        lg: "px-7 py-3.5 text-[0.84rem]",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export interface SpaceButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof spaceButton> {
  asChild?: boolean;
}

export function SpaceButton({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: SpaceButtonProps) {
  const Component = asChild ? Slot : "button";
  return <Component className={cn(spaceButton({ variant, size }), className)} {...props} />;
}
