"use client";
import * as React from "react";
import { Collapsible as BaseCollapsible } from "@base-ui/react/collapsible";
import { cn } from "@/lib/cn";
import { useSize } from "@/context/size-context";
import type { SizeStep } from "@/context/size-context";
import type { IconComponent } from "@/components/ui/icon";

export type StepStatus = "complete" | "active" | "pending";

interface StepsContextValue {
  size: SizeStep;
}

const StepsContext = React.createContext<StepsContextValue>({ size: "default" });

function useStepsContext() {
  return React.useContext(StepsContext);
}

function isComponentType(icon: unknown): icon is IconComponent {
  if (typeof icon === "function") {
    return true;
  }
  if (typeof icon === "object" && icon !== null && "$$typeof" in icon) {
    const typeofSymbol = (icon as { $$typeof?: symbol }).$$typeof;
    return (
      typeofSymbol === Symbol.for("react.forward_ref") || typeofSymbol === Symbol.for("react.memo")
    );
  }
  return false;
}

function renderStepIcon(icon: IconComponent | React.ReactNode, size: SizeStep): React.ReactNode {
  if (isComponentType(icon)) {
    const Icon = icon;
    return <Icon className={cn("shrink-0", size === "compact" ? "size-3.5" : "size-4")} />;
  }
  return icon;
}

export interface StepsProps {
  size?: SizeStep;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  children: React.ReactNode;
}

export const Steps = React.forwardRef<HTMLDivElement, StepsProps>(function Steps(
  { size: sizeProp, defaultOpen = true, open: controlledOpen, onOpenChange, className, children },
  forwardedRef,
) {
  const { size } = useSize(sizeProp);
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const isOpen = controlledOpen ?? uncontrolledOpen;

  const handleOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      if (controlledOpen === undefined) {
        setUncontrolledOpen(nextOpen);
      }
      onOpenChange?.(nextOpen);
    },
    [controlledOpen, onOpenChange],
  );

  const ctx = React.useMemo<StepsContextValue>(() => ({ size }), [size]);

  let headerNode: React.ReactNode = null;
  const stepNodes: Array<React.ReactNode> = [];
  for (const child of React.Children.toArray(children)) {
    if (React.isValidElement(child) && child.type === StepsHeader && !headerNode) {
      headerNode = child;
      continue;
    }
    stepNodes.push(child);
  }

  const list = (
    <div role="list" className="flex flex-col">
      {stepNodes}
    </div>
  );

  return (
    <StepsContext.Provider value={ctx}>
      <BaseCollapsible.Root
        ref={forwardedRef}
        open={isOpen}
        onOpenChange={handleOpenChange}
        data-slot="steps"
        data-size={size}
        className={cn("flex w-full flex-col [counter-reset:step]", className)}
      >
        {headerNode}
        {headerNode ? (
          <BaseCollapsible.Panel
            keepMounted
            data-slot="steps-panel"
            className={cn(
              "overflow-hidden transition-[height,opacity] duration-220 ease-out",
              "h-[var(--collapsible-panel-height)] opacity-100",
              "data-[starting-style]:h-0 data-[starting-style]:opacity-0",
              "data-[ending-style]:h-0 data-[ending-style]:opacity-0",
              "motion-reduce:transition-none",
            )}
          >
            <div className="pt-2">{list}</div>
          </BaseCollapsible.Panel>
        ) : (
          list
        )}
      </BaseCollapsible.Root>
    </StepsContext.Provider>
  );
});

export interface StepsHeaderProps extends React.ComponentPropsWithoutRef<
  typeof BaseCollapsible.Trigger
> {
  children?: React.ReactNode;
}

export const StepsHeader = React.forwardRef<HTMLButtonElement, StepsHeaderProps>(
  function StepsHeader({ children = "steps", className, ...props }, ref) {
    const { size } = useStepsContext();
    return (
      <BaseCollapsible.Trigger
        ref={ref}
        data-slot="steps-header"
        className={cn(
          "group/steps-header -ml-1.5 inline-flex w-fit items-center gap-1.5 px-1.5 py-0.5 font-bold text-muted-foreground lowercase outline-none select-none",
          "pointer-hover:hover:bg-accent pointer-hover:hover:text-foreground",
          "focus-visible:ring-2 focus-visible:ring-focus",
          size === "compact" ? "text-xs" : "text-ui",
          className,
        )}
        {...props}
      >
        <span aria-hidden="true" className="w-[1ch] text-center">
          <span className="group-data-[panel-open]/steps-header:hidden">+</span>
          <span className="hidden group-data-[panel-open]/steps-header:inline">−</span>
        </span>
        <span>{children}</span>
      </BaseCollapsible.Trigger>
    );
  },
);

export interface StepProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  icon?: IconComponent | React.ReactNode;
  showIcon?: boolean;
  label: React.ReactNode;
  description?: React.ReactNode;
  status?: StepStatus;
  children?: React.ReactNode;
}

