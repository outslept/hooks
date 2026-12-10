"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { Lock, Unlock } from "lucide-react";
import { DemoReadout, DemoSegmented, DemoStats, usePulse } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { useLockBodyScroll } from "@/hooks/useLockBodyScroll";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

const GAP_OPTIONS: Array<DemoSegmentedOption<boolean>> = [
  { id: "gap-true", label: "gap: true", value: true },
  { id: "gap-false", label: "gap: false", value: false },
];

function subscribeToBodyStyle(callback: () => void) {
  if (typeof document === "undefined") {
    return () => {};
  }

  const observer = new MutationObserver(callback);
  observer.observe(document.body, {
    attributes: true,
    attributeFilter: ["style"],
  });

  return () => observer.disconnect();
}

function getBodyOverflowSnapshot(): string {
  return typeof document !== "undefined" ? document.body.style.overflow || "visible" : "visible";
}

function getServerOverflowSnapshot(): string {
  return "visible";
}

function getBodyPaddingRightSnapshot(): string {
  return typeof document !== "undefined" ? document.body.style.paddingRight || "0px" : "0px";
}

function getServerPaddingRightSnapshot(): string {
  return "0px";
}

export default function UseLockBodyScrollDemo() {
  const [locked, setLocked] = useState(false);
  const [reserveGap, setReserveGap] = useState(true);
  const frameRef = useRef<HTMLDivElement>(null);

  useLockBodyScroll(locked, { reserveScrollBarGap: reserveGap });

  const overflow = useSyncExternalStore(
    subscribeToBodyStyle,
    getBodyOverflowSnapshot,
    getServerOverflowSnapshot,
  );
  const paddingRight = useSyncExternalStore(
    subscribeToBodyStyle,
    getBodyPaddingRightSnapshot,
    getServerPaddingRightSnapshot,
  );

  usePulse(frameRef, `${locked}|${reserveGap}`);

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Reserve scrollbar gap"
          options={GAP_OPTIONS}
          value={reserveGap}
          onChange={setReserveGap}
        />

        <div ref={frameRef}>
          <DemoReadout
            live
            value={locked ? "locked" : "unlocked"}
            caption={locked ? "scroll disabled" : "scroll active"}
          />
        </div>
      </CardContent>

      <DemoStats
        items={[
          { label: "overflow", value: overflow },
          { label: "padding right", value: paddingRight },
        ]}
      />

      <CardFooter className="border-t">
        <Button
          variant={locked ? "secondary" : "primary"}
          size="compact"
          onClick={() => setLocked((prev) => !prev)}
          leadingIcon={locked ? Unlock : Lock}
          className="w-full"
        >
          {locked ? "Unlock scroll" : "Lock scroll"}
        </Button>
      </CardFooter>
    </Card>
  );
}
