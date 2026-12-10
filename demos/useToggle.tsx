"use client";

import { useRef, useState } from "react";
import type { MouseEvent } from "react";
import { Repeat } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { DemoPanel, DemoReadout, DemoSegmented, usePulse } from "@/components/demo-kit";
import { useToggle } from "@/hooks/useToggle";

const BOOL_OPTIONS = [
  { label: "false", value: false },
  { label: "true", value: true },
];

export default function UseToggleDemo() {
  const [value, toggle] = useToggle(false);
  const [lastCall, setLastCall] = useState("defaultValue: false");
  const readoutRef = useRef<HTMLDivElement>(null);

  // Keyed on the last call, not the value: `toggle(true)` on an already true value is still an event.
  usePulse(readoutRef, lastCall);

  const handleDirectToggle = (event: MouseEvent<HTMLButtonElement>) => {
    toggle(event);
    setLastCall("onClick={toggle}");
  };

  const handleExplicitToggle = (next: boolean) => {
    toggle(next);
    setLastCall(`toggle(${String(next)})`);
  };

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="explicit value"
          showLabel
          options={BOOL_OPTIONS}
          value={value}
          onChange={handleExplicitToggle}
        />
        <DemoPanel>
          <DemoReadout ref={readoutRef} live value={String(value)} caption={lastCall} />
        </DemoPanel>
      </CardContent>
      <CardFooter className="border-t">
        <Button
          variant="primary"
          size="compact"
          leadingIcon={Repeat}
          onClick={handleDirectToggle}
          className="w-full font-mono"
        >
          toggle()
        </Button>
      </CardFooter>
    </Card>
  );
}
