import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type DocHeadingProps = ComponentProps<"h3"> & { as: "h3" | "h4" };

export function DocHeading({ as: Tag, id, className, children, ...props }: DocHeadingProps) {
  // Headings without an id (hand-written HTML) have nothing to link to.
  if (!id) {
    return (
      <Tag className={className} {...props}>
        {children}
      </Tag>
    );
  }

  return (
    <Tag id={id} className={cn("scroll-mt-(--doc-page-top)", className)} {...props}>
      <a
        href={`#${id}`}
        className="underline-offset-[0.3em] hover:underline hover:decoration-[color:var(--surface-link)] focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
      >
        {children}
      </a>
    </Tag>
  );
}

export function DocTable({ className, ...props }: ComponentProps<"table">) {
  return (
    // A scrollable region must be focusable, otherwise keyboard users cannot reach wide tables.
    <div
      role="region"
      aria-label="Table"
      tabIndex={0}
      className="my-6 overflow-x-auto border border-border focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none focus-visible:ring-inset"
    >
      <table
        className={cn(
          "w-full border-collapse text-left text-xs [&_td]:px-3 [&_td]:py-2 [&_td]:align-top [&_tbody_tr+tr_td]:border-t [&_tbody_tr+tr_td]:border-border [&_th]:border-b [&_th]:border-border [&_th]:bg-muted [&_th]:px-3 [&_th]:py-2 [&_th]:font-bold [&_th]:whitespace-nowrap [&_th]:lowercase",
          className,
        )}
        {...props}
      />
    </div>
  );
}
