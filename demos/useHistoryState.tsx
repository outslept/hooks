"use client";

import { useState } from "react";
import { PlusIcon, Redo2Icon, RotateCcwIcon, Trash2Icon, Undo2Icon } from "lucide-react";
import { useHistoryState } from "@/hooks/useHistoryState";
import { DemoLabel, DemoPanel, DemoSegmented, DemoStats } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const CAPACITY_OPTIONS: Array<DemoSegmentedOption<number>> = [
  { label: "cap 3", value: 3, id: "3" },
  { label: "cap 5", value: 5, id: "5" },
  { label: "cap 10", value: 10, id: "10" },
];

export default function UseHistoryStateDemo() {
  const [capacity, setCapacity] = useState<number>(5);
  const [stepCounter, setStepCounter] = useState<number>(2);

  const { state, set, undo, redo, clear, reset, canUndo, canRedo, past, future } =
    useHistoryState<string>("v1: Initial draft", capacity);

  const commitStep = () => {
    const nextVersion = stepCounter;
    setStepCounter((c) => c + 1);
    set(`v${nextVersion}: Snapshot #${nextVersion}`);
  };

  const hasHistory = canUndo || canRedo;
  const lastPast = past.length > 0 ? past[past.length - 1] : null;
  const nextFuture = future.length > 0 ? future[0] : null;

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="History capacity"
          options={CAPACITY_OPTIONS}
          value={capacity}
          onChange={setCapacity}
        />
        <DemoPanel>
          <div className="flex min-w-0 flex-col gap-0.5">
            <DemoLabel>present snapshot</DemoLabel>
            <span className="truncate font-mono text-xs font-semibold text-foreground">
              {state || "empty"}
            </span>
          </div>
        </DemoPanel>
        <div className="flex items-center gap-1.5">
          <Input
            size="compact"
            type="text"
            value={state}
            onChange={(e) => set(e.target.value)}
            placeholder="Edit present state..."
            aria-label="Present history state"
            className="min-w-0 flex-1 font-mono"
          />
          <Button
            variant="primary"
            size="compact"
            leadingIcon={PlusIcon}
            onClick={commitStep}
            className="shrink-0 font-mono"
          >
            Step
          </Button>
        </div>
      </CardContent>
      <DemoStats
        items={[
          { label: `past (${past.length}/${capacity})`, value: lastPast ?? "—" },
          { label: `future (${future.length})`, value: nextFuture ?? "—" },
        ]}
      />
      <CardFooter className="border-t">
        <Button
          variant="secondary"
          size="compact"
          leadingIcon={Undo2Icon}
          onClick={undo}
          disabled={!canUndo}
          className="flex-1"
        >
          Undo
        </Button>
        <Button
          variant="secondary"
          size="compact"
          leadingIcon={Redo2Icon}
          onClick={redo}
          disabled={!canRedo}
          className="flex-1"
        >
          Redo
        </Button>
        <Button
          variant="secondary"
          size="icon-compact"
          onClick={clear}
          disabled={!hasHistory}
          aria-label="Clear history"
        >
          <Trash2Icon />
        </Button>
        <Button
          variant="secondary"
          size="icon-compact"
          onClick={() => {
            setStepCounter(2);
            reset("v1: Initial draft");
          }}
          aria-label="Reset history state"
        >
          <RotateCcwIcon />
        </Button>
      </CardFooter>
    </Card>
  );
}
