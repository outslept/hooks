"use client";

import { useState } from "react";
import { PartyPopper, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { DemoLabel, DemoPanel, DemoSegmented } from "@/components/demo-kit";
import { useScript } from "@/hooks/useScript";

const CONFETTI_CDN =
  "https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.3/dist/confetti.browser.min.js";
const ERROR_CDN = "https://invalid.example.invalid/missing.js";

const SOURCES = [
  { key: "idle", src: null, shortSrc: "null" },
  {
    key: "cdn",
    src: CONFETTI_CDN,
    shortSrc: "cdn.jsdelivr.net/.../confetti.browser.min.js",
  },
  {
    key: "error",
    src: ERROR_CDN,
    shortSrc: "invalid.example.invalid/missing.js",
  },
] as const;

type SourceKey = (typeof SOURCES)[number]["key"];

const SOURCE_OPTIONS: Array<{ label: string; value: SourceKey }> = SOURCES.map((item) => ({
  label: item.key,
  value: item.key,
}));

interface ConfettiOptions {
  particleCount: number;
  spread: number;
  origin: { y: number };
  disableForReducedMotion: boolean;
}

declare global {
  interface Window {
    confetti?: (options: ConfettiOptions) => void;
  }
}

const fireConfetti = () => {
  window.confetti?.({
    particleCount: 65,
    spread: 60,
    origin: { y: 0.65 },
    disableForReducedMotion: true,
  });
};

export default function UseScriptDemo() {
  const [sourceKey, setSourceKey] = useState<SourceKey>("idle");
  const activeSource = SOURCES.find((s) => s.key === sourceKey) ?? SOURCES[0];

  const status = useScript(activeSource.src, {
    removeOnUnmount: true,
  });

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Script source"
          options={SOURCE_OPTIONS}
          value={sourceKey}
          onChange={setSourceKey}
        />
        <DemoPanel>
          <div className="flex flex-col gap-2 font-mono">
            <div className="flex items-center justify-between">
              <DemoLabel>dom node</DemoLabel>
              <Badge
                variant={
                  status === "ready" ? "default" : status === "error" ? "destructive" : "code"
                }
              >
                {activeSource.src ? "in <body />" : "unmounted"}
              </Badge>
            </div>
            <div className="truncate border border-border bg-background px-2 py-1.5 text-2xs text-muted-foreground">
              <span className="text-foreground">&lt;script</span> src=&quot;
              <span className="text-foreground">{activeSource.shortSrc}</span>
              &quot; <span className="text-foreground">/&gt;</span>
            </div>
            <div
              role="status"
              className="flex items-center justify-between text-2xs text-muted-foreground"
            >
              <span>data-status=&quot;{status}&quot;</span>
              <span className="text-foreground">
                {status === "ready"
                  ? "window.confetti()"
                  : status === "error"
                    ? "onerror fired"
                    : status === "loading"
                      ? "fetching..."
                      : "awaiting src"}
              </span>
            </div>
          </div>
        </DemoPanel>
      </CardContent>
      <CardFooter className="border-t">
        <Button
          variant="primary"
          size="compact"
          leadingIcon={PartyPopper}
          onClick={fireConfetti}
          disabled={status !== "ready"}
          className="flex-1"
        >
          Fire confetti
        </Button>
        <Button
          variant="secondary"
          size="icon-compact"
          onClick={() => setSourceKey("idle")}
          disabled={sourceKey === "idle"}
          aria-label="Unload script"
        >
          <RotateCcw />
        </Button>
      </CardFooter>
    </Card>
  );
}
