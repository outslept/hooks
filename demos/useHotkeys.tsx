"use client";

import { useRef, useState } from "react";
import { PowerIcon, PowerOffIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { useHotkeys } from "@/hooks/useHotkeys";
import { DemoReadout, DemoSegmented, usePulse } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

type EventMode = "keydown" | "keyup";

const EVENT_OPTIONS: Array<DemoSegmentedOption<EventMode>> = [
  { label: "keydown", value: "keydown" },
  { label: "keyup", value: "keyup" },
];

const SHORTCUTS = [
  { combo: "shift+up", label: "Shift + ↑", key: "ArrowUp" },
  { combo: "shift+down", label: "Shift + ↓", key: "ArrowDown" },
  { combo: "shift+r", label: "Shift + R", key: "r" },
] as const;

export default function UseHotkeysDemo() {
  const [count, setCount] = useState(0);
  const [hits, setHits] = useState(0);
  const [lastCombo, setLastCombo] = useState<string>("none");
  const [enabled, setEnabled] = useState<boolean>(true);
  const [eventMode, setEventMode] = useState<EventMode>("keydown");
  const frameRef = useRef<HTMLDivElement>(null);

  // `hits` is the pulse trigger: Shift+R can leave `count` at 0, which would not flash.
  usePulse(frameRef, hits);

  useHotkeys(
    ["shift+up", "shift+down", "shift+r"],
    (_event, combo) => {
      if (combo === "shift+up") {
        setCount((c) => c + 1);
      } else if (combo === "shift+down") {
        setCount((c) => c - 1);
      } else {
        setCount(0);
      }
      setLastCombo(combo);
      setHits((h) => h + 1);
    },
    {
      enabled,
      preventDefault: true,
      event: eventMode,
    },
  );

  const triggerCombo = (key: string) => {
    window.dispatchEvent(
      new KeyboardEvent(eventMode, {
        key,
        shiftKey: true,
        bubbles: true,
        cancelable: true,
      }),
    );
  };

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Keyboard event type"
          options={EVENT_OPTIONS}
          value={eventMode}
          onChange={setEventMode}
        />
        <div ref={frameRef} className={cn(!enabled && "opacity-50")}>
          <DemoReadout live value={String(count)} caption={`matched combo: ${lastCombo}`} />
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {SHORTCUTS.map((item) => {
            const isLast = lastCombo === item.combo;
            return (
              <Button
                key={item.combo}
                variant="secondary"
                size="compact"
                active={isLast}
                onClick={() => triggerCombo(item.key)}
                disabled={!enabled}
                className="font-mono text-2xs"
              >
                {item.label}
              </Button>
            );
          })}
        </div>
      </CardContent>
      <CardFooter className="justify-between border-t">
        <span className="font-mono text-2xs text-muted-foreground tabular-nums">
          enabled: <strong className="text-foreground">{String(enabled)}</strong>
        </span>
        <Button
          variant={enabled ? "secondary" : "primary"}
          size="compact"
          leadingIcon={enabled ? PowerOffIcon : PowerIcon}
          onClick={() => setEnabled((prev) => !prev)}
        >
          {enabled ? "Disable" : "Enable"}
        </Button>
      </CardFooter>
    </Card>
  );
}
