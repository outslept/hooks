import * as React from "react";
import Link from "fumadocs-core/link";
import type { MDXComponents } from "mdx/types";
import { AutoTypeTable } from "@/components/ui/auto-type-table";
import type { AutoTypeTableProps } from "@/components/ui/auto-type-table";
import { HookInstallation } from "@/components/hook-installation";
import { DocFigure, DocFigureRow, DocFigureRows, DocSection } from "@/components/doc";
import { HookPreview } from "@/components/hook-preview";
import { DocHeading, DocTable } from "@/components/doc-markdown";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Callout } from "@/components/ui/callout";
import { CodeBlock } from "@/components/ui/code-block";
import {
  Step,
  StepDetails,
  StepImage,
  Steps,
  StepsHeader,
  StepSource,
} from "@/components/ui/steps";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TypeTable } from "@/components/ui/type-table";

export function getMDXComponents(components?: MDXComponents) {
  return {
    a: Link,
    h3: (props: React.ComponentProps<"h3">) => <DocHeading as="h3" {...props} />,
    h4: (props: React.ComponentProps<"h4">) => <DocHeading as="h4" {...props} />,
    table: DocTable,
    Callout,
    HookInstallation,
    HookPreview,
    DocSection,
    DocFigure,
    DocFigureRows,
    DocFigureRow,
    CodeBlock,
    AutoTypeTable: (props: AutoTypeTableProps) => <AutoTypeTable {...props} />,
    TypeTable,
    Tabs,
    TabsList,
    TabsTrigger,
    TabsContent,
    Steps,
    StepsHeader,
    Step,
    StepDetails,
    StepSource,
    StepImage,
    Card,
    CardHeader,
    CardTitle,
    CardDescription,
    CardAction,
    CardContent,
    CardFooter,
    Badge,
    pre: ({
      title,
      className,
      children,
      ...props
    }: React.ComponentProps<"pre"> & {
      title?: string;
      "data-lang"?: string;
    }) => (
      <CodeBlock
        title={title}
        lang={props["data-lang"]}
        collapsible
        defaultCollapsed={true}
        collapsedHeight={220}
        className="my-4"
      >
        <pre className={className} {...props}>
          {children}
        </pre>
      </CodeBlock>
    ),
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
