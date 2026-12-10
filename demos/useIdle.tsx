"use client";

import { useCallback, useEffect, useState } from "react";
import { ActivityIcon } from "lucide-react";
import { useIdle } from "@/hooks/useIdle";
import { useThrottleCallback } from "@/hooks/useThrottleCallback";
import {
  DemoMeter,
  DemoReadout,
  DemoSegmented,
  DemoStats,
  prefersReducedMotion,
  useMeterAnimation,
} from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

const TIMEOUT_OPTIONS: Array<DemoSegmentedOption<number>> = [
  { label: "1.5s", value: 1500, id: "1500" },
  { label: "3s", value: 3000, id: "3000" },
  { label: "5s", value: 5000, id: "5000" },
];

const ACTIVITY_EVENTS: ReadonlyArray<keyof WindowEventMap> = [
  "mousemove",
  "mousedown",
  "resize",
  "keydown",
  "touchstart",
  "wheel",
];

const THROTTLE_MS = 150;

export default function UseIdleDemo() {
  const [timeoutMs, setTimeoutMs] = useState<number>(3000);
  const isIdle = useIdle(timeoutMs, { throttleMs: THROTTLE_MS });
  const { fillRef, play, cancel } = useMeterAnimation();

  // The sweep mirrors the hook's own timer: it restarts on every activity event and holds
  // at 100% once the idle threshold is reached.
  const startSweep = useCallback(() => {
    if (prefersReducedMotion()) {
      cancel();
      return;
    }
    play(0, 1, timeoutMs, { hold: true });
  }, [play, cancel, timeoutMs]);

  const throttledSweep = useThrottleCallback(startSweep, THROTTLE_MS);

  useEffect(() => {
    if (typeof window === "undefined" || typeof document === "undefined") {
      return;
    }

    startSweep();

    const listener = () => {
      throttledSweep();
    };

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        listener();
      }
    };

    for (const eventName of ACTIVITY_EVENTS) {
      window.addEventListener(eventName, listener, { passive: true });
    }
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      cancel();
      throttledSweep.cancel();
      for (const eventName of ACTIVITY_EVENTS) {
        window.removeEventListener(eventName, listener);
      }
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [startSweep, throttledSweep, cancel]);

  useEffect(() => {
    if (isIdle) {
      cancel();
    }
  }, [isIdle, cancel]);

  const triggerWake = () => {
    window.dispatchEvent(new Event("mousemove"));
  };

  const selectTimeout = (value: number) => {
    setTimeoutMs(value);
    window.dispatchEvent(new Event("mousemove"));
  };

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Idle timeout"
          options={TIMEOUT_OPTIONS}
          value={timeoutMs}
          onChange={selectTimeout}
        />
        <DemoReadout
          live
          value={isIdle ? "idle" : "active"}
          caption={isIdle ? "idle threshold reached" : "monitoring activity"}
        />
        <DemoMeter value={isIdle ? 1 : 0} fillRef={fillRef} />
      </CardContent>
      <DemoStats
        items={[
          { label: "idle", value: String(isIdle) },
          { label: "timeout", value: `${timeoutMs}ms` },
        ]}
      />
      <CardFooter className="border-t">
        <Button
          variant="primary"
          size="compact"
          leadingIcon={ActivityIcon}
          onClick={triggerWake}
          className="w-full"
        >
          Emit wake event
        </Button>
      </CardFooter>
    </Card>
  );
}
