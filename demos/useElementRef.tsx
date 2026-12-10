"use client";
import { useState } from "react";
import { PowerIcon, PowerOffIcon } from "lucide-react";
import { useElementRef } from "@/hooks/useElementRef";
import { DemoSegmented, DemoStats } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

type TagOption = "div" | "section" | "article";

const TAG_OPTIONS: Array<DemoSegmentedOption<TagOption>> = [
  { label: "<div>", value: "div" },
  { label: "<section>", value: "section" },
  { label: "<article>", value: "article" },
];

export default function UseElementRefDemo() {
  const [mounted, setMounted] = useState(true);
  const [tag, setTag] = useState<TagOption>("div");
  const [ref, element] = useElementRef<HTMLElement>();

  const Tag = tag;

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="HTML tag"
          options={TAG_OPTIONS}
          value={tag}
          onChange={(next) => {
            setTag(next);
            if (!mounted) {
              setMounted(true);
            }
          }}
        />
        {mounted ? (
          <Tag
            key={tag}
            ref={ref}
            className="flex flex-col gap-2 border border-border bg-subtle p-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-sm font-semibold text-foreground">
                {element ? `<${element.tagName.toLowerCase()}>` : "mounting…"}
              </span>
              <Badge variant="code" size="compact">
                HTML{tag.charAt(0).toUpperCase() + tag.slice(1)}Element
              </Badge>
            </div>
            <span className="font-mono text-2xs text-muted-foreground">
              Reactive callback ref, synced on mount and on tag swap.
            </span>
          </Tag>
        ) : (
          <div className="flex flex-col gap-2 border border-dashed border-border-hover p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-sm font-semibold text-muted-foreground">
                {element === null ? "null" : `<${element.tagName.toLowerCase()}>`}
              </span>
              <Badge variant="secondary" size="compact">
                unmounted
              </Badge>
            </div>
            <span className="font-mono text-2xs text-muted-foreground">
              Node detached from the DOM tree; the ref state is null.
            </span>
          </div>
        )}
      </CardContent>
      <DemoStats
        items={[
          {
            label: "dimensions",
            value: element ? `${element.clientWidth}×${element.clientHeight}px` : "0×0px",
          },
          { label: "connected", value: String(Boolean(element?.isConnected)) },
        ]}
      />
      <CardFooter className="border-t">
        <Button
          variant={mounted ? "secondary" : "primary"}
          size="compact"
          leadingIcon={mounted ? PowerOffIcon : PowerIcon}
          onClick={() => setMounted((prev) => !prev)}
          className="w-full"
        >
          {mounted ? "Unmount element" : "Mount element"}
        </Button>
      </CardFooter>
    </Card>
  );
}
