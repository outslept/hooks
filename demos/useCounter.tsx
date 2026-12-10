"use client";
import { useState } from "react";
import { MinusIcon, PlusIcon, RotateCcwIcon } from "lucide-react";
import { useCounter } from "@/hooks/useCounter";
import { DemoMeter, DemoPanel, DemoSegmented, DemoStats } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

const MIN = 0;
const MAX = 10;
const INITIAL = 5;

const STEP_OPTIONS: Array<DemoSegmentedOption<number>> = [
  { label: "±1", value: 1 },
  { label: "±3", value: 3 },
];

export default function UseCounterDemo() {
  const [step, setStep] = useState<number>(1);
  const { count, inc, dec, set, reset } = useCounter(INITIAL, {
    min: MIN,
    max: MAX,
  });

  const progress = (count - MIN) / (MAX - MIN);
  const atMin = count <= MIN;
  const atMax = count >= MAX;

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented label="Step delta" options={STEP_OPTIONS} value={step} onChange={setStep} />
        <DemoPanel>
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <Button
                variant="secondary"
                size="compact"
                leadingIcon={MinusIcon}
                onClick={() => dec(step)}
                disabled={atMin}
                aria-label={`Decrement by ${step}`}
                className="w-14 font-mono tabular-nums"
              >
                {step}
              </Button>
              <output className="font-mono text-2xl font-semibold text-foreground tabular-nums">
                {count}
              </output>
              <Button
                variant="primary"
                size="compact"
                leadingIcon={PlusIcon}
                onClick={() => inc(step)}
                disabled={atMax}
                aria-label={`Increment by ${step}`}
                className="w-14 font-mono tabular-nums"
              >
                {step}
              </Button>
            </div>
            <DemoMeter value={progress} />
          </div>
        </DemoPanel>
      </CardContent>
      <DemoStats
        items={[
          { label: "bound", value: atMin ? "min limit" : atMax ? "max limit" : "in range" },
          { label: "step", value: `±${step} per click` },
        ]}
      />
      <CardFooter className="border-t">
        <Button
          variant="secondary"
          size="compact"
          onClick={() => set(MIN)}
          disabled={count === MIN}
          className="flex-1 font-mono tabular-nums"
        >
          Min ({MIN})
        </Button>
        <Button
          variant="secondary"
          size="compact"
          onClick={() => set(MAX)}
          disabled={count === MAX}
          className="flex-1 font-mono tabular-nums"
        >
          Max ({MAX})
        </Button>
        <Button
          variant="secondary"
          size="compact"
          leadingIcon={RotateCcwIcon}
          onClick={reset}
          disabled={count === INITIAL}
          aria-label={`Reset to ${INITIAL}`}
          className="font-mono tabular-nums"
        >
          {INITIAL}
        </Button>
      </CardFooter>
    </Card>
  );
}
