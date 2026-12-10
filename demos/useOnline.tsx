"use client";

import { useEffect, useRef, useState } from "react";
import { Wifi, WifiOff } from "lucide-react";
import { useOnline } from "@/hooks/useOnline";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { DemoReadout, DemoScreen, DemoSegmented, DemoStats, usePulse } from "@/components/demo-kit";

type ModeId = "system" | "online" | "offline";

const MODES: Array<{ label: string; value: ModeId }> = [
  { label: "system", value: "system" },
  { label: "online", value: "online" },
  { label: "offline", value: "offline" },
];

function applyOnlineMode(mode: ModeId) {
  if (typeof window === "undefined") {
    return;
  }
  if (mode === "system") {
    // The own property shadows the prototype getter; deleting it restores the real value.
    delete (window.navigator as { onLine?: boolean }).onLine;
    window.dispatchEvent(new Event(window.navigator.onLine ? "online" : "offline"));
  } else {
    const nextValue = mode === "online";
    Object.defineProperty(window.navigator, "onLine", {
      value: nextValue,
      configurable: true,
    });
    window.dispatchEvent(new Event(nextValue ? "online" : "offline"));
  }
}

export default function UseOnlineDemo() {
  const isOnline = useOnline();
  const [mode, setMode] = useState<ModeId>("system");
  const [transitions, setTransitions] = useState(0);
  const frameRef = useRef<HTMLDivElement>(null);
  const previousRef = useRef(isOnline);

  usePulse(frameRef, isOnline);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined") {
        delete (window.navigator as { onLine?: boolean }).onLine;
      }
    };
  }, []);

  useEffect(() => {
    // Compare against the last seen value so StrictMode's double effect cannot add a phantom transition.
    if (previousRef.current === isOnline) {
      return;
    }
    previousRef.current = isOnline;
    setTransitions((count) => count + 1);
  }, [isOnline]);

  const selectMode = (nextMode: ModeId) => {
    setMode(nextMode);
    applyOnlineMode(nextMode);
  };

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Network state mode"
          options={MODES}
          value={mode}
          onChange={selectMode}
        />
        <div ref={frameRef}>
          <DemoScreen active={isOnline}>
            <div className="flex items-center justify-center gap-3">
              {isOnline ? (
                <Wifi aria-hidden className="size-4 text-success" />
              ) : (
                <WifiOff aria-hidden className="size-4 text-destructive" />
              )}
              <DemoReadout
                value={isOnline ? "online" : "offline"}
                caption={isOnline ? "connected" : "disconnected"}
                live
              />
            </div>
          </DemoScreen>
        </div>
      </CardContent>
      <DemoStats
        items={[
          { label: "state", value: String(isOnline) },
          { label: "transitions", value: String(transitions) },
        ]}
      />
      <CardFooter className="border-t">
        <Button
          variant={isOnline ? "secondary" : "primary"}
          size="compact"
          onClick={() => selectMode(isOnline ? "offline" : "online")}
          leadingIcon={isOnline ? WifiOff : Wifi}
          className="w-full"
        >
          {isOnline ? "Simulate offline" : "Simulate online"}
        </Button>
      </CardFooter>
    </Card>
  );
}
