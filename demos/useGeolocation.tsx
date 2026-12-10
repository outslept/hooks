"use client";

import { useState } from "react";
import { LocateFixedIcon, LocateOffIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { useGeolocation } from "@/hooks/useGeolocation";
import { DemoLabel, DemoSegmented, DemoStats } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

const ACCURACY_OPTIONS: Array<DemoSegmentedOption<boolean>> = [
  { label: "standard", value: false, id: "standard" },
  { label: "highAccuracy", value: true, id: "high" },
];

export default function UseGeolocationDemo() {
  const [enabled, setEnabled] = useState<boolean>(false);
  const [enableHighAccuracy, setEnableHighAccuracy] = useState<boolean>(false);

  const { isSupported, loading, latitude, longitude, accuracy, error } = useGeolocation({
    enabled,
    enableHighAccuracy,
  });

  const isWatching = enabled && !loading && !error && latitude !== null;

  const statusLabel = !isSupported
    ? "unsupported"
    : !enabled
      ? "paused"
      : loading
        ? "locating..."
        : error
          ? "error"
          : "watching";

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Geolocation accuracy mode"
          options={ACCURACY_OPTIONS}
          value={enableHighAccuracy}
          onChange={setEnableHighAccuracy}
        />
        <div role="status" className="flex items-center gap-2">
          <span aria-hidden="true" className="relative flex size-2">
            {(isWatching || loading) && (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-75 motion-reduce:animate-none" />
            )}
            <span
              className={cn(
                "relative inline-flex size-2 rounded-full",
                error
                  ? "bg-destructive"
                  : isWatching
                    ? "bg-success"
                    : loading
                      ? "bg-warning"
                      : "bg-muted-foreground",
              )}
            />
          </span>
          <DemoLabel>{statusLabel}</DemoLabel>
        </div>
        {error && (
          <div
            role="alert"
            className="flex items-center justify-between gap-2 border border-destructive px-2.5 py-1.5"
          >
            <span className="truncate font-mono text-2xs text-destructive">{error.message}</span>
            <Badge variant="destructive" size="compact">
              error
            </Badge>
          </div>
        )}
      </CardContent>
      <DemoStats
        items={[
          { label: "lat", value: latitude !== null ? latitude.toFixed(4) : "—" },
          { label: "lng", value: longitude !== null ? longitude.toFixed(4) : "—" },
          { label: "accuracy", value: accuracy !== null ? `±${Math.round(accuracy)}m` : "—" },
        ]}
      />
      <CardFooter className="border-t">
        <Button
          variant={enabled ? "secondary" : "primary"}
          size="compact"
          leadingIcon={enabled ? LocateOffIcon : LocateFixedIcon}
          onClick={() => setEnabled((prev) => !prev)}
          disabled={!isSupported}
          className="w-full"
        >
          {enabled ? "Stop watching" : "Watch location"}
        </Button>
      </CardFooter>
    </Card>
  );
}
