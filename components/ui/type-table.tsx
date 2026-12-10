"use client";
import * as React from "react";
import Link from "next/link";
import { Collapsible as BaseCollapsible } from "@base-ui/react/collapsible";
import { cn } from "@/lib/cn";
import { ScrollArea } from "@/components/ui/scroll-area";
export interface ParameterNode {
  name: string;
  description?: React.ReactNode;
  type?: React.ReactNode;
}
export interface TypeNode {
  description?: React.ReactNode;
  type: React.ReactNode;
  typeDescription?: React.ReactNode;
  typeDescriptionLink?: string;
  default?: React.ReactNode;
  required?: boolean;
  optional?: boolean;
  deprecated?: boolean;
  parameters?: Array<ParameterNode>;
  returns?: React.ReactNode;
}
export interface TypeTableProps extends React.ComponentPropsWithoutRef<"div"> {
  type: Record<string, TypeNode>;
  title?: string;
}

const LABEL = "font-mono text-2xs font-bold text-muted-foreground lowercase select-none";

function renderInlineCode(node: React.ReactNode): React.ReactNode {
  if (typeof node !== "string" || !node.includes("`")) {
    return node;
  }
  const parts = node.split(/(`[^`]+`)/g);
  return parts.map((part, index) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={index}
          className="border border-border bg-muted px-1 font-mono text-2xs text-foreground"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}
export function TypeTable({ type, title, className, ...props }: TypeTableProps) {
  const entries = Object.entries(type);
  if (entries.length === 0) {
    return null;
  }
  return (
    <div
      data-slot="type-table"
      className={cn("not-prose my-6 border border-border text-foreground", className)}
      {...props}
    >
      {title && (
        <div className="border-b border-border px-3 py-2">
          <code className="font-mono text-xs font-bold text-foreground">{title}</code>
        </div>
      )}
      <div className="divide-y divide-border">
        {entries.map(([key, item]) => (
          <TypeRow key={key} name={key} field={item} />
        ))}
      </div>
    </div>
  );
}
function TypeRow({ name, field }: { name: string; field: TypeNode }) {
  const hasFullType = Boolean(field.typeDescription) && field.typeDescription !== field.type;
  const hasParameters = Boolean(field.parameters && field.parameters.length > 0);
  const hasReturns = Boolean(field.returns);
  const hasExpandableDetails = hasFullType || hasParameters || hasReturns;
  const isOptional = field.optional !== undefined ? field.optional : field.required === false;
  return (
    <div data-slot="type-row" className="grid grid-cols-1 sm:grid-cols-[minmax(16ch,28%)_1fr]">
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 px-3 pt-3 sm:py-3">
        <code
          className={cn(
            "font-mono text-xs font-bold wrap-break-word text-foreground",
            field.deprecated && "font-normal text-muted-foreground line-through",
          )}
        >
          {name}
          {isOptional && (
            <span title="optional" className="font-normal text-muted-foreground select-none">
              ?
            </span>
          )}
        </code>
        {field.required && <span className={LABEL}>required</span>}
        {field.deprecated && (
          <span className="font-mono text-2xs font-bold text-warning-text lowercase select-none">
            deprecated
          </span>
        )}
      </div>
      <div className="flex min-w-0 flex-col gap-2 px-3 pt-2 pb-3 sm:border-l sm:border-border sm:py-3">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          {field.typeDescriptionLink ? (
            <Link
              href={field.typeDescriptionLink}
              className={cn(
                "max-w-full bg-muted px-1.5 py-0.5 font-mono text-2xs wrap-break-word text-link underline decoration-link underline-offset-2 outline-none",
                "pointer-hover:hover:bg-accent focus-visible:ring-2 focus-visible:ring-focus",
              )}
            >
              {field.type}
            </Link>
          ) : (
            <span className="max-w-full bg-muted px-1.5 py-0.5 font-mono text-2xs wrap-break-word text-foreground">
              {field.type}
            </span>
          )}
          {field.default !== undefined && (
            <span className="inline-flex items-baseline gap-1.5 font-mono text-2xs">
              <span className={LABEL}>default</span>
              <span className="text-foreground">{field.default}</span>
            </span>
          )}
        </div>
        {field.description && (
          <div className="text-xs leading-relaxed text-muted-foreground [&>:first-child]:mt-0 [&>:last-child]:mb-0">
            {renderInlineCode(field.description)}
          </div>
        )}
        {hasExpandableDetails && (
          <BaseCollapsible.Root>
            <BaseCollapsible.Trigger
              className={cn(
                "group/trigger -ml-1.5 inline-flex w-fit items-center gap-1.5 px-1.5 py-0.5 font-mono text-2xs font-bold text-muted-foreground lowercase outline-none select-none",
                "pointer-hover:hover:bg-accent pointer-hover:hover:text-foreground",
                "focus-visible:ring-2 focus-visible:ring-focus",
              )}
            >
              <span aria-hidden="true" className="w-[1ch] text-center">
                <span className="group-data-[panel-open]/trigger:hidden">+</span>
                <span className="hidden group-data-[panel-open]/trigger:inline">−</span>
              </span>
              <span>
                {hasParameters ? `parameters (${field.parameters?.length ?? 0})` : "signature"}
              </span>
            </BaseCollapsible.Trigger>
            <BaseCollapsible.Panel
              keepMounted
              className={cn(
                "grid grid-rows-[1fr] overflow-hidden opacity-100",
                "transition-[grid-template-rows,opacity] duration-220 ease-[cubic-bezier(0.23,1,0.32,1)]",
                "data-[starting-style]:grid-rows-[0fr] data-[starting-style]:opacity-0",
                "data-[ending-style]:grid-rows-[0fr] data-[ending-style]:opacity-0 data-[ending-style]:duration-160",
                "motion-reduce:transition-none",
              )}
            >
              <div className="min-h-0">
                <div className="mt-2 flex flex-col gap-3 border-l border-border pl-3">
                  {hasFullType && (
                    <div className="flex flex-col gap-1">
                      <span className={LABEL}>signature</span>
                      <ScrollArea
                        orientation="horizontal"
                        className="w-full"
                        viewportClassName="overscroll-x-contain"
                      >
                        <pre className="w-fit min-w-full py-0.5 font-mono text-2xs text-foreground">
                          <code>{field.typeDescription}</code>
                        </pre>
                      </ScrollArea>
                    </div>
                  )}
                  {hasParameters && (
                    <div className="flex flex-col gap-1.5">
                      <span className={LABEL}>parameters</span>
                      <div className="flex flex-col gap-1.5">
                        {field.parameters?.map((param) => (
                          <div
                            key={param.name}
                            className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-xs"
                          >
                            <code className="font-mono text-2xs font-bold text-foreground">
                              {param.name}
                            </code>
                            {param.type && (
                              <span className="bg-muted px-1 font-mono text-2xs text-muted-foreground">
                                {param.type}
                              </span>
                            )}
                            {param.description && (
                              <span className="text-xs text-muted-foreground">
                                {renderInlineCode(param.description)}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {hasReturns && (
                    <div className="flex flex-col gap-1">
                      <span className={LABEL}>returns</span>
                      <div className="text-xs text-muted-foreground">
                        {renderInlineCode(field.returns)}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </BaseCollapsible.Panel>
          </BaseCollapsible.Root>
        )}
      </div>
    </div>
  );
}
