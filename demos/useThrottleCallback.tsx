"use client";

import { useState } from "react";
import { RotateCcw, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import {
  DemoLabel,
  DemoMeter,
  DemoPanel,
  DemoSegmented,
  DemoStats,
  useMeterAnimation,
} from "@/components/demo-kit";
import { useThrottleCallback } from "@/hooks/useThrottleCallback";

const WAIT_OPTIONS = [300, 600, 1000].map((ms) => ({ label: `${ms}ms`, value: ms }));

export default function UseThrottleCallbackDemo() {
  const [wait, setWait] = useState(600);
  const [rawClicks, setRawClicks] = useState(0);
  const [throttledRuns, setThrottledRuns] = useState(0);
  const [isPending, setIsPending] = useState(false);
  const { fillRef, play, cancel: stopCooldownBar } = useMeterAnimation();

  const throttledIncrement = useThrottleCallback(
    () => {
      setThrottledRuns((c) => c + 1);
      setIsPending(false);
      stopCooldownBar();
    },
    wait,
    { leading: true, trailing: true },
  );

  const handleTrigger = () => {
    setRawClicks((c) => c + 1);
    throttledIncrement();
    const pendingNow = throttledIncrement.isPending();
    setIsPending(pendingNow);
    if (pendingNow) {
      play(1, 0, wait);
    }
  };

  const handleFlush = () => {
    throttledIncrement.flush();
    setIsPending(throttledIncrement.isPending());
    stopCooldownBar();
  };

  const handleCancel = () => {
    throttledIncrement.cancel();
    setIsPending(false);
    stopCooldownBar();
  };

  const handleReset = () => {
    throttledIncrement.cancel();
    stopCooldownBar();
    setRawClicks(0);
    setThrottledRuns(0);
    setIsPending(false);
  };

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Throttle interval"
          options={WAIT_OPTIONS}
          value={wait}
          onChange={(ms) => {
            handleCancel();
            setWait(ms);
          }}
        />
        <DemoPanel className="flex flex-col gap-3">
          <div className="grid grid-cols-2 divide-x divide-border">
            <div className="flex flex-col pr-3">
              <DemoLabel>raw calls</DemoLabel>
              <span className="font-mono text-2xl font-bold tabular-nums text-foreground">
                {rawClicks}
              </span>
            </div>
            <div className="flex flex-col pl-3">
              <DemoLabel>executed</DemoLabel>
              <span className="font-mono text-2xl font-bold tabular-nums text-foreground">
                {throttledRuns}
              </span>
            </div>
          </div>
          <DemoMeter fillRef={fillRef} />
        </DemoPanel>
      </CardContent>
      <DemoStats
        items={[
          { label: "window", value: `${wait}ms` },
          { label: "suppressed", value: Math.max(0, rawClicks - throttledRuns) },
        ]}
      />
      <CardFooter className="border-t">
        <Button
          variant="primary"
          size="compact"
          leadingIcon={Zap}
          onClick={handleTrigger}
          className="flex-1"
        >
          Trigger
        </Button>
        <Button variant="secondary" size="compact" onClick={handleFlush} disabled={!isPending}>
          Flush
        </Button>
        <Button variant="secondary" size="compact" onClick={handleCancel} disabled={!isPending}>
          Cancel
        </Button>
        <Button
          variant="tertiary"
          size="icon-compact"
          onClick={handleReset}
          disabled={rawClicks === 0}
          aria-label="Reset counters"
        >
          <RotateCcw />
        </Button>
      </CardFooter>
    </Card>
  );
}
