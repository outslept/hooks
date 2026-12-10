import type { ComponentProps } from "react";

// The mark is cropped to its own bounds, so the size comes from the class alone. It paints with
// currentColor and therefore follows the text color in both themes.
export function Logo(props: ComponentProps<"svg">) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="14 14 39 39"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M35.62 45.52A14 14 0 1 1 45.52 35.62"
        fill="none"
        stroke="currentColor"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <circle cx="47.5" cy="47.5" r="4.5" fill="currentColor" />
    </svg>
  );
}
