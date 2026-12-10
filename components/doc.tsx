import * as React from "react";
import { cn } from "@/lib/cn";
import { DocScrollSpy } from "@/components/doc-scroll-spy";

export function DocFrame({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="doc-frame" className={cn("doc-frame", className)} {...props}>
      <DocScrollSpy />
      {children}
    </div>
  );
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/g, "-")
    .replaceAll(/^-+|-+$/g, "");
}

interface DocSectionProps extends React.ComponentProps<"section"> {
  label: string;
  /** Decorative section number shown before the label. */
  index?: number | string;
}

export function DocSection({ label, index, id, className, children, ...props }: DocSectionProps) {
  const fallbackId = React.useId();
  // The id sits on the section so that #anchors and search results land on its top edge;
  // the heading keeps its own id for aria-labelledby.
  const sectionId = id ?? (slugify(label) || fallbackId);
  const labelId = `${sectionId}-label`;

  return (
    <section
      id={sectionId}
      data-slot="doc-section"
      aria-labelledby={labelId}
      className={cn("doc-section", className)}
      {...props}
    >
      <h2 id={labelId} className="doc-section-label not-prose">
        <a href={`#${sectionId}`} className="doc-section-link">
          {index === undefined ? null : (
            <span aria-hidden="true" className="doc-annotation">
              {index}{" "}
            </span>
          )}
          {label}
        </a>
      </h2>
      <div className="doc-section-body">{children}</div>
    </section>
  );
}

interface DocFigureProps extends React.ComponentProps<"figure"> {
  caption?: React.ReactNode;
}

export function DocFigure({ caption, className, children, ...props }: DocFigureProps) {
  return (
    <figure
      data-slot="doc-figure"
      className={cn("doc-figure not-prose rounded-squircle", className)}
      {...props}
    >
      {caption ? <figcaption className="doc-figure-caption">{caption}</figcaption> : null}
      {children}
    </figure>
  );
}

export function DocFigureRows({ className, ...props }: React.ComponentProps<"dl">) {
  return <dl data-slot="doc-figure-rows" className={cn("doc-figure-rows", className)} {...props} />;
}

interface DocFigureRowProps extends React.ComponentProps<"div"> {
  term: React.ReactNode;
}

export function DocFigureRow({ term, className, children, ...props }: DocFigureRowProps) {
  return (
    <div data-slot="doc-figure-row" className={cn("doc-figure-row", className)} {...props}>
      <dt>{term}</dt>
      <dd>{children}</dd>
    </div>
  );
}
