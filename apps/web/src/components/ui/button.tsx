import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "group inline-flex items-center justify-center gap-2.5 whitespace-nowrap rounded-[10px] text-[14.5px] leading-none font-semibold tracking-[-0.005em] border cursor-pointer transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-[var(--or)] focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "bg-[#282914] text-[#f2f2f2] border-[#282914] shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_8px_20px_-10px_rgba(40,41,20,0.48)] hover:-translate-y-[1px] hover:bg-[#35361b] hover:border-[#35361b] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_12px_24px_-10px_rgba(40,41,20,0.58)]",
        secondary:
          "bg-white text-[#282914] border-[rgba(40,41,20,0.18)] shadow-[0_2px_8px_-4px_rgba(40,41,20,0.09)] hover:-translate-y-[1px] hover:border-[#282914] hover:shadow-[0_8px_18px_-10px_rgba(40,41,20,0.18)]",
        inverted:
          "bg-[#f2f2f2] text-[#282914] border-[#f2f2f2] shadow-[0_10px_24px_-12px_rgba(0,0,0,0.5)] hover:-translate-y-[1px] hover:bg-white hover:border-white",
        outline:
          "bg-transparent text-[#f2f2f2] border-[rgba(242,242,242,0.22)] hover:border-[#f2f2f2] hover:bg-[rgba(242,242,242,0.08)]",
        ghost:
          "border-transparent bg-transparent text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--pill)]",
      },
      size: {
        default: "px-6 py-[13px]",
        sm: "px-[18px] py-[10px] text-[13.5px]",
        xs: "px-[15px] py-[9px] text-[12px] font-mono uppercase tracking-[0.04em]",
        icon: "size-10 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
