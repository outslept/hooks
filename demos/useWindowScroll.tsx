"use client";

import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpToLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import {
  DemoScreen,
  DemoSegmented,
  DemoStats,
  getScrollBehavior,
  useRecentChange,
} from "@/components/demo-kit";
import { useWindowScroll } from "@/hooks/useWindowScroll";

const THROTTLE_OPTIONS = [0, 100, 300].map((ms) => ({ label: `${ms}ms`, value: ms }));
const STEP = 240;

export default function UseWindowScrollDemo() {
  const [throttleMs, setThrottleMs] = useState(0);
  const { x, y, scrollTo } = useWindowScroll({ throttleMs });
  const [maxScroll, setMaxScroll] = useState(1);

  // Scroll events come in a stream, so the screen stays active while they keep arriving.
  const isScrolling = useRecentChange(`${x},${y}`);

  useEffect(() => {
    const updateMaxScroll = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      setMaxScroll(Math.max(1, scrollable));
    };
    updateMaxScroll();
    window.addEventListener("resize", updateMaxScroll, { passive: true });
    // The page keeps growing after mount (code blocks, tabs), which a resize listener never sees.
    const observer = new ResizeObserver(updateMaxScroll);
    observer.observe(document.documentElement);
    return () => {
      window.removeEventListener("resize", updateMaxScroll);
      observer.disconnect();
    };
  }, []);

  const progress = Math.min(1, Math.max(0, y / maxScroll));
  const translateY = (progress - 0.5) * 32;
  const roundedY = Math.round(y);
  const atTop = roundedY <= 0;

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="throttle"
          showLabel
          options={THROTTLE_OPTIONS}
          value={throttleMs}
          onChange={setThrottleMs}
        />
        <DemoScreen
          active={isScrolling}
          corners
          className="flex h-28 w-full items-center justify-center overflow-hidden"
        >
          <div
            className="flex h-16 w-44 items-center justify-center border border-border bg-background will-change-transform"
            style={{ transform: `translate3d(0, ${translateY.toFixed(1)}px, 0)` }}
          >
            <div className="flex items-baseline gap-1.5 font-mono tabular-nums">
              <span className="text-2xs text-muted-foreground">y</span>
              <span className="text-xl font-semibold tracking-tight text-foreground">
                {roundedY}
              </span>
              <span className="text-2xs text-muted-foreground">px</span>
            </div>
          </div>
        </DemoScreen>
      </CardContent>
      <DemoStats
        items={[
          { label: "scroll x", value: `${Math.round(x)}px` },
          { label: "progress", value: `${Math.round(progress * 100)}%` },
        ]}
      />
      <CardFooter className="gap-1.5 border-t">
        <Button
          variant="secondary"
          size="compact"
          className="flex-1 tabular-nums"
          disabled={atTop}
          onClick={() => scrollTo({ top: Math.max(0, y - STEP), behavior: getScrollBehavior() })}
          leadingIcon={ArrowUp}
          aria-label={`Scroll up ${STEP}px`}
        >
          {STEP}px
        </Button>
        <Button
          variant="secondary"
          size="compact"
          className="flex-1 tabular-nums"
          onClick={() => scrollTo({ top: y + STEP, behavior: getScrollBehavior() })}
          leadingIcon={ArrowDown}
          aria-label={`Scroll down ${STEP}px`}
        >
          {STEP}px
        </Button>
        <Button
          variant="primary"
          size="compact"
          disabled={atTop}
          onClick={() => scrollTo({ top: 0, behavior: getScrollBehavior() })}
          leadingIcon={ArrowUpToLine}
        >
          Top
        </Button>
      </CardFooter>
    </Card>
  );
}
