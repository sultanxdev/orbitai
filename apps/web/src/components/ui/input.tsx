import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, invalid, ...props }, ref) => {
    return (
      <input
        type={type}
        ref={ref}
        aria-invalid={invalid || undefined}
        className={cn(
          "w-full rounded-[10px] border border-[rgba(242,242,242,0.22)] bg-[rgba(242,242,242,0.05)] px-3.5 py-3 text-[14.5px] font-sans text-[#f2f2f2] placeholder:text-[rgba(242,242,242,0.38)] transition-all duration-200 focus:outline-none focus:border-[var(--or)] focus:bg-[rgba(242,242,242,0.08)] focus:shadow-[0_0_0_3px_rgba(255,90,31,0.24)]",
          invalid &&
            "border-[var(--err)]! shadow-[0_0_0_3px_rgba(255,107,74,0.22)]!",
          className
        )}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };
