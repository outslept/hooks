"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { cn } from "@/lib/cn";
import { DemoMeter, DemoSegmented, DemoStats, useMeterAnimation } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { useLongPress } from "@/hooks/useLongPress";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

const THRESHOLDS = [400, 700, 1000] as const;

type Threshold = (typeof THRESHOLDS)[number];
type HoldStatus = "idle" | "holding" | "triggered" | "canceled";

const THRESHOLD_OPTIONS: Array<DemoSegmentedOption<Threshold>> = THRESHOLDS.map((ms) => ({
  id: String(ms),
  label: `${ms}ms`,
  value: ms,
}));

export default function UseLongPressDemo() {
  const [threshold, setThreshold] = useState<Threshold>(700);
  const [status, setStatus] = useState<HoldStatus>("idle");
  const [longPressCount, setLongPressCount] = useState(0);
  const [shortTapCount, setShortTapCount] = useState(0);
  const { fillRef, play, cancel } = useMeterAnimation();

  const handlers = useLongPress<HTMLButtonElement>(
    () => {
      setLongPressCount((count) => count + 1);
      setStatus("triggered");
    },
    {
      threshold,
      onStart: () => {
        setStatus("holding");
        // The bar duration equals the threshold, so it fills exactly when the hook fires.
        play(0, 1, threshold, { hold: true });
      },
      onFinish: () => setStatus("triggered"),
      onCancel: () => {
        setStatus("canceled");
        cancel();
      },
    },
  );

  const selectThreshold = (ms: Threshold) => {
    setThreshold(ms);
    setStatus("idle");
    cancel();
  };

  const resetAll = () => {
    setLongPressCount(0);
    setShortTapCount(0);
    setStatus("idle");
    cancel();
  };

  const isHolding = status === "holding";

  const label =
    status === "holding"
      ? `holding for ${threshold}ms…`
      : status === "triggered"
        ? "long press fired"
        : status === "canceled"
          ? "released early"
          : "press and hold";

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Hold threshold"
          options={THRESHOLD_OPTIONS}
          value={threshold}
          onChange={selectThreshold}
        />

        <button
          type="button"
          {...handlers}
          onClick={() => setShortTapCount((count) => count + 1)}
          style={{ touchAction: "none" }}
          className={cn(
            "flex w-full cursor-pointer flex-col items-center justify-center gap-3 border bg-subtle px-4 py-5 select-none outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
            isHolding ? "border-link" : "border-border pointer-hover:hover:bg-accent",
          )}
        >
          <span className="font-mono text-xs font-bold text-foreground">{label}</span>
          <div className="w-full">
            <DemoMeter value={0} fillRef={fillRef} />
          </div>
        </button>
      </CardContent>

      <DemoStats
        items={[
          { label: "long press", value: String(longPressCount) },
          { label: "short tap", value: String(shortTapCount) },
        ]}
      />

      <CardFooter className="border-t">
        <Button
          variant="secondary"
          size="compact"
          onClick={resetAll}
          disabled={longPressCount === 0 && shortTapCount === 0 && status === "idle"}
          leadingIcon={RotateCcw}
          className="w-full"
        >
          Reset counters
        </Button>
      </CardFooter>
    </Card>
  );
}
