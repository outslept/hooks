"use client";

import { useState } from "react";
import { RotateCcwIcon } from "lucide-react";
import { useHydrated } from "@/hooks/useHydrated";
import { DemoPanel, DemoSegmented, DemoStats } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

type SnapshotMode = "client" | "ssr";

const SNAPSHOT_OPTIONS: Array<DemoSegmentedOption<SnapshotMode>> = [
  { label: "client", value: "client" },
  { label: "ssr fallback", value: "ssr" },
];

export default function UseHydratedDemo() {
  const isHydrated = useHydrated();
  const [mode, setMode] = useState<SnapshotMode>("client");
  const [mountCount, setMountCount] = useState(1);

  const effectiveHydrated = mode === "ssr" ? false : isHydrated;

  const timeZone = effectiveHydrated ? Intl.DateTimeFormat().resolvedOptions().timeZone : "UTC";
  const locale = effectiveHydrated ? navigator.language : "en";
  const dpr = effectiveHydrated ? `${window.devicePixelRatio}x` : "1x";

  return (
    <Card className="w-full max-w-80">
      <CardContent key={mountCount} className="flex flex-col gap-3">
        <DemoSegmented
          label="Hydration snapshot branch"
          options={SNAPSHOT_OPTIONS}
          value={mode}
          onChange={setMode}
        />
        <DemoPanel>
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-2xs text-muted-foreground">useHydrated()</span>
            <Badge variant={effectiveHydrated ? "default" : "warning"} size="compact">
              {String(effectiveHydrated)}
            </Badge>
          </div>
        </DemoPanel>
      </CardContent>
      <DemoStats
        items={[
          { label: "tz", value: timeZone },
          { label: "locale", value: locale },
          { label: "dpr", value: dpr },
        ]}
      />
      <CardFooter className="justify-between border-t">
        <span className="font-mono text-2xs text-muted-foreground tabular-nums">
          native: <strong className="text-foreground">{String(isHydrated)}</strong>
        </span>
        <Button
          variant="secondary"
          size="compact"
          leadingIcon={RotateCcwIcon}
          onClick={() => {
            setMode("client");
            setMountCount((c) => c + 1);
          }}
          className="font-mono tabular-nums"
        >
          Remount (#{mountCount})
        </Button>
      </CardFooter>
    </Card>
  );
}
