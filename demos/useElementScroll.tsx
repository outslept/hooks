"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDownIcon, ArrowUpIcon, MinusIcon } from "lucide-react";
import { useElementScroll } from "@/hooks/useElementScroll";
import { DemoMeter, DemoSegmented, getScrollBehavior } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

const THROTTLE_OPTIONS: Array<DemoSegmentedOption<number>> = [
  { label: "0ms", value: 0, id: "0" },
  { label: "80ms", value: 80, id: "80" },
];

const TRACK_HEIGHT = 420;
const RULER_STEPS = [0, 70, 140, 210, 280, 350];

export default function UseElementScrollDemo() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [throttleMs, setThrottleMs] = useState<number>(0);
  const [maxScroll, setMaxScroll] = useState(292);

  const { y, isScrolling, directions, arrived, scrollTo } = useElementScroll(containerRef, {
    throttleMs,
  });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) {
      return;
    }

    const updateMaxScroll = () => {
      setMaxScroll(Math.max(1, el.scrollHeight - el.clientHeight));
    };

    updateMaxScroll();
    const observer = new ResizeObserver(updateMaxScroll);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const jumpTo = (fraction: number) => {
    const el = containerRef.current;
    if (!el) {
      return;
    }
    const limit = Math.max(0, el.scrollHeight - el.clientHeight);
    scrollTo({ top: Math.round(limit * fraction), behavior: getScrollBehavior() });
  };

  const progress = Math.min(1, Math.max(0, y / maxScroll));

  const statusLabel = isScrolling
    ? directions.bottom
      ? "↓ down"
      : directions.top
        ? "↑ up"
        : "scrolling"
    : arrived.top
      ? "top"
      : arrived.bottom
        ? "bottom"
        : "idle";

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Throttle interval"
          options={THROTTLE_OPTIONS}
          value={throttleMs}
          onChange={setThrottleMs}
        />
        <div className="relative h-32 w-full overflow-hidden border border-border bg-subtle">
          <div
            ref={containerRef}
            tabIndex={0}
            role="region"
            aria-label="Scrollable ruler"
            className="h-full w-full overflow-y-auto overscroll-contain outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
          >
            <div className="relative w-full" style={{ height: `${TRACK_HEIGHT}px` }}>
              {RULER_STEPS.map((step) => (
                <div
                  key={step}
                  style={{ top: `${step + 14}px` }}
                  className="pointer-events-none absolute right-3 left-3 flex items-center justify-between"
                >
                  <div className="flex items-center gap-1.5">
                    <span className="h-px w-2.5 bg-border" />
                    <span className="font-mono text-3xs text-muted-foreground tabular-nums">
                      {String(step).padStart(3, "0")}px
                    </span>
                  </div>
                  <span className="h-px w-2.5 bg-border" />
                </div>
              ))}
            </div>
          </div>
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-3">
            <div className="flex w-44 flex-col gap-2 border border-border bg-card px-3 py-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-baseline gap-1 font-mono tabular-nums">
                  <span className="text-2xs text-muted-foreground">y</span>
                  <span className="text-sm font-semibold text-foreground">{Math.round(y)}px</span>
                </div>
                <Badge variant={isScrolling ? "default" : "secondary"} size="compact">
                  {statusLabel}
                </Badge>
              </div>
              <DemoMeter value={progress} />
            </div>
          </div>
        </div>
      </CardContent>
      <CardFooter className="border-t">
        <Button
          variant="secondary"
          size="compact"
          leadingIcon={ArrowUpIcon}
          onClick={() => jumpTo(0)}
          disabled={arrived.top}
          className="flex-1"
        >
          Top
        </Button>
        <Button
          variant="secondary"
          size="compact"
          leadingIcon={MinusIcon}
          onClick={() => jumpTo(0.5)}
          className="flex-1 font-mono tabular-nums"
        >
          50%
        </Button>
        <Button
          variant="secondary"
          size="compact"
          leadingIcon={ArrowDownIcon}
          onClick={() => jumpTo(1)}
          disabled={arrived.bottom}
          className="flex-1"
        >
          Bottom
        </Button>
      </CardFooter>
    </Card>
  );
}
