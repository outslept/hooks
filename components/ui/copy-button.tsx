"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

const RESET_MS = 1800;

export function useCopy(resetMs = RESET_MS) {
  const [copied, setCopied] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (timer.current) {
        clearTimeout(timer.current);
      }
    };
  }, []);

  const copy = React.useCallback(
    async (text: string) => {
      if (!text) {
        return;
      }
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        // Clipboard access can be denied (insecure context, permissions policy); stay silent.
        return;
      }
      setCopied(true);
      if (timer.current) {
        clearTimeout(timer.current);
      }
      timer.current = setTimeout(() => setCopied(false), resetMs);
    },
    [resetMs],
  );

  return { copied, copy };
}

export interface CopyButtonProps extends Omit<
  React.ComponentPropsWithoutRef<"button">,
  "onClick" | "children"
> {
  /** Read lazily, so the text is taken at click time rather than at render time. */
  getText: () => string;
  /** What is being copied; becomes the accessible name: "Copy <label>". */
  label?: string;
}

export function CopyButton({ getText, label = "text", className, ...props }: CopyButtonProps) {
  const { copied, copy } = useCopy();

  return (
    <>
      <button
        type="button"
        onClick={() => void copy(getText())}
        aria-label={`Copy ${label}`}
        data-copied={copied ? "" : undefined}
        className={cn(
          "grid shrink-0 place-items-center px-3 font-mono text-xs text-muted-foreground outline-none select-none",
          "pointer-hover:hover:bg-accent pointer-hover:hover:text-foreground",
          "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
          "data-copied:text-foreground",
          className,
        )}
        {...props}
      >
        {/* Both words share one grid cell, so the button keeps the width of the longer one. */}
        <span aria-hidden="true" className={cn("col-start-1 row-start-1", copied && "invisible")}>
          copy
        </span>
        <span aria-hidden="true" className={cn("col-start-1 row-start-1", !copied && "invisible")}>
          copied
        </span>
      </button>
      <span role="status" className="sr-only">
        {copied ? "Copied to clipboard" : ""}
      </span>
    </>
  );
}
