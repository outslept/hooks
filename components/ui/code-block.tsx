"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";
import { CopyButton } from "@/components/ui/copy-button";
import { ScrollArea } from "@/components/ui/scroll-area";

export interface CodeBlockProps extends React.HTMLAttributes<HTMLDivElement> {
  /** File name; replaces the language as the header caption. */
  title?: string;
  lang?: string;
  /** Raw source for the copy button; without it the rendered text is copied. */
  code?: string;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  collapsedHeight?: number;
  showLineNumbers?: boolean;
}

// Hiding a handful of lines behind a toggle is worse than just showing them.
const COLLAPSE_SLACK = 32;

export const CodeBlock = React.forwardRef<HTMLDivElement, CodeBlockProps>(function CodeBlock(
  {
    title,
    lang,
    code,
    collapsible = false,
    defaultCollapsed = true,
    collapsed: controlledCollapsed,
    onCollapsedChange,
    collapsedHeight = 220,
    showLineNumbers = true,
    className,
    children,
    ...props
  },
  forwardedRef,
) {
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const contentRef = React.useRef<HTMLDivElement | null>(null);

  const setRefs = React.useCallback(
    (node: HTMLDivElement | null) => {
      rootRef.current = node;
      if (typeof forwardedRef === "function") {
        forwardedRef(node);
      } else if (forwardedRef) {
        forwardedRef.current = node;
      }
    },
    [forwardedRef],
  );

  const [uncontrolledCollapsed, setUncontrolledCollapsed] =
    React.useState<boolean>(defaultCollapsed);
  const isCollapsed = controlledCollapsed ?? uncontrolledCollapsed;
  const [contentHeight, setContentHeight] = React.useState<number | null>(null);
  const [isOverflowing, setIsOverflowing] = React.useState(false);

  // Content edits resize the observed element, so the observer alone keeps the metrics
  // current; depending on `children` would tear it down on every parent render.
  React.useLayoutEffect(() => {
    const el = contentRef.current;
    if (!el) {
      return;
    }
    const updateMetrics = () => {
      const fullHeight = el.scrollHeight;
      setContentHeight(fullHeight);
      setIsOverflowing(fullHeight > collapsedHeight + COLLAPSE_SLACK);
    };
    updateMetrics();
    const observer = new ResizeObserver(updateMetrics);
    observer.observe(el);
    return () => observer.disconnect();
  }, [collapsedHeight]);

  const toggleCollapsed = React.useCallback(() => {
    const next = !isCollapsed;
    if (next && rootRef.current && rootRef.current.getBoundingClientRect().top < 64) {
      rootRef.current.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "nearest",
      });
    }
    if (controlledCollapsed === undefined) {
      setUncontrolledCollapsed(next);
    }
    onCollapsedChange?.(next);
  }, [isCollapsed, controlledCollapsed, onCollapsedChange]);

  const getText = React.useCallback(
    () => code ?? contentRef.current?.innerText.trim() ?? "",
    [code],
  );

  const canCollapse = collapsible && isOverflowing;
  const clipped = canCollapse && isCollapsed;
  const caption = title ?? lang;

  // Before the first measurement a collapsed block is already clamped, so the server-rendered
  // page does not jump when the client takes over.
  const measured = contentHeight !== null;
  const maxHeight = !collapsible
    ? undefined
    : !measured
      ? isCollapsed
        ? collapsedHeight
        : undefined
      : canCollapse
        ? isCollapsed
          ? collapsedHeight
          : (contentHeight ?? undefined)
        : undefined;

  return (
    <div
      ref={setRefs}
      data-slot="code-block"
      data-lang={lang}
      data-line-numbers={showLineNumbers ? "true" : "false"}
      data-collapsed={clipped ? "true" : "false"}
      className={cn(
        "not-prose flex w-full flex-col overflow-clip rounded-squircle",
        "border border-border bg-code text-foreground",
        className,
      )}
      {...props}
    >
      <div className="flex h-8 shrink-0 items-stretch border-b border-border bg-code-header">
        <div className="flex min-w-0 flex-1 items-center px-3 font-mono text-xs">
          {caption ? (
            <span className={cn("truncate", title ? "text-foreground" : "text-muted-foreground")}>
              {caption}
            </span>
          ) : null}
        </div>
        <CopyButton label="code" getText={getText} className="border-l border-border" />
      </div>

      <div
        style={{ maxHeight }}
        className={cn(
          "relative w-full overflow-hidden",
          canCollapse && [
            "transition-[max-height] ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
            isCollapsed ? "duration-200" : "duration-240",
          ],
        )}
      >
        <ScrollArea
          orientation="horizontal"
          className="w-full"
          viewportClassName="scroll-fade-x overscroll-x-contain"
        >
          <div ref={contentRef} className="w-fit min-w-full px-4 py-3 font-mono text-ui/[22px]">
            {children ?? (
              <pre>
                <code>
                  {(code ?? "").split("\n").map((line, i) => (
                    <span key={i} className="line">
                      {line}
                    </span>
                  ))}
                </code>
              </pre>
            )}
          </div>
        </ScrollArea>
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-code to-transparent",
            "transition-opacity duration-200 motion-reduce:transition-none",
            clipped ? "opacity-100" : "opacity-0",
          )}
        />
      </div>

      {canCollapse ? (
        <button
          type="button"
          onClick={toggleCollapsed}
          aria-expanded={!isCollapsed}
          className={cn(
            "flex h-8 w-full shrink-0 items-center justify-center gap-1.5 border-t border-border bg-code-header",
            "font-mono text-xs text-muted-foreground outline-none select-none",
            "pointer-hover:hover:bg-accent pointer-hover:hover:text-foreground",
            "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
          )}
        >
          {isCollapsed ? "expand" : "collapse"}
          <ChevronDown
            aria-hidden="true"
            className={cn(
              "size-3.5 transition-transform duration-200 motion-reduce:transition-none",
              !isCollapsed && "rotate-180",
            )}
          />
        </button>
      ) : null}
    </div>
  );
});
