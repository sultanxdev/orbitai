import * as React from "react";
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { cn } from "@/lib/utils";

const Accordion = AccordionPrimitive.Root;

const AccordionItem = React.forwardRef<
  React.ComponentRef<typeof AccordionPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Item>
>(({ className, ...props }, ref) => (
  <AccordionPrimitive.Item
    ref={ref}
    className={cn(
      "group relative border-b border-[var(--line)] last:border-b-0 transition-colors duration-200 before:absolute before:inset-y-0 before:left-0 before:w-[3px] before:bg-[var(--or)] before:opacity-0 before:transition-opacity before:duration-200 data-[state=open]:before:opacity-100",
      className
    )}
    {...props}
  />
));
AccordionItem.displayName = "AccordionItem";

const AccordionTrigger = React.forwardRef<
  React.ComponentRef<typeof AccordionPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Trigger>
>(({ className, children, ...props }, ref) => (
  <AccordionPrimitive.Header className="m-0 flex">
    <AccordionPrimitive.Trigger
      ref={ref}
      className={cn(
        "flex w-full cursor-pointer items-center justify-between gap-4 border-0 bg-transparent px-6 py-5 max-sm:px-4 max-sm:py-[18px] text-left font-sans text-[1rem] leading-[1.35] font-semibold tracking-[-0.01em] text-[var(--ink)] transition-colors duration-150 hover:bg-[rgba(40,41,20,0.025)] [&[data-state=open]_.faq-ico]:rotate-45 [&[data-state=open]_.faq-ico]:bg-[var(--or-soft)] [&[data-state=open]_.faq-ico]:border-[rgba(255,90,31,0.4)] [&[data-state=open]_.faq-ico]:text-[var(--or)]",
        className
      )}
      {...props}
    >
      {children}
      <span
        aria-hidden="true"
        className="faq-ico grid size-7 shrink-0 place-items-center rounded-full border border-[var(--line)] bg-[var(--bg)] font-sans text-[18px] font-normal leading-none text-[var(--ink)] transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]"
      >
        +
      </span>
    </AccordionPrimitive.Trigger>
  </AccordionPrimitive.Header>
));
AccordionTrigger.displayName = AccordionPrimitive.Trigger.displayName;

const AccordionContent = React.forwardRef<
  React.ComponentRef<typeof AccordionPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Content>
>(({ className, children, ...props }, ref) => (
  <AccordionPrimitive.Content
    ref={ref}
    forceMount
    className={cn(
      "grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] data-[state=closed]:grid-rows-[0fr] data-[state=open]:grid-rows-[1fr]",
      className
    )}
    {...props}
  >
    <div className="overflow-hidden">
      <div className="px-6 pb-[22px] pl-[54px] max-sm:px-4 max-sm:pb-[18px] max-sm:pl-4 text-[15px] leading-[1.6] text-[var(--muted)]">
        {children}
      </div>
    </div>
  </AccordionPrimitive.Content>
));
AccordionContent.displayName = AccordionPrimitive.Content.displayName;

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };
