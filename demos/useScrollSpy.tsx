"use client";

import { useRef, useState } from "react";
import { ArrowDown, RotateCcw } from "lucide-react";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { DemoSegmented, DemoStats, getScrollBehavior } from "@/components/demo-kit";
import { useScrollSpy } from "@/hooks/useScrollSpy";

const SECTIONS = [
  {
    id: "spy-intro",
    label: "intro",
    metric: "01 · Overview",
    detail: "IntersectionObserver tracks section entry in real time.",
  },
  {
    id: "spy-config",
    label: "config",
    metric: "02 · Root Margin",
    detail: "Ranks intersecting targets relative to the scroll root.",
  },
  {
    id: "spy-perf",
    label: "perf",
    metric: "03 · Zero Polling",
    detail: "Passive observer callbacks without scroll listener thrashing.",
  },
  {
    id: "spy-api",
    label: "api",
    metric: "04 · Return Value",
    detail: "Returns the active section ID or null when out of view.",
  },
] as const;

const TARGET_SELECTORS = SECTIONS.map((s) => `#${s.id}`);

const ZONES = [
  { key: "top", label: "top", rootMargin: "0px 0px -60% 0px" },
  { key: "mid", label: "center", rootMargin: "-30% 0px -30% 0px" },
] as const;

type ZoneKey = (typeof ZONES)[number]["key"];

const ZONE_OPTIONS: Array<{ label: string; value: ZoneKey }> = ZONES.map((zone) => ({
  label: zone.label,
  value: zone.key,
}));

export default function UseScrollSpyDemo() {
  const scrollRootRef = useRef<HTMLDivElement>(null);
  const [zoneKey, setZoneKey] = useState<ZoneKey>("top");
  const activeZone = ZONES.find((z) => z.key === zoneKey) ?? ZONES[0];

  const activeId = useScrollSpy(TARGET_SELECTORS, {
    root: scrollRootRef,
    rootMargin: activeZone.rootMargin,
    threshold: 0.1,
  });

  const sectionOptions = SECTIONS.map((section) => ({
    label: section.label,
    value: section.id as typeof activeId,
  }));

  const scrollToSection = (id: string) => {
    const container = scrollRootRef.current;
    const target = container?.querySelector<HTMLElement>(`#${id}`);
    if (!container || !target) {
      return;
    }
    container.scrollTo({
      top: target.offsetTop - container.offsetTop - 6,
      behavior: getScrollBehavior(),
    });
  };

  const handleNextSection = () => {
    const currentIndex = SECTIONS.findIndex((s) => s.id === activeId);
    const nextIndex = (currentIndex + 1) % SECTIONS.length;
    scrollToSection(SECTIONS[nextIndex].id);
  };

  const handleResetScroll = () => {
    scrollRootRef.current?.scrollTo({ top: 0, behavior: getScrollBehavior() });
  };

  const activeIndex = SECTIONS.findIndex((s) => s.id === activeId);

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Observer trigger zone"
          options={ZONE_OPTIONS}
          value={zoneKey}
          onChange={setZoneKey}
        />
        <DemoSegmented<typeof activeId>
          label="Jump to section"
          options={sectionOptions}
          value={activeId}
          onChange={(id) => {
            if (id) {
              scrollToSection(id);
            }
          }}
          fill
        />
        <div
          ref={scrollRootRef}
          role="region"
          tabIndex={0}
          aria-label="Scrollable sections"
          className="relative flex h-32 flex-col gap-2 overflow-y-auto border border-border bg-subtle p-2 focus-visible:border-border-focus focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
        >
          {SECTIONS.map((section) => {
            const isActive = activeId === section.id;
            return (
              <section
                key={section.id}
                id={section.id}
                className={cn(
                  "flex min-h-22 shrink-0 flex-col justify-between border bg-card p-2.5",
                  isActive ? "border-link" : "border-border opacity-75",
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-2xs font-bold text-foreground">
                    {section.metric}
                  </span>
                  <Badge variant={isActive ? "default" : "code"}>#{section.id}</Badge>
                </div>
                <p className="text-2xs leading-relaxed text-muted-foreground">{section.detail}</p>
              </section>
            );
          })}
        </div>
      </CardContent>
      <DemoStats
        items={[
          { label: "active id", value: activeId ? `#${activeId}` : "null" },
          {
            label: "section",
            value: activeIndex >= 0 ? `${activeIndex + 1} / ${SECTIONS.length}` : "—",
          },
        ]}
      />
      <CardFooter className="border-t">
        <Button
          variant="primary"
          size="compact"
          leadingIcon={ArrowDown}
          onClick={handleNextSection}
          className="flex-1"
        >
          Next section
        </Button>
        <Button
          variant="secondary"
          size="icon-compact"
          onClick={handleResetScroll}
          aria-label="Scroll back to top"
        >
          <RotateCcw />
        </Button>
      </CardFooter>
    </Card>
  );
}
