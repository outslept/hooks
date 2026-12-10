"use client";

import { useRef, useState } from "react";
import { Lock, Sun, Unlock } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { DemoPanel, DemoReadout, DemoSegmented, DemoStats, usePulse } from "@/components/demo-kit";
import { useWakeLock } from "@/hooks/useWakeLock";

const REACQUIRE_OPTIONS = [
  { label: "true", value: true },
  { label: "false", value: false },
];

export default function UseWakeLockDemo() {
  const [enabled, setEnabled] = useState(false);
  const [reacquireOnVisible, setReacquireOnVisible] = useState(true);
  const readoutRef = useRef<HTMLDivElement>(null);

  const { isSupported, isLocked, error } = useWakeLock(enabled, { reacquireOnVisible });

  const status = error ? "error" : !isSupported ? "unsupported" : isLocked ? "locked" : "released";
  const caption = error
    ? error.message
    : !isSupported
      ? "navigator.wakeLock unavailable"
      : isLocked
        ? "screen: awake"
        : "screen: normal sleep";

  usePulse(readoutRef, status);

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="reacquire"
          showLabel
          options={REACQUIRE_OPTIONS}
          value={reacquireOnVisible}
          onChange={setReacquireOnVisible}
        />
        <DemoPanel>
          <DemoReadout
            ref={readoutRef}
            live
            value={
              <span
                className={cn(
                  "inline-flex items-center gap-1.5",
                  status === "error" && "text-destructive",
                  status === "unsupported" && "text-muted-foreground",
                )}
              >
                {status === "locked" && <Sun className="size-4" />}
                {status}
              </span>
            }
            caption={caption}
          />
        </DemoPanel>
      </CardContent>
      <DemoStats
        items={[
          { label: "api support", value: isSupported ? "supported" : "unsupported" },
          { label: "on visible", value: reacquireOnVisible ? "reacquire" : "manual" },
        ]}
      />
      <CardFooter className="border-t">
        <Button
          variant={enabled ? "secondary" : "primary"}
          size="compact"
          className="w-full"
          disabled={!isSupported}
          onClick={() => setEnabled((prev) => !prev)}
          leadingIcon={enabled ? Unlock : Lock}
        >
          {enabled ? "Release wake lock" : "Acquire wake lock"}
        </Button>
      </CardFooter>
    </Card>
  );
}
