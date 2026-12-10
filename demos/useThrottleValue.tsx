"use client";

import { useState } from "react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { DemoLabel, DemoMeter, DemoPanel, DemoRange, DemoSegmented } from "@/components/demo-kit";
import { useThrottleValue } from "@/hooks/useThrottleValue";

const WAIT_OPTIONS = [100, 250, 500].map((ms) => ({ label: `${ms}ms`, value: ms }));

function MeterRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between">
        <DemoLabel>{label}</DemoLabel>
        <span className="font-mono text-2xs font-semibold tabular-nums text-foreground">
          {value}%
        </span>
      </div>
      <DemoMeter value={value / 100} />
    </div>
  );
}

export default function UseThrottleValueDemo() {
  const [wait, setWait] = useState(250);
  const [value, setValue] = useState(50);
  const [throttledValue] = useThrottleValue(value, wait);

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="throttle wait"
          showLabel
          options={WAIT_OPTIONS}
          value={wait}
          onChange={setWait}
        />
        <DemoPanel className="flex flex-col gap-3">
          <MeterRow label="live input" value={value} />
          <MeterRow label={`throttled · ${wait}ms`} value={throttledValue} />
        </DemoPanel>
      </CardContent>
      <CardFooter className="gap-3 border-t">
        <span className="font-mono text-2xs tabular-nums text-muted-foreground">0%</span>
        <DemoRange
          min={0}
          max={100}
          aria-label="Live input value"
          value={value}
          onChange={(event) => setValue(Number(event.target.value))}
          className="flex-1"
        />
        <span className="font-mono text-2xs tabular-nums text-muted-foreground">100%</span>
      </CardFooter>
    </Card>
  );
}
