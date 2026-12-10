"use client";

import { useRef, useState } from "react";
import { ShieldAlert } from "lucide-react";
import { cn } from "@/lib/cn";
import { DemoLabel, DemoStats } from "@/components/demo-kit";
import { useOnClickOutside } from "@/hooks/useOnClickOutside";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

export default function UseOnClickOutsideDemo() {
  const boxRef = useRef<HTMLButtonElement>(null);
  const ignoreButtonRef = useRef<HTMLButtonElement>(null);
  const [outsideCount, setOutsideCount] = useState(0);
  const [insideCount, setInsideCount] = useState(0);
  const [lastEvent, setLastEvent] = useState<"inside" | "outside" | "idle">("idle");

  // The second target makes clicks on the ignored button count as inside.
  useOnClickOutside([boxRef, ignoreButtonRef], () => {
    setOutsideCount((c) => c + 1);
    setLastEvent("outside");
  });

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <DemoLabel>last event</DemoLabel>
          <Badge
            variant={
              lastEvent === "outside" ? "warning" : lastEvent === "inside" ? "default" : "secondary"
            }
            size="compact"
          >
            {lastEvent}
          </Badge>
        </div>

        <button
          ref={boxRef}
          type="button"
          onClick={() => {
            setInsideCount((c) => c + 1);
            setLastEvent("inside");
          }}
          className={cn(
            "flex h-28 w-full flex-col items-center justify-center gap-1 border border-dashed bg-subtle px-4 text-center transition-colors outline-none select-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
            lastEvent === "inside" ? "border-link" : "border-border pointer-hover:hover:bg-accent",
          )}
        >
          <span className="font-mono text-xs font-bold text-foreground">Protected zone</span>
          <span className="text-2xs text-muted-foreground">
            Click here, or anywhere else except the ignored button
          </span>
        </button>
      </CardContent>

      <DemoStats
        items={[
          { label: "inside clicks", value: String(insideCount) },
          { label: "outside clicks", value: String(outsideCount) },
        ]}
      />

      <CardFooter className="gap-1.5 border-t">
        <Button
          ref={ignoreButtonRef}
          variant="secondary"
          size="compact"
          leadingIcon={ShieldAlert}
          className="flex-1"
        >
          Ignored button
        </Button>
        <Button
          variant="ghost"
          size="compact"
          onClick={() => {
            setInsideCount(0);
            setOutsideCount(0);
            setLastEvent("idle");
          }}
        >
          Reset
        </Button>
      </CardFooter>
    </Card>
  );
}
