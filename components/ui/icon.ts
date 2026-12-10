import type { ComponentType } from "react";

/**
 * Icon component accepted by UI primitives. `aria-hidden` is part of the contract
 * because primitives mark their icon slots as decorative.
 */
export type IconComponent = ComponentType<{
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
}>;
