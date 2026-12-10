"use client";

import * as React from "react";
import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";

import { useSize } from "@/context/size-context";
import type { SizeStep } from "@/context/size-context";
import { cn } from "@/lib/cn";

const badgeVariants = cva(
  [
    "inline-flex w-fit shrink-0 items-center justify-center whitespace-nowrap font-medium select-none",
    "transition-[background-color,color,border-color,box-shadow] duration-150 ease-snappy",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground",
        secondary: "bg-muted text-foreground ring-1 ring-inset ring-border",
        outline: "bg-transparent text-foreground ring-1 ring-inset ring-border",
        code: "font-mono bg-subtle text-foreground ring-1 ring-inset ring-border",
        accent: "bg-accent text-link ring-1 ring-inset ring-link/25",
        destructive: "bg-destructive/10 text-destructive ring-1 ring-inset ring-destructive/20",
        warning: "bg-warning/10 text-warning-text ring-1 ring-inset ring-warning/25",
      },
      size: {
        default: "h-5 gap-1 px-1.5 text-xs [&_svg:not([class*='size-'])]:size-3",
        compact: "h-4.5 gap-1 px-1.25 text-2xs [&_svg:not([class*='size-'])]:size-2.5",
      },
    },
    defaultVariants: {
      variant: "secondary",
      size: "default",
    },
  },
);

export interface BadgeProps
  extends React.ComponentPropsWithoutRef<"span">, VariantProps<typeof badgeVariants> {
  size?: SizeStep;
}

const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant, size: sizeProp, ...props }, forwardedRef) => {
    const { size } = useSize(sizeProp);

    return (
      <span
        ref={forwardedRef}
        data-slot="badge"
        data-variant={variant}
        data-size={size}
        className={cn(badgeVariants({ variant, size }), className)}
        {...props}
      />
    );
  },
);
Badge.displayName = "Badge";

export { Badge, badgeVariants };
