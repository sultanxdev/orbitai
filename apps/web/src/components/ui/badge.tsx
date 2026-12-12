import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex w-fit items-center gap-1.5 rounded-full font-mono uppercase leading-none transition-colors",
  {
    variants: {
      variant: {
        tag: "bg-[var(--tag)] text-[#282914] px-2.5 py-1.5 text-[11px] font-medium tracking-[0.05em]",
        pill: "bg-[var(--pill)] text-[var(--muted)] px-2 py-1 text-[10px] font-medium tracking-[0.05em]",
        cohort:
          "bg-[rgba(201,200,169,0.14)] text-[var(--tag)] border border-[rgba(201,200,169,0.26)] px-2.5 py-1.5 text-[10.5px] font-medium tracking-[0.06em]",
        darkOutline:
          "bg-[rgba(242,242,242,0.06)] text-[var(--tag)] border border-[rgba(242,242,242,0.14)] px-3 py-1.5 text-[11px] font-medium tracking-[0.07em]",
      },
    },
    defaultVariants: {
      variant: "tag",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