export const Step = React.forwardRef<HTMLDivElement, StepProps>(function Step(
  { icon, showIcon = true, label, description, status = "complete", className, children, ...props },
  forwardedRef,
) {
  const { size } = useStepsContext();
  const isPending = status === "pending";
  const isActive = status === "active";
  const textSize = size === "compact" ? "text-xs" : "text-ui";
  const iconNode = showIcon && icon ? renderStepIcon(icon, size) : null;

  const sourceNodes: Array<React.ReactNode> = [];
  const otherNodes: Array<React.ReactNode> = [];
  for (const child of React.Children.toArray(children)) {
    if (React.isValidElement(child) && child.type === StepSource) {
      sourceNodes.push(child);
    } else {
      otherNodes.push(child);
    }
  }

  return (
    <div
      ref={forwardedRef}
      role="listitem"
      data-slot="step"
      data-status={status}
      aria-current={isActive ? "step" : undefined}
      inert={isPending || undefined}
      // Hidden steps must not advance the counter, so they are display:none rather than invisible.
      className={cn(
        "grid grid-cols-[4ch_minmax(0,1fr)] items-baseline gap-x-[1ch] py-3 [counter-increment:step]",
        "first:pt-0 last:pb-0 not-first:border-t not-first:border-border",
        "data-[status=pending]:hidden",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex w-fit items-center justify-center px-[0.5ch] font-bold",
          textSize,
          isActive ? "bg-mark text-mark-foreground" : "text-muted-foreground",
          !iconNode && "before:content-[counter(step,decimal-leading-zero)]",
        )}
      >
        {iconNode}
      </span>
      <div className="flex min-w-0 flex-col gap-1.5">
        <div className={cn("font-semibold text-foreground", textSize)}>{label}</div>
        {description && (
          <div className={cn("text-muted-foreground", size === "compact" ? "text-2xs" : "text-xs")}>
            {description}
          </div>
        )}
        {sourceNodes.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">{sourceNodes}</div>
        )}
        {otherNodes.length > 0 && <div className="flex flex-col gap-1.5">{otherNodes}</div>}
      </div>
    </div>
  );
});

export interface StepDetailsProps {
  summary: React.ReactNode;
  details?: Array<string>;
  defaultOpen?: boolean;
  children?: React.ReactNode;
  className?: string;
}

export const StepDetails = React.forwardRef<HTMLDivElement, StepDetailsProps>(function StepDetails(
  { summary, details, defaultOpen = false, children, className },
  ref,
) {
  const { size } = useStepsContext();
  return (
    <BaseCollapsible.Root
      ref={ref}
      defaultOpen={defaultOpen}
      data-slot="step-details"
      className={cn("flex flex-col", className)}
    >
      <BaseCollapsible.Trigger
        className={cn(
          "group/step-details -ml-1.5 inline-flex w-fit items-center gap-1.5 px-1.5 py-0.5 font-bold text-muted-foreground lowercase outline-none select-none",
          "pointer-hover:hover:bg-accent pointer-hover:hover:text-foreground",
          "focus-visible:ring-2 focus-visible:ring-focus",
          size === "compact" ? "text-2xs" : "text-xs",
        )}
      >
        <span aria-hidden="true" className="w-[1ch] text-center">
          <span className="group-data-[panel-open]/step-details:hidden">+</span>
          <span className="hidden group-data-[panel-open]/step-details:inline">−</span>
        </span>
        <span>{summary}</span>
      </BaseCollapsible.Trigger>
      <BaseCollapsible.Panel
        keepMounted
        className={cn(
          "overflow-hidden transition-[height,opacity] duration-180 ease-out",
          "h-[var(--collapsible-panel-height)] opacity-100",
          "data-[starting-style]:h-0 data-[starting-style]:opacity-0",
          "data-[ending-style]:h-0 data-[ending-style]:opacity-0",
          "motion-reduce:transition-none",
        )}
      >
        <div
          className={cn(
            "mt-1.5 flex flex-col gap-1 border-l border-border pl-3 text-muted-foreground",
            size === "compact" ? "text-2xs" : "text-xs",
          )}
        >
          {details && details.length > 0
            ? details.map((line, i) => (
                <div key={i} className="truncate font-mono text-2xs">
                  {line}
                </div>
              ))
            : children}
        </div>
      </BaseCollapsible.Panel>
    </BaseCollapsible.Root>
  );
});

export interface StepSourceProps extends React.HTMLAttributes<HTMLSpanElement> {
  color?: string;
  children: React.ReactNode;
}

export const StepSource = React.forwardRef<HTMLSpanElement, StepSourceProps>(function StepSource(
  { color, className, style, children, ...props },
  ref,
) {
  const { size } = useStepsContext();
  return (
    <span
      ref={ref}
      data-slot="step-source"
      style={color ? { ...style, color } : style}
      className={cn(
        "inline-flex items-center bg-muted px-1.5 font-mono select-none",
        size === "compact" ? "h-4.5 text-3xs" : "h-5 text-2xs",
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
});

export interface StepImageProps extends React.HTMLAttributes<HTMLElement> {
  src: string;
  alt?: string;
  caption?: string;
}

export const StepImage = React.forwardRef<HTMLElement, StepImageProps>(function StepImage(
  { src, alt = "", caption, className, ...props },
  ref,
) {
  const { size } = useStepsContext();
  return (
    <figure
      ref={ref}
      data-slot="step-image"
      className={cn("flex flex-col gap-1", className)}
      {...props}
    >
      <div className="relative w-fit max-w-xs overflow-hidden border border-border bg-muted">
        {/* oxlint-disable-next-line nextjs/no-img-element -- next/image requires explicit dimensions, which are unknown for arbitrary step content */}
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          className="max-h-44 w-auto object-cover"
        />
      </div>
      {caption && (
        <figcaption
          className={cn(
            "text-muted-foreground",
            size === "compact" ? "text-2xs/[15px]" : "text-xs/4",
          )}
        >
          {caption}
        </figcaption>
      )}
    </figure>
  );
});
