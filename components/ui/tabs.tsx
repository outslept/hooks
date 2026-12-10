"use client";
import * as React from "react";
import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { cn } from "@/lib/cn";
import { useSize } from "@/context/size-context";
import type { SizeStep } from "@/context/size-context";

const TabsSizeContext = React.createContext<SizeStep>("default");

export interface TabsProps extends Omit<
  React.ComponentPropsWithoutRef<typeof BaseTabs.Root>,
  "onValueChange"
> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  size?: SizeStep;
}

const Tabs = React.forwardRef<HTMLDivElement, TabsProps>(
  ({ value, defaultValue, onValueChange, size: sizeProp, className, children, ...props }, ref) => {
    const { size } = useSize(sizeProp);
    return (
      <TabsSizeContext.Provider value={size}>
        <BaseTabs.Root
          ref={ref}
          data-slot="tabs"
          data-size={size}
          value={value}
          defaultValue={defaultValue}
          onValueChange={(val) => {
            if (typeof val === "string") {
              onValueChange?.(val);
            }
          }}
          className={cn("flex flex-col gap-3", className)}
          {...props}
        >
          {children}
        </BaseTabs.Root>
      </TabsSizeContext.Provider>
    );
  },
);
Tabs.displayName = "Tabs";

export interface TabsListProps extends React.ComponentPropsWithoutRef<typeof BaseTabs.List> {}

const TabsList = React.forwardRef<HTMLDivElement, TabsListProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <BaseTabs.List
        ref={ref}
        data-slot="tabs-list"
        className={cn(
          "scrollbar-none inline-flex h-8 w-fit max-w-full items-stretch overflow-x-auto border border-border select-none",
          className,
        )}
        {...props}
      >
        {children}
      </BaseTabs.List>
    );
  },
);
TabsList.displayName = "TabsList";

export interface TabsTriggerProps extends React.ComponentPropsWithoutRef<typeof BaseTabs.Tab> {
  value: string;
}

const TabsTrigger = React.forwardRef<HTMLButtonElement, TabsTriggerProps>(
  ({ className, value, disabled = false, children, ...props }, ref) => {
    const size = React.useContext(TabsSizeContext);
    return (
      <BaseTabs.Tab
        ref={ref}
        value={value}
        disabled={disabled}
        data-slot="tabs-trigger"
        className={cn(
          "inline-flex shrink-0 items-center justify-center px-3 font-sans font-medium whitespace-nowrap text-muted-foreground lowercase outline-none select-none",
          "not-first:border-l not-first:border-border",
          "ring-inset focus-visible:ring-2 focus-visible:ring-focus",
          "data-active:bg-mark data-active:font-semibold data-active:text-mark-foreground",
          "not-data-active:pointer-hover:hover:bg-accent not-data-active:pointer-hover:hover:text-foreground",
          "data-disabled:pointer-events-none data-disabled:opacity-40",
          size === "compact" ? "text-xs" : "text-compact",
          className,
        )}
        {...props}
      >
        {children}
      </BaseTabs.Tab>
    );
  },
);
TabsTrigger.displayName = "TabsTrigger";

export interface TabsContentProps extends React.ComponentPropsWithoutRef<typeof BaseTabs.Panel> {
  value: string;
}

const TabsContent = React.forwardRef<HTMLDivElement, TabsContentProps>(
  ({ className, value, children, ...props }, ref) => {
    return (
      <BaseTabs.Panel
        ref={ref}
        value={value}
        data-slot="tabs-content"
        className={cn("outline-none focus-visible:ring-2 focus-visible:ring-focus", className)}
        {...props}
      >
        {children}
      </BaseTabs.Panel>
    );
  },
);
TabsContent.displayName = "TabsContent";

export { Tabs, TabsList, TabsTrigger, TabsContent };
