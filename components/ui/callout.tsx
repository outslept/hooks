import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

type CalloutProps = Omit<ComponentProps<"aside">, "title"> & {
  type?: "info" | "warning";
  title?: ReactNode;
};

export function Callout({ type = "info", title, className, children, ...props }: CalloutProps) {
  const warning = type === "warning";

  return (
    <aside
      role="note"
      className={cn(
        "my-6 border border-l-2 border-border px-3 py-2 text-xs",
        warning ? "border-l-warning" : "border-l-mark",
        className,
      )}
      {...props}
    >
      <div className={cn("mb-1 font-bold lowercase", warning && "text-warning-text")}>
        {title ?? (warning ? "warning" : "note")}
      </div>
      {/* Utilities sit in a later cascade layer than .doc-prose, so zeroing margins here wins over prose spacing. */}
      <div className="flex flex-col gap-2 [&>*]:my-0">{children}</div>
    </aside>
  );
}
