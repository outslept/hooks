"use client";
import * as React from "react";
import { Minus, Plus, RotateCcw } from "lucide-react";
import { useControllableState } from "@/hooks/useControllableState";
import { DemoScreen, DemoSegmented, DemoStats } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

type ControlMode = "controlled" | "uncontrolled";

const MODES: Array<DemoSegmentedOption<ControlMode>> = [
  { label: "controlled", value: "controlled" },
  { label: "uncontrolled", value: "uncontrolled" },
];

function ControllableCounter({
  value,
  defaultValue,
  onChange,
}: {
  value?: number;
  defaultValue: number;
  onChange?: (next: number) => void;
}) {
  const [count, setCount, isControlled] = useControllableState<number>({
    value,
    defaultValue,
    onChange,
  });

  return (
    <DemoScreen active={isControlled} corners>
      <div className="flex h-24 w-full flex-col items-center justify-center gap-2">
        <div className="flex items-center gap-4 font-mono tabular-nums">
          <Button
            size="icon-compact"
            variant="secondary"
            onClick={() => setCount((c) => c - 1)}
            aria-label="Decrement child state"
          >
            <Minus />
          </Button>
          <span className="min-w-[3ch] text-center text-2xl font-semibold text-foreground">
            {count}
          </span>
          <Button
            size="icon-compact"
            variant="secondary"
            onClick={() => setCount((c) => c + 1)}
            aria-label="Increment child state"
          >
            <Plus />
          </Button>
        </div>
        <Badge size="compact" variant="code" className="font-mono">
          isControlled: {String(isControlled)}
        </Badge>
      </div>
    </DemoScreen>
  );
}

export function UseControllableStateDemo() {
  const [mode, setMode] = React.useState<ControlMode>("controlled");
  const [parentValue, setParentValue] = React.useState(10);

  const isControlledMode = mode === "controlled";

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented label="Control mode" options={MODES} value={mode} onChange={setMode} />
        <ControllableCounter
          key={mode}
          value={isControlledMode ? parentValue : undefined}
          defaultValue={parentValue}
          onChange={setParentValue}
        />
      </CardContent>
      <DemoStats
        items={[
          { label: "parent state", value: String(parentValue) },
          { label: "prop value", value: isControlledMode ? String(parentValue) : "undefined" },
        ]}
      />
      <CardFooter className="border-t">
        <Button
          size="compact"
          variant="secondary"
          leadingIcon={Plus}
          onClick={() => setParentValue((v) => v + 10)}
          className="flex-1 font-mono"
        >
          Parent +10
        </Button>
        <Button
          size="compact"
          variant="secondary"
          leadingIcon={RotateCcw}
          onClick={() => setParentValue(10)}
        >
          Reset
        </Button>
      </CardFooter>
    </Card>
  );
}

export default UseControllableStateDemo;
