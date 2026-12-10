"use client";

import { useState } from "react";
import { ArrowUpDown, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { DemoLabel, DemoPanel, DemoSegmented } from "@/components/demo-kit";
import { useUrlSearchParams } from "@/hooks/useUrlSearchParams";

const TAB_OPTIONS = ["hooks", "guides", "api"] as const;
type Tab = (typeof TAB_OPTIONS)[number];
const TAB_SEGMENTS = TAB_OPTIONS.map((tab) => ({ label: tab, value: tab }));

const HISTORY_OPTIONS = ["replace", "push"] as const;
type HistoryMode = (typeof HISTORY_OPTIONS)[number];
const HISTORY_SEGMENTS = HISTORY_OPTIONS.map((mode) => ({ label: mode, value: mode }));

// This demo writes into the real URL of the docs page. That is safe next to the section
// tracking: it only rewrites the hash and keeps `location.search`, while the hook keeps the hash.
export default function UseUrlSearchParamsDemo() {
  const [historyMode, setHistoryMode] = useState<HistoryMode>("replace");
  const [params, setParams] = useUrlSearchParams({
    historyMode,
    initialValue: { tab: "hooks", sort: "popular" },
  });

  const queryString = params.toString();
  const currentTab = TAB_OPTIONS.find((tab) => tab === params.get("tab"));
  const currentSort = params.get("sort") ?? "popular";
  const hasParams = queryString.length > 0;

  const updateParam = (key: string, value: string) => {
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set(key, value);
      return next;
    });
  };

  const toggleSort = () => {
    updateParam("sort", currentSort === "popular" ? "recent" : "popular");
  };

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="history mode"
          showLabel
          options={HISTORY_SEGMENTS}
          value={historyMode}
          onChange={setHistoryMode}
        />
        <DemoPanel className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <DemoLabel>query string</DemoLabel>
            <Badge variant="code" size="compact">
              {`${historyMode}State`}
            </Badge>
          </div>
          <div className="truncate border border-border bg-background px-2.5 py-1.5 font-mono text-xs font-semibold text-foreground">
            {hasParams ? `?${queryString}` : "?"}
          </div>
        </DemoPanel>
        <DemoSegmented<Tab | undefined>
          label="tab"
          showLabel
          options={TAB_SEGMENTS}
          value={currentTab}
          onChange={(tab) => {
            if (tab) {
              updateParam("tab", tab);
            }
          }}
        />
      </CardContent>
      <CardFooter className="border-t">
        <Button
          variant="primary"
          size="compact"
          leadingIcon={ArrowUpDown}
          onClick={toggleSort}
          className="flex-1 font-mono"
        >
          sort={currentSort}
        </Button>
        <Button
          variant="secondary"
          size="icon-compact"
          disabled={!hasParams}
          onClick={() => setParams({})}
          aria-label="Clear query parameters"
        >
          <RotateCcw />
        </Button>
      </CardFooter>
    </Card>
  );
}
