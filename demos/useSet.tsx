"use client";

import { useState } from "react";
import { Check, Minus, Plus, RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { DemoChip, DemoPanel, DemoSegmented, DemoStats } from "@/components/demo-kit";
import { useSet } from "@/hooks/useSet";

const TOPICS = ["TypeScript", "React 19", "SSR", "Tailwind", "Signals", "WASM"] as const;
const PROBE_KEYS = ["TypeScript", "SSR", "WASM"] as const;
type ProbeKey = (typeof PROBE_KEYS)[number];

const PROBE_OPTIONS = PROBE_KEYS.map((key) => ({ label: key, value: key }));

export default function UseSetDemo() {
  const [set, { add, remove, toggle, clear, reset, has }] = useSet<string>([
    "TypeScript",
    "React 19",
  ]);
  const [probe, setProbe] = useState<ProbeKey>("TypeScript");

  const items = Array.from(set);
  const nextToAdd = TOPICS.find((topic) => !has(topic));
  const lastAdded = items[items.length - 1];

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="probe key"
          showLabel
          options={PROBE_OPTIONS}
          value={probe}
          onChange={setProbe}
        />
        <DemoPanel className="flex flex-col gap-2">
          <div className="grid grid-cols-2 gap-1.5">
            {TOPICS.map((topic) => {
              const selected = has(topic);
              return (
                <DemoChip key={topic} pressed={selected} onClick={() => toggle(topic)}>
                  {selected ? (
                    <Check className="size-2.5 shrink-0" />
                  ) : (
                    <Plus className="size-2.5 shrink-0" />
                  )}
                  <span className="truncate">{topic}</span>
                </DemoChip>
              );
            })}
          </div>
          <p className="border-t border-border pt-2 font-mono text-2xs break-words text-muted-foreground">
            {items.length > 0
              ? `Set(${set.size}) { ${items.map((item) => `"${item}"`).join(", ")} }`
              : "Set(0) {}"}
          </p>
        </DemoPanel>
      </CardContent>
      <DemoStats
        items={[
          { label: "size", value: `${set.size}/${TOPICS.length}` },
          { label: "has(probe)", value: String(has(probe)) },
        ]}
      />
      <CardFooter className="border-t">
        <Button
          variant="primary"
          size="compact"
          leadingIcon={Plus}
          disabled={!nextToAdd}
          onClick={() => {
            if (nextToAdd) {
              add(nextToAdd);
            }
          }}
          className="flex-1"
        >
          Add
        </Button>
        <Button
          variant="secondary"
          size="compact"
          leadingIcon={Minus}
          disabled={!lastAdded}
          onClick={() => {
            if (lastAdded) {
              remove(lastAdded);
            }
          }}
        >
          Remove
        </Button>
        <Button
          variant="secondary"
          size="icon-compact"
          onClick={reset}
          aria-label="Reset set to initial values"
        >
          <RotateCcw />
        </Button>
        <Button
          variant="secondary"
          size="icon-compact"
          disabled={set.size === 0}
          onClick={clear}
          aria-label="Clear all set values"
        >
          <Trash2 />
        </Button>
      </CardFooter>
    </Card>
  );
}
