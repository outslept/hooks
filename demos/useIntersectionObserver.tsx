"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { DemoMeter, DemoSegmented, DemoStats, getScrollBehavior } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

// 21 steps make the ratio update in 5% increments while scrolling.
const THRESHOLDS = Array.from({ length: 21 }, (_, i) => Number((i / 20).toFixed(2)));

const MODE_OPTIONS: Array<DemoSegmentedOption<boolean>> = [
  { id: "live", label: "live", value: false },
  { id: "freeze", label: "freeze", value: true },
];

export default function UseIntersectionObserverDemo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<HTMLDivElement>(null);
  const [freezeOnceVisible, setFreezeOnceVisible] = useState(false);

  const entry = useIntersectionObserver(targetRef, {
    root: rootRef,
    threshold: THRESHOLDS,
    freezeOnceVisible,
  });

  const isVisible = Boolean(entry?.isIntersecting);
  const ratio = entry?.intersectionRatio ?? 0;
  const percent = Math.round(ratio * 100);
  const isFrozen = isVisible && freezeOnceVisible;

  const toggleScrollPosition = () => {
    const root = rootRef.current;
    const target = targetRef.current;
    if (!root || !target) {
      return;
    }

    const behavior = getScrollBehavior();

    if (isVisible && !isFrozen) {
      root.scrollTo({ top: 0, behavior });
    } else {
      const targetCenter = target.offsetTop - root.clientHeight / 2 + target.clientHeight / 2;
      root.scrollTo({
        top: root.scrollTop > 40 ? 0 : Math.max(0, targetCenter),
        behavior,
      });
    }
  };

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Observer mode"
          options={MODE_OPTIONS}
          value={freezeOnceVisible}
          onChange={setFreezeOnceVisible}
        />

        <div
          ref={rootRef}
          role="region"
          tabIndex={0}
          aria-label="Scrollable viewport observed by the hook"
          className="relative h-36 w-full overflow-y-auto border border-border bg-subtle px-3 outline-none focus-visible:border-border-focus focus-visible:ring-2 focus-visible:ring-ring"
        >
          <div className="flex h-28 items-center justify-center">
            <span className="font-mono text-2xs text-muted-foreground tabular-nums">
              ↓ scroll the viewport
            </span>
          </div>

          <div className="flex justify-center py-2">
            <div
              ref={targetRef}
              className={cn(
                "flex w-full flex-col gap-2 border bg-card px-3 py-2.5 transition-colors duration-150 motion-reduce:transition-none",
                isVisible ? "border-link" : "border-border",
              )}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <Badge
                  variant={isFrozen ? "warning" : isVisible ? "default" : "secondary"}
                  size="compact"
                  className="font-mono"
                >
                  {isFrozen ? "frozen" : isVisible ? "visible" : "hidden"}
                </Badge>
                <span className="font-mono text-xs font-bold text-foreground tabular-nums">
                  {percent}%
                </span>
              </div>
              <DemoMeter value={ratio} />
            </div>
          </div>

          <div className="h-28" />
        </div>
      </CardContent>

      <DemoStats
        items={[
          { label: "intersecting", value: String(isVisible) },
          { label: "ratio", value: `${percent}%` },
        ]}
      />

      <CardFooter className="border-t">
        <Button
          variant="secondary"
          size="compact"
          onClick={toggleScrollPosition}
          className="w-full"
        >
          {isVisible && !isFrozen ? "Scroll to top" : "Scroll to target"}
        </Button>
      </CardFooter>
    </Card>
  );
}
