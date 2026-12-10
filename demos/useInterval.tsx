"use client";

import { useRef, useState } from "react";
import { DemoReadout, DemoSegmented, usePulse } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { useInterval } from "@/hooks/useInterval";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

const DELAY_OPTIONS: Array<DemoSegmentedOption<number | null>> = [
  { id: "null", label: "null", value: null },
  { id: "200", label: "200", value: 200 },
  { id: "500", label: "500", value: 500 },
  { id: "1000", label: "1000", value: 1000 },
];

export default function UseIntervalDemo() {
  const [ticks, setTicks] = useState(0);
  const [delay, setDelay] = useState<number | null>(500);
  const lastActiveDelayRef = useRef<number>(500);
  const frameRef = useRef<HTMLDivElement>(null);

  useInterval(() => {
    setTicks((t) => t + 1);
  }, delay);

  usePulse(frameRef, ticks);

  const selectDelay = (next: number | null) => {
    if (next !== null) {
      lastActiveDelayRef.current = next;
    }
    setDelay(next);
  };

  const toggleRunning = () => {
    setDelay((current) => (current === null ? lastActiveDelayRef.current : null));
  };

  const isRunning = delay !== null;

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Interval delay in milliseconds"
          options={DELAY_OPTIONS}
          value={delay}
          onChange={selectDelay}
        />

        <div ref={frameRef}>
          <DemoReadout
            value={String(ticks)}
            caption={isRunning ? `every ${delay} ms` : "delay: null (paused)"}
          />
        </div>
      </CardContent>

      <CardFooter className="gap-2 border-t">
        <Button
          variant={isRunning ? "secondary" : "primary"}
          size="compact"
          onClick={toggleRunning}
          className="flex-1"
        >
          {isRunning ? "Pause" : "Resume"}
        </Button>
        <Button variant="ghost" size="compact" onClick={() => setTicks(0)} disabled={ticks === 0}>
          Reset
        </Button>
      </CardFooter>
    </Card>
  );
}
