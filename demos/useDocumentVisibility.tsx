"use client";
import { useEffect, useRef, useState } from "react";
import { EyeIcon, EyeOffIcon, RotateCcwIcon } from "lucide-react";
import { useDocumentVisibility } from "@/hooks/useDocumentVisibility";
import { DemoReadout, DemoStats } from "@/components/demo-kit";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

export default function UseDocumentVisibilityDemo() {
  const visibility = useDocumentVisibility();
  const [awayCount, setAwayCount] = useState(0);
  const [lastAwayMs, setLastAwayMs] = useState<number | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);

  const prevVisibilityRef = useRef<DocumentVisibilityState>(visibility);
  const hiddenSinceRef = useRef<number | null>(null);
  const simTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const restoreNativeVisibility = () => {
    if (simTimerRef.current !== null) {
      clearTimeout(simTimerRef.current);
      simTimerRef.current = null;
    }
    if (typeof document !== "undefined") {
      delete (document as { visibilityState?: DocumentVisibilityState }).visibilityState;
      document.dispatchEvent(new Event("visibilitychange"));
    }
    setIsSimulating(false);
  };

  useEffect(() => {
    if (typeof document === "undefined") {
      return;
    }

    const handleVisibilityChange = () => {
      const current = document.visibilityState;
      const prev = prevVisibilityRef.current;
      if (prev === current) {
        return;
      }
      prevVisibilityRef.current = current;

      if (current === "hidden") {
        hiddenSinceRef.current = performance.now();
        setAwayCount((c) => c + 1);
      } else if (current === "visible" && hiddenSinceRef.current !== null) {
        const elapsed = Math.max(0, performance.now() - hiddenSinceRef.current);
        hiddenSinceRef.current = null;
        setLastAwayMs(Math.round(elapsed));
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  // Drop the own-property override on unmount so the real visibilityState shows through again.
  useEffect(() => {
    return () => {
      if (simTimerRef.current !== null) {
        clearTimeout(simTimerRef.current);
      }
      if (typeof document !== "undefined") {
        delete (document as { visibilityState?: DocumentVisibilityState }).visibilityState;
      }
    };
  }, []);

  const triggerSimulatedAway = () => {
    if (typeof document === "undefined") {
      return;
    }
    if (isSimulating) {
      restoreNativeVisibility();
      return;
    }
    setIsSimulating(true);
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      get: () => "hidden",
    });
    document.dispatchEvent(new Event("visibilitychange"));
    simTimerRef.current = setTimeout(() => {
      restoreNativeVisibility();
    }, 1200);
  };

  const resetStats = () => {
    setAwayCount(0);
    setLastAwayMs(null);
  };

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoReadout live value={visibility} caption="Switch the browser tab or simulate it" />
      </CardContent>
      <DemoStats
        items={[
          { label: "away count", value: String(awayCount) },
          {
            label: "last away",
            value: lastAwayMs !== null ? `${(lastAwayMs / 1000).toFixed(1)}s` : "—",
          },
        ]}
      />
      <CardFooter className="border-t">
        <Button
          variant={isSimulating ? "secondary" : "primary"}
          size="compact"
          leadingIcon={isSimulating ? EyeIcon : EyeOffIcon}
          onClick={triggerSimulatedAway}
          className="flex-1"
        >
          {isSimulating ? "Restore visible" : "Simulate away (1.2s)"}
        </Button>
        <Button
          variant="secondary"
          size="compact"
          leadingIcon={RotateCcwIcon}
          onClick={resetStats}
          disabled={awayCount === 0}
        >
          Reset
        </Button>
      </CardFooter>
    </Card>
  );
}
