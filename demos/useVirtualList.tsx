"use client";

import { useMemo, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import {
  DemoLabel,
  DemoScreen,
  DemoSegmented,
  DemoStats,
  getScrollBehavior,
} from "@/components/demo-kit";
import { useVirtualList } from "@/hooks/useVirtualList";

const OVERSCAN_OPTIONS = [0, 4, 10].map((count) => ({ label: String(count), value: count }));
const JUMP_TARGETS = [0, 500, 5000, 9999] as const;
const ROW_HEIGHT = 32;
const ROW_COUNT = 10000;

export default function UseVirtualListDemo() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [overscan, setOverscan] = useState(4);

  const allRows = useMemo(
    () =>
      Array.from({ length: ROW_COUNT }, (_, i) => ({
        id: i,
        label: `row_${String(i).padStart(4, "0")}`,
        latency: `${((i * 17) % 90) + 10}ms`,
      })),
    [],
  );

  const { virtualItems, wrapperProps, scrollToIndex } = useVirtualList(allRows, {
    containerTarget: containerRef,
    itemHeight: ROW_HEIGHT,
    overscan,
  });

  const firstIdx = virtualItems[0]?.index ?? 0;
  const lastIdx = virtualItems[virtualItems.length - 1]?.index ?? 0;

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="overscan"
          showLabel
          options={OVERSCAN_OPTIONS}
          value={overscan}
          onChange={setOverscan}
        />
        <DemoScreen
          ref={containerRef}
          tabIndex={0}
          role="region"
          aria-label="Virtualized list of 10,000 rows"
          className="h-40 w-full overflow-y-auto font-mono text-xs tabular-nums"
        >
          <div {...wrapperProps}>
            {virtualItems.map(({ data, index, offsetTop, height }) => (
              <div
                key={data.id}
                style={{ height, transform: `translate3d(0, ${offsetTop}px, 0)` }}
                className="absolute inset-x-0 top-0 flex items-center justify-between border-b border-border bg-background px-3"
              >
                <div className="flex items-center gap-2">
                  <span className="text-2xs text-muted-foreground">#{index}</span>
                  <span className="font-medium text-foreground">{data.label}</span>
                </div>
                <Badge variant="code" size="compact">
                  {data.latency}
                </Badge>
              </div>
            ))}
          </div>
        </DemoScreen>
      </CardContent>
      <DemoStats
        items={[
          { label: "dom nodes", value: `${virtualItems.length} / 10,000` },
          { label: "range", value: `#${firstIdx}–#${lastIdx}` },
        ]}
      />
      <CardFooter className="gap-1.5 border-t">
        <DemoLabel>jump to</DemoLabel>
        {JUMP_TARGETS.map((idx) => (
          <Button
            key={idx}
            variant="secondary"
            size="compact"
            className="flex-1 tabular-nums"
            onClick={() => scrollToIndex(idx, getScrollBehavior())}
          >
            #{idx}
          </Button>
        ))}
      </CardFooter>
    </Card>
  );
}
