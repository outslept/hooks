"use client";

import { useRef, useState } from "react";
import { Plus, RotateCcw, Trash2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { DemoLabel, DemoPanel, DemoSegmented, usePulse } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { useMap } from "@/hooks/useMap";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

const KEYS = ["cache", "retry", "timeout", "workers"] as const;

type ConfigKey = (typeof KEYS)[number];

const KEY_OPTIONS: Array<DemoSegmentedOption<ConfigKey>> = KEYS.map((key) => ({
  label: key,
  value: key,
}));

const INITIAL_ENTRIES: ReadonlyArray<readonly [ConfigKey, number]> = [
  ["cache", 12],
  ["retry", 3],
  ["workers", 4],
];

const cellButtonClass =
  "outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring pointer-hover:hover:bg-accent";

export default function UseMapDemo() {
  const [map, { set, remove, clear, reset, get, has }] = useMap<ConfigKey, number>(INITIAL_ENTRIES);
  const [activeKey, setActiveKey] = useState<ConfigKey>("cache");
  const frameRef = useRef<HTMLDivElement>(null);

  usePulse(frameRef, KEYS.map((key) => `${key}=${get(key) ?? ""}`).join("|"));

  const incrementKey = (key: ConfigKey) => {
    const current = get(key) ?? 0;
    set(key, current + 1);
    setActiveKey(key);
  };

  const toggleKeyPresence = (key: ConfigKey) => {
    if (has(key)) {
      remove(key);
    } else {
      set(key, 1);
    }
    setActiveKey(key);
  };

  const activeVal = get(activeKey);

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Active map key"
          options={KEY_OPTIONS}
          value={activeKey}
          onChange={setActiveKey}
        />

        <div ref={frameRef}>
          <DemoPanel>
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2 border-b border-border pb-2">
                <DemoLabel>get(&quot;{activeKey}&quot;)</DemoLabel>
                <Badge
                  variant={activeVal !== undefined ? "default" : "secondary"}
                  size="compact"
                  className="font-mono tabular-nums"
                >
                  {activeVal !== undefined ? activeVal : "undefined"}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {KEYS.map((key) => {
                  const present = has(key);
                  const val = get(key);

                  return (
                    <div
                      key={key}
                      className={cn(
                        "flex items-center justify-between border font-mono text-2xs tabular-nums",
                        present
                          ? activeKey === key
                            ? "border-link bg-card text-foreground"
                            : "border-border bg-card text-foreground"
                          : "border-dashed border-border text-muted-foreground",
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => incrementKey(key)}
                        className={cn(
                          "min-w-0 flex-1 truncate px-2 py-1.5 text-left",
                          cellButtonClass,
                        )}
                      >
                        <span>{key}: </span>
                        <strong className="font-bold">{val ?? "—"}</strong>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleKeyPresence(key)}
                        aria-label={present ? `Remove ${key}` : `Set ${key}`}
                        className={cn(
                          "inline-flex size-6 shrink-0 items-center justify-center",
                          cellButtonClass,
                        )}
                      >
                        {present ? "×" : "+"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </DemoPanel>
        </div>
      </CardContent>

      <CardFooter className="justify-between gap-1.5 border-t">
        <Button
          variant="primary"
          size="compact"
          onClick={() => incrementKey(activeKey)}
          leadingIcon={Plus}
        >
          Add 1 to {activeKey}
        </Button>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon-compact"
            onClick={() => reset()}
            aria-label="Reset map"
          >
            <RotateCcw className="size-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon-compact"
            onClick={() => clear()}
            disabled={map.size === 0}
            aria-label="Clear map"
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
