"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { DemoPanel, DemoSegmented, DemoStats } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { useKeyPress } from "@/hooks/useKeyPress";
import { Card, CardContent } from "@/components/ui/card";

const PREVENT_OPTIONS: Array<DemoSegmentedOption<boolean>> = [
  { id: "prevent", label: "preventDefault", value: true },
  { id: "default", label: "default", value: false },
];

export default function UseKeyPressDemo() {
  const [preventDefault, setPreventDefault] = useState<boolean>(true);

  const isShift = useKeyPress("shift");
  const isEnter = useKeyPress("Enter", { preventDefault });
  const isUp = useKeyPress(["ArrowUp", "w"], { preventDefault });

  const keys = [
    { id: "shift", label: "Shift", sub: "shift", eventKey: "Shift", active: isShift },
    { id: "enter", label: "Enter ↵", sub: "Enter", eventKey: "Enter", active: isEnter },
    { id: "up", label: "↑ / W", sub: "ArrowUp, w", eventKey: "ArrowUp", active: isUp },
  ];

  const activeCount = Number(isShift) + Number(isEnter) + Number(isUp);

  const dispatchKey = (type: "keydown" | "keyup", key: string) => {
    window.dispatchEvent(
      new KeyboardEvent(type, {
        key,
        shiftKey: key === "Shift" ? type === "keydown" : isShift,
        bubbles: true,
        cancelable: true,
      }),
    );
  };

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Prevent default behavior"
          options={PREVENT_OPTIONS}
          value={preventDefault}
          onChange={setPreventDefault}
        />

        <DemoPanel>
          <div className="grid grid-cols-3 gap-2">
            {keys.map((k) => (
              <button
                key={k.id}
                type="button"
                aria-pressed={k.active}
                onPointerDown={(e) => {
                  e.preventDefault();
                  dispatchKey("keydown", k.eventKey);
                }}
                onPointerUp={() => dispatchKey("keyup", k.eventKey)}
                onPointerLeave={() => {
                  if (k.active) {
                    dispatchKey("keyup", k.eventKey);
                  }
                }}
                onPointerCancel={() => dispatchKey("keyup", k.eventKey)}
                className={cn(
                  "flex flex-col items-center justify-center border px-2 py-3 select-none outline-none transition-colors focus-visible:border-border-focus focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
                  k.active
                    ? "border-link bg-mark text-mark-foreground"
                    : "border-border bg-card text-foreground pointer-hover:hover:bg-accent",
                )}
              >
                <span className="font-mono text-xs font-bold tabular-nums">{k.label}</span>
                <span
                  className={cn(
                    "mt-1 font-mono text-2xs tabular-nums",
                    k.active ? "text-mark-foreground" : "text-muted-foreground",
                  )}
                >
                  {k.active ? "pressed" : k.sub}
                </span>
              </button>
            ))}
          </div>
        </DemoPanel>
      </CardContent>

      <DemoStats
        items={[
          { label: "held keys", value: `${activeCount} / 3` },
          { label: "event mode", value: preventDefault ? "prevent" : "default" },
        ]}
      />
    </Card>
  );
}
