"use client";

import { useState } from "react";
import { RotateCcwIcon } from "lucide-react";
import { useHash } from "@/hooks/useHash";
import { DemoPanel, DemoSegmented } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

const TABS = ["overview", "metrics", "settings"] as const;

const HISTORY_OPTIONS: Array<DemoSegmentedOption<boolean>> = [
  { label: "replace", value: true, id: "replace" },
  { label: "push", value: false, id: "push" },
];

export default function UseHashDemo() {
  const [hash, setHash] = useHash();
  const [replace, setReplace] = useState<boolean>(true);

  const hasHash = Boolean(hash);

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Hash history update mode"
          options={HISTORY_OPTIONS}
          value={replace}
          onChange={setReplace}
        />
        <DemoPanel>
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-2xs text-muted-foreground">window.location.hash</span>
            <Badge variant="code" size="compact">
              {hasHash ? `#${hash}` : "(empty)"}
            </Badge>
          </div>
        </DemoPanel>
        <div className="grid grid-cols-3 gap-1.5">
          {TABS.map((tab) => {
            const active = hash === tab;
            return (
              <Button
                key={tab}
                variant="secondary"
                size="compact"
                active={active}
                aria-pressed={active}
                onClick={() => setHash(tab, { replace })}
                className="font-mono"
              >
                #{tab}
              </Button>
            );
          })}
        </div>
      </CardContent>
      <CardFooter className="justify-between border-t">
        <span className="truncate font-mono text-2xs text-muted-foreground tabular-nums">
          value: <strong className="text-foreground">&quot;{hash}&quot;</strong>
        </span>
        <Button
          variant="secondary"
          size="compact"
          leadingIcon={RotateCcwIcon}
          onClick={() => setHash("", { replace })}
          disabled={!hasHash}
        >
          Clear
        </Button>
      </CardFooter>
    </Card>
  );
}
