"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, Play, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import {
  DemoMeter,
  DemoPanel,
  DemoSegmented,
  DemoStats,
  useMeterAnimation,
} from "@/components/demo-kit";
import { useSpinDelay } from "@/hooks/useSpinDelay";

const DURATION_OPTIONS = [180, 450, 900].map((ms) => ({ label: `${ms}ms`, value: ms }));
const DELAY_MS = 350;
const MIN_DURATION_MS = 500;

export default function UseSpinDelayDemo() {
  const [isLoading, setIsLoading] = useState(false);
  const [duration, setDuration] = useState(180);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { fillRef, play, cancel } = useMeterAnimation();

  const showSmartSpinner = useSpinDelay(isLoading, {
    delay: DELAY_MS,
    minDuration: MIN_DURATION_MS,
  });

  const clearSimulationTimer = () => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const simulateFetch = (durationMs: number) => {
    clearSimulationTimer();
    setIsLoading(true);
    play(0, 1, durationMs);
    timerRef.current = setTimeout(() => {
      setIsLoading(false);
      timerRef.current = null;
    }, durationMs);
  };

  const toggleManualLoad = () => {
    clearSimulationTimer();
    cancel();
    setIsLoading((prev) => !prev);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  // The bar spans the request, so the tick sits at delay / duration of it. A request shorter
  // than the delay never reaches the tick, which is exactly why the spinner stays suppressed.
  const marker = duration > DELAY_MS ? DELAY_MS / duration : undefined;

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="request time"
          showLabel
          options={DURATION_OPTIONS}
          value={duration}
          onChange={(ms) => {
            setDuration(ms);
            simulateFetch(ms);
          }}
        />
        <DemoPanel className="flex flex-col gap-2">
          <DemoMeter fillRef={fillRef} marker={marker} />
          <div className="flex items-center justify-between font-mono text-2xs tabular-nums text-muted-foreground">
            <span>delay: {DELAY_MS}ms</span>
            <span>minDuration: {MIN_DURATION_MS}ms</span>
          </div>
        </DemoPanel>
      </CardContent>
      <DemoStats
        items={[
          {
            label: "raw loading",
            value: isLoading ? (
              <span className="inline-flex items-center gap-1.5 text-warning-text">
                <Loader2 className="size-3.5 animate-spin motion-reduce:animate-none" />
                spinning
              </span>
            ) : (
              "idle"
            ),
          },
          {
            label: "hook result",
            value: showSmartSpinner ? (
              <span className="inline-flex items-center gap-1.5">
                <Loader2 className="size-3.5 animate-spin motion-reduce:animate-none" />
                visible
              </span>
            ) : (
              "suppressed"
            ),
          },
        ]}
      />
      <CardFooter className="border-t">
        <Button
          variant="primary"
          size="compact"
          leadingIcon={Play}
          onClick={() => simulateFetch(duration)}
          className="flex-1 tabular-nums"
        >
          Simulate ({duration}ms)
        </Button>
        <Button
          variant="secondary"
          size="compact"
          active={isLoading}
          leadingIcon={Square}
          onClick={toggleManualLoad}
        >
          {isLoading ? "Stop" : "Hold"}
        </Button>
      </CardFooter>
    </Card>
  );
}
