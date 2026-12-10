"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ComponentProps, ReactNode, RefObject } from "react";
import { cn } from "@/lib/cn";

const LABEL_CLASS = "font-mono text-2xs font-bold text-muted-foreground lowercase";

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function getScrollBehavior(): ScrollBehavior {
  return prefersReducedMotion() ? "auto" : "smooth";
}

/** Flashes the node's opacity whenever `trigger` changes (never on mount). */
export function usePulse<T extends HTMLElement>(ref: RefObject<T | null>, trigger: unknown): void {
  const previous = useRef(trigger);

  useEffect(() => {
    // Comparing with the last seen value, instead of an "is first render" flag, keeps the
    // StrictMode double effect run from flashing on mount.
    if (Object.is(previous.current, trigger)) {
      return;
    }
    previous.current = trigger;

    const node = ref.current;
    if (!node || prefersReducedMotion()) {
      return;
    }

    const animation = node.animate([{ opacity: 0.4 }, { opacity: 1 }], {
      duration: 200,
      easing: "ease-out",
    });
    return () => animation.cancel();
  }, [ref, trigger]);
}

/** Drives a `DemoMeter` fill with the Web Animations API. */
export function useMeterAnimation() {
  const fillRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<Animation | null>(null);

  const cancel = useCallback(() => {
    animationRef.current?.cancel();
    animationRef.current = null;
  }, []);

  const play = useCallback(
    (from: number, to: number, duration: number, options: { hold?: boolean } = {}) => {
      cancel();
      const fill = fillRef.current;
      if (!fill || prefersReducedMotion()) {
        return;
      }

      animationRef.current = fill.animate(
        [{ transform: `scaleX(${from})` }, { transform: `scaleX(${to})` }],
        // `hold` keeps the last frame until cancel(), so the bar cannot snap back
        // between the animation end and the state update that follows it.
        { duration, easing: "linear", fill: options.hold ? "forwards" : "none" },
      );
    },
    [cancel],
  );

  useEffect(() => cancel, [cancel]);

  return { fillRef, play, cancel };
}

export function DemoLabel({ className, ...props }: ComponentProps<"span">) {
  return <span className={cn(LABEL_CLASS, className)} {...props} />;
}

export function DemoPanel({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("border border-border bg-subtle p-3", className)} {...props} />;
}

const CORNERS = [
  "-top-px -left-px border-t-2 border-l-2",
  "-top-px -right-px border-t-2 border-r-2",
  "-bottom-px -left-px border-b-2 border-l-2",
  "-bottom-px -right-px border-b-2 border-r-2",
] as const;

interface DemoScreenProps extends ComponentProps<"div"> {
  active?: boolean;
  corners?: boolean;
}

export function DemoScreen({
  active = false,
  corners = false,
  className,
  children,
  ...props
}: DemoScreenProps) {
  return (
    <div
      data-active={active ? "" : undefined}
      className={cn(
        "relative border bg-subtle outline-none transition-colors duration-150 motion-reduce:transition-none",
        "focus-visible:ring-2 focus-visible:ring-ring",
        active ? "border-link" : "border-border",
        className,
      )}
      {...props}
    >
      {corners &&
        CORNERS.map((position) => (
          <span
            key={position}
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute size-2 transition-colors duration-150 motion-reduce:transition-none",
              active ? "border-link" : "border-border-hover",
              position,
            )}
          />
        ))}
      {children}
    </div>
  );
}

interface DemoReadoutProps extends Omit<ComponentProps<"div">, "children"> {
  value: ReactNode;
  caption?: ReactNode;
  badge?: ReactNode;
  live?: boolean;
}

export function DemoReadout({
  value,
  caption,
  badge,
  live = false,
  className,
  ...props
}: DemoReadoutProps) {
  return (
    <div
      role={live ? "status" : undefined}
      className={cn(
        "flex flex-col items-center gap-1 py-2 text-center font-mono tabular-nums",
        className,
      )}
      {...props}
    >
      <div className="flex items-center gap-2">
        <span className="text-lg font-semibold tracking-tight text-foreground">{value}</span>
        {badge}
      </div>
      {caption ? <span className="text-2xs text-muted-foreground">{caption}</span> : null}
    </div>
  );
}

interface DemoMeterProps {
  /** Fill ratio from 0 to 1. */
  value?: number;
  /** Position of a threshold tick, from 0 to 1. */
  marker?: number;
  fillRef?: RefObject<HTMLDivElement | null>;
  className?: string;
}

/** Decorative bar: the numeric value must always be rendered next to it. */
export function DemoMeter({ value = 0, marker, fillRef, className }: DemoMeterProps) {
  const ratio = Math.min(1, Math.max(0, value));

  return (
    <div
      aria-hidden="true"
      className={cn("relative h-1.5 w-full overflow-hidden bg-border", className)}
    >
      <div
        ref={fillRef}
        className="h-full w-full origin-left bg-mark"
        style={{ transform: `scaleX(${ratio})` }}
      />
      {marker !== undefined && (
        <span
          className="absolute inset-y-0 w-0.5 bg-foreground"
          style={{ left: `${marker * 100}%` }}
        />
      )}
    </div>
  );
}

// oxlint-disable-next-line quality/no-known-value-widening -- indexed by the runtime number of stats
const STAT_COLUMNS: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-3",
};

interface DemoStat {
  label: string;
  value: ReactNode;
}

