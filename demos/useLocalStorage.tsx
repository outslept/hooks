"use client";

import { useRef, useSyncExternalStore } from "react";
import { Trash2 } from "lucide-react";
import { DemoLabel, DemoPanel, DemoSegmented, DemoStats, usePulse } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const STORAGE_KEY = "demo-local-username";

const PRESET_OPTIONS: Array<DemoSegmentedOption<string>> = [
  { label: "Ada", value: "Ada Lovelace" },
  { label: "Grace", value: "Grace Hopper" },
  { label: "Alan", value: "Alan Turing" },
];

function subscribeToLocalStorage(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function getRawBytesSnapshot(): number | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw !== null ? new Blob([raw]).size : null;
  } catch {
    return null;
  }
}

function getServerRawBytesSnapshot(): number | null {
  return null;
}

function MirroredSubscriber() {
  const [mirrored] = useLocalStorage(STORAGE_KEY, "Ada Lovelace", {
    initializeWithValue: false,
  });

  return (
    <span className="truncate font-mono text-2xs text-foreground">&quot;{mirrored}&quot;</span>
  );
}

export default function UseLocalStorageDemo() {
  const [username, setUsername, removeUsername] = useLocalStorage(STORAGE_KEY, "Ada Lovelace", {
    initializeWithValue: false,
  });

  const rawBytes = useSyncExternalStore(
    subscribeToLocalStorage,
    getRawBytesSnapshot,
    getServerRawBytesSnapshot,
  );

  const frameRef = useRef<HTMLDivElement>(null);
  usePulse(frameRef, `${username}|${rawBytes}`);

  const isPersisted = rawBytes !== null;

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Preset storage values"
          options={PRESET_OPTIONS}
          value={username}
          onChange={setUsername}
        />

        <div ref={frameRef}>
          <DemoPanel>
            <div className="flex flex-col gap-2.5">
              <Badge variant="code" size="compact" className="self-start">
                {STORAGE_KEY}
              </Badge>

              <Input
                type="text"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                aria-label="localStorage value"
                className="h-7 font-mono text-xs"
              />

              <div className="flex items-center justify-between gap-2 border-t border-border pt-2">
                <DemoLabel>second subscriber</DemoLabel>
                <MirroredSubscriber />
              </div>
            </div>
          </DemoPanel>
        </div>
      </CardContent>

      <DemoStats
        items={[
          { label: "raw size", value: isPersisted ? `${rawBytes} B` : "—" },
          { label: "in storage", value: isPersisted ? "yes" : "no" },
        ]}
      />

      <CardFooter className="border-t">
        <Button
          variant="secondary"
          size="compact"
          onClick={() => removeUsername()}
          disabled={!isPersisted}
          leadingIcon={Trash2}
          className="w-full"
        >
          Remove value
        </Button>
      </CardFooter>
    </Card>
  );
}
