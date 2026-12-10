"use client";
import { MoonIcon, SunIcon } from "lucide-react";
import { useDarkMode } from "@/hooks/useDarkMode";
import type { ColorSchemePreference } from "@/hooks/useDarkMode";
import { DemoSegmented, DemoStats } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { cn } from "@/lib/cn";

const PREFERENCES: Array<DemoSegmentedOption<ColorSchemePreference>> = [
  { label: "light", value: "light" },
  { label: "dark", value: "dark" },
  { label: "system", value: "system" },
];

// Fixed palette on purpose: the mock page has to follow the hook's resolved scheme,
// not the docs theme, so theme tokens would make both states look identical.
const PAGE_CLASSES = {
  light: "border-zinc-200 bg-white text-zinc-900",
  dark: "border-zinc-800 bg-zinc-950 text-zinc-100",
} as const;

export default function UseDarkModeDemo() {
  const { isDarkMode, preference, toggle, enable, disable, resetToSystem } = useDarkMode({
    storageKey: "demo-dark-mode-pref",
    applyDarkClass: false,
  });

  const handleSelect = (next: ColorSchemePreference) => {
    if (next === "light") {
      disable();
    } else if (next === "dark") {
      enable();
    } else {
      resetToSystem();
    }
  };

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Color scheme preference"
          options={PREFERENCES}
          value={preference}
          onChange={handleSelect}
        />
        <div
          className={cn(
            "flex items-center gap-2.5 border px-3 py-3 transition-colors duration-150 motion-reduce:transition-none",
            PAGE_CLASSES[isDarkMode ? "dark" : "light"],
          )}
        >
          {isDarkMode ? (
            <MoonIcon className="size-4 shrink-0" />
          ) : (
            <SunIcon className="size-4 shrink-0" />
          )}
          <div className="flex flex-col">
            <span className="font-mono text-xs font-semibold">
              {isDarkMode ? "dark page" : "light page"}
            </span>
            <span className="font-mono text-3xs opacity-70">applyDarkClass: false</span>
          </div>
        </div>
      </CardContent>
      <DemoStats
        items={[
          { label: "preference", value: preference },
          { label: "resolved", value: isDarkMode ? "dark" : "light" },
        ]}
      />
      <CardFooter className="border-t">
        <Button
          variant="primary"
          size="compact"
          leadingIcon={isDarkMode ? SunIcon : MoonIcon}
          onClick={toggle}
          className="flex-1"
        >
          Toggle scheme
        </Button>
      </CardFooter>
    </Card>
  );
}
