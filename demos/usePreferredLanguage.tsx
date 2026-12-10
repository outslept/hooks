"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Languages } from "lucide-react";
import { usePreferredLanguage } from "@/hooks/usePreferredLanguage";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { DemoScreen, DemoSegmented, DemoStats, usePulse } from "@/components/demo-kit";

type ModeId = "system" | "en-US" | "de-DE" | "ja-JP";

const MODES: Array<{ label: string; value: ModeId }> = [
  { label: "system", value: "system" },
  { label: "en-US", value: "en-US" },
  { label: "de-DE", value: "de-DE" },
  { label: "ja-JP", value: "ja-JP" },
];

const REFERENCE_DATE = new Date(Date.UTC(2025, 3, 15, 12, 0, 0));

function applyBrowserLanguage(locale: ModeId) {
  if (typeof window === "undefined") {
    return;
  }
  if (locale === "system") {
    // The own property shadows the prototype getter; deleting it restores the real value.
    delete (window.navigator as { language?: string }).language;
  } else {
    Object.defineProperty(window.navigator, "language", {
      value: locale,
      configurable: true,
    });
  }
  window.dispatchEvent(new Event("languagechange"));
}

export default function UsePreferredLanguageDemo() {
  const language = usePreferredLanguage("en-US");
  const [mode, setMode] = useState<ModeId>("system");
  const frameRef = useRef<HTMLDivElement>(null);

  usePulse(frameRef, language);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined") {
        delete (window.navigator as { language?: string }).language;
        window.dispatchEvent(new Event("languagechange"));
      }
    };
  }, []);

  const selectMode = (nextMode: ModeId) => {
    setMode(nextMode);
    applyBrowserLanguage(nextMode);
  };

  const cycleMode = () => {
    const currentIndex = MODES.findIndex((item) => item.value === mode);
    selectMode(MODES[(currentIndex + 1) % MODES.length].value);
  };

  const formatted = useMemo(() => {
    try {
      const displayNames = new Intl.DisplayNames([language], {
        type: "language",
      });
      const date = new Intl.DateTimeFormat(language, {
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC",
      }).format(REFERENCE_DATE);
      const number = new Intl.NumberFormat(language, {
        maximumFractionDigits: 2,
      }).format(12_840.5);
      return {
        name: displayNames.of(language) ?? language,
        date,
        number,
      };
    } catch {
      return {
        name: language,
        date: "2025-04-15",
        number: "12,840.5",
      };
    }
  }, [language]);

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Preferred language"
          options={MODES}
          value={mode}
          onChange={selectMode}
        />
        <div ref={frameRef}>
          <DemoScreen active={mode !== "system"}>
            <div className="flex flex-col items-center gap-1 py-1">
              <span className="font-mono text-xl font-bold tracking-tight text-foreground tabular-nums">
                {language}
              </span>
              <span className="max-w-full truncate text-2xs text-muted-foreground">
                {formatted.name}
              </span>
            </div>
          </DemoScreen>
        </div>
      </CardContent>
      <DemoStats
        items={[
          { label: "date format", value: formatted.date },
          { label: "number format", value: formatted.number },
        ]}
      />
      <CardFooter className="border-t">
        <Button
          variant="secondary"
          size="compact"
          onClick={cycleMode}
          leadingIcon={Languages}
          className="w-full"
        >
          Cycle locale
        </Button>
      </CardFooter>
    </Card>
  );
}
