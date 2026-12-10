"use client";

import { useRef, useState } from "react";
import { ArrowRight, Minus, Plus, RotateCcw } from "lucide-react";
import { usePrevious } from "@/hooks/usePrevious";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { DemoLabel, DemoPanel, DemoSegmented, DemoStats, usePulse } from "@/components/demo-kit";

type Step = 1 | 5 | 10;

const STEPS: Array<{ label: string; value: Step; id: string }> = [
  { label: "±1", value: 1, id: "1" },
  { label: "±5", value: 5, id: "5" },
  { label: "±10", value: 10, id: "10" },
];

export default function UsePreviousDemo() {
  const [count, setCount] = useState(0);
  const [step, setStep] = useState<Step>(1);
  const panelRef = useRef<HTMLDivElement>(null);
  const prevCount = usePrevious(count);

  usePulse(panelRef, count);

  const delta = prevCount !== undefined ? count - prevCount : null;

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Step increment size"
          options={STEPS}
          value={step}
          onChange={setStep}
        />
        <div ref={panelRef}>
          <DemoPanel>
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
              <div className="flex flex-col gap-0.5">
                <DemoLabel>previous</DemoLabel>
                <span className="font-mono text-xl font-bold text-muted-foreground tabular-nums">
                  {prevCount ?? "undefined"}
                </span>
              </div>
              <ArrowRight aria-hidden className="size-3.5 text-muted-foreground" />
              <div className="flex flex-col items-end gap-0.5">
                <DemoLabel>current</DemoLabel>
                <span className="font-mono text-xl font-bold text-foreground tabular-nums">
                  {count}
                </span>
              </div>
            </div>
          </DemoPanel>
        </div>
      </CardContent>
      <DemoStats
        items={[
          { label: "ref", value: String(prevCount) },
          {
            label: "delta",
            value: delta === null ? "—" : delta > 0 ? `+${delta}` : String(delta),
          },
        ]}
      />
      <CardFooter className="gap-1.5 border-t">
        <Button
          variant="primary"
          size="compact"
          onClick={() => setCount(count + step)}
          leadingIcon={Plus}
          className="flex-1 font-mono tabular-nums"
        >
          Add {step}
        </Button>
        <Button
          variant="secondary"
          size="compact"
          onClick={() => setCount(count - step)}
          leadingIcon={Minus}
          className="flex-1 font-mono tabular-nums"
        >
          Sub {step}
        </Button>
        <Button
          variant="ghost"
          size="icon-compact"
          onClick={() => setCount(0)}
          disabled={count === 0}
          aria-label="Reset count to zero"
        >
          <RotateCcw className="size-3.5" />
        </Button>
      </CardFooter>
    </Card>
  );
}