export function DemoStats({ items }: { items: ReadonlyArray<DemoStat> }) {
  return (
    <dl
      className={cn(
        "grid divide-x divide-border border-t border-border bg-subtle",
        STAT_COLUMNS[items.length],
      )}
    >
      {items.map((item) => (
        <div key={item.label} className="flex min-w-0 flex-col gap-0.5 px-4 py-2.5">
          <dt className={LABEL_CLASS}>{item.label}</dt>
          <dd className="truncate font-mono text-xs font-semibold tabular-nums text-foreground">
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

interface DemoChipProps extends Omit<ComponentProps<"button">, "type"> {
  pressed: boolean;
}

export function DemoChip({ pressed, className, ...props }: DemoChipProps) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      className={cn(
        "inline-flex h-7 min-w-0 items-center justify-center gap-1 border px-2 font-mono text-2xs outline-none",
        "transition-colors duration-150 motion-reduce:transition-none",
        "focus-visible:border-border-focus focus-visible:ring-2 focus-visible:ring-ring",
        "disabled:pointer-events-none disabled:opacity-50",
        pressed
          ? "border-transparent bg-mark font-semibold text-mark-foreground"
          : "border-border bg-control text-muted-foreground pointer-hover:hover:bg-accent pointer-hover:hover:text-foreground",
        className,
      )}
      {...props}
    />
  );
}

export interface DemoSegmentedOption<T> {
  label: ReactNode;
  value: T;
  /** Needed only when `String(value)` is not unique, e.g. for object values. */
  id?: string;
  disabled?: boolean;
}

interface DemoSegmentedProps<T> {
  /** Accessible name; also rendered as a visible label when `showLabel` is set. */
  label: string;
  options: ReadonlyArray<DemoSegmentedOption<T>>;
  value: T;
  onChange: (value: T) => void;
  showLabel?: boolean;
  fill?: boolean;
  disabled?: boolean;
  /** Keeps focus where it was, for demos that react to focus or selection changes. */
  keepFocus?: boolean;
  className?: string;
}

export function DemoSegmented<T>({
  label,
  options,
  value,
  onChange,
  showLabel = false,
  fill = false,
  disabled = false,
  keepFocus = false,
  className,
}: DemoSegmentedProps<T>) {
  const group = (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "inline-flex border border-border bg-control",
        fill && (showLabel ? "min-w-0 flex-1" : "w-full"),
        !showLabel && !fill && "self-start",
        !showLabel && className,
      )}
    >
      {options.map((option) => {
        const selected = Object.is(option.value, value);
        return (
          <button
            key={option.id ?? String(option.value)}
            type="button"
            aria-pressed={selected}
            disabled={disabled || option.disabled}
            // mousedown (not pointerdown) is what moves focus, so that is the one to cancel.
            onMouseDown={keepFocus ? (event) => event.preventDefault() : undefined}
            onClick={() => onChange(option.value)}
            className={cn(
              "inline-flex h-7 min-w-0 items-center justify-center border-l border-border px-2 font-mono text-2xs tabular-nums outline-none first:border-l-0",
              "transition-colors duration-150 motion-reduce:transition-none",
              "focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
              "disabled:pointer-events-none disabled:opacity-50",
              fill && "flex-1",
              selected
                ? "bg-mark font-semibold text-mark-foreground"
                : "text-muted-foreground pointer-hover:hover:bg-accent pointer-hover:hover:text-foreground",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );

  if (!showLabel) {
    return group;
  }

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <DemoLabel>{label}</DemoLabel>
      {group}
    </div>
  );
}

/** True for `duration` ms after `trigger` last changed; never true on mount. */
export function useRecentChange(trigger: unknown, duration = 160): boolean {
  const [recent, setRecent] = useState(false);
  const previous = useRef(trigger);
  useEffect(() => {
    // Same comparison as `usePulse`: robust against the StrictMode double effect run.
    if (Object.is(previous.current, trigger)) {
      return;
    }
    previous.current = trigger;
    setRecent(true);
    const id = window.setTimeout(() => setRecent(false), duration);
    return () => window.clearTimeout(id);
  }, [trigger, duration]);
  return recent;
}

export function DemoRange({ className, ...props }: Omit<ComponentProps<"input">, "type">) {
  return (
    <input
      type="range"
      className={cn(
        "h-7 w-full cursor-pointer appearance-none bg-transparent outline-none",
        "focus-visible:ring-2 focus-visible:ring-ring",
        "disabled:pointer-events-none disabled:opacity-50",
        "[&::-webkit-slider-runnable-track]:h-1.5 [&::-webkit-slider-runnable-track]:bg-border",
        "[&::-webkit-slider-thumb]:-mt-1 [&::-webkit-slider-thumb]:size-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-none [&::-webkit-slider-thumb]:border [&::-webkit-slider-thumb]:border-foreground [&::-webkit-slider-thumb]:bg-mark",
        "[&::-moz-range-track]:h-1.5 [&::-moz-range-track]:bg-border",
        "[&::-moz-range-thumb]:size-3.5 [&::-moz-range-thumb]:rounded-none [&::-moz-range-thumb]:border [&::-moz-range-thumb]:border-foreground [&::-moz-range-thumb]:bg-mark",
        className,
      )}
      {...props}
    />
  );
}

export function DemoTextarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(
        "block w-full resize-none border border-border bg-control px-2.5 py-1.5 font-mono text-xs leading-relaxed text-foreground outline-none",
        "placeholder:text-muted-foreground",
        "focus-visible:border-border-focus focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
      {...props}
    />
  );
}
