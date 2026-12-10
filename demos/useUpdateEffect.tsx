"use client";

import { useEffect, useRef, useState } from "react";
import { Plus, RefreshCw, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { DemoPanel, DemoReadout, DemoStats } from "@/components/demo-kit";
import { useUpdateEffect } from "@/hooks/useUpdateEffect";

function UpdateEffectStage({ onRemount }: { onRemount: () => void }) {
  const [state, setState] = useState({ dep: 0, renders: 1 });
  const runsRef = useRef(0);
  const runsNodeRef = useRef<HTMLSpanElement>(null);
  const statusNodeRef = useRef<HTMLSpanElement>(null);

  useUpdateEffect(() => {
    runsRef.current += 1;
  }, [state.dep]);

  // The counter is written straight to the DOM: routing it through state would add a render of
  // its own and distort the "total renders" stat this demo is comparing it against. Declared
  // after the hook so it runs after the increment within the same commit.
  // oxlint-disable-next-line @nkzw/require-use-effect-arguments -- runs after every commit on purpose: it mirrors the latest run count into the DOM
  useEffect(() => {
    const runs = runsRef.current;
    if (runsNodeRef.current) {
      runsNodeRef.current.textContent = String(runs);
    }
    if (statusNodeRef.current) {
      statusNodeRef.current.textContent =
        runs === 0
          ? "runs · mount skipped"
          : runs === 1
            ? "run · effect fired"
            : "runs · effect fired";
    }
  });

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoPanel>
          <DemoReadout
            value={<span ref={runsNodeRef}>0</span>}
            caption={<span ref={statusNodeRef}>runs · mount skipped</span>}
          />
        </DemoPanel>
      </CardContent>
      <DemoStats
        items={[
          { label: "dependency", value: `dep = ${state.dep}` },
          { label: "total renders", value: state.renders },
        ]}
      />
      <CardFooter className="border-t">
        <Button
          variant="primary"
          size="compact"
          leadingIcon={Plus}
          onClick={() => setState((s) => ({ dep: s.dep + 1, renders: s.renders + 1 }))}
          className="flex-1"
        >
          Update dep
        </Button>
        <Button
          variant="secondary"
          size="compact"
          leadingIcon={RefreshCw}
          onClick={() => setState((s) => ({ ...s, renders: s.renders + 1 }))}
        >
          Re-render
        </Button>
        <Button
          variant="secondary"
          size="icon-compact"
          onClick={onRemount}
          aria-label="Remount component"
        >
          <RotateCcw />
        </Button>
      </CardFooter>
    </Card>
  );
}

export default function UseUpdateEffectDemo() {
  const [mountKey, setMountKey] = useState(0);
  return <UpdateEffectStage key={mountKey} onRemount={() => setMountKey((key) => key + 1)} />;
}
