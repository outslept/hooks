"use client";

import { useRef, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { DemoPanel, DemoSegmented, usePulse } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

const CATEGORIES = [
  {
    id: "width",
    label: "width",
    variants: [
      "(min-width: 320px)",
      "(min-width: 768px)",
      "(min-width: 1280px)",
      "(min-width: 2560px)",
    ],
  },
  {
    id: "scheme",
    label: "scheme",
    variants: ["(prefers-color-scheme: dark)", "(prefers-color-scheme: light)"],
  },
  {
    id: "pointer",
    label: "pointer",
    variants: ["(pointer: fine)", "(pointer: coarse)"],
  },
  {
    id: "motion",
    label: "motion",
    variants: ["(prefers-reduced-motion: no-preference)", "(prefers-reduced-motion: reduce)"],
  },
] as const;

type CategoryId = (typeof CATEGORIES)[number]["id"];

const CATEGORY_OPTIONS: Array<DemoSegmentedOption<CategoryId>> = CATEGORIES.map((item) => ({
  label: item.label,
  value: item.id,
}));

export default function UseMediaQueryDemo() {
  const [categoryId, setCategoryId] = useState<CategoryId>("width");
  const [variantIndex, setVariantIndex] = useState(1);
  const frameRef = useRef<HTMLDivElement>(null);

  const activeCategory = CATEGORIES.find((item) => item.id === categoryId) ?? CATEGORIES[0];
  const variantCount = activeCategory.variants.length;
  const position = variantIndex % variantCount;
  const query = activeCategory.variants[position];
  const matches = useMediaQuery(query);

  usePulse(frameRef, `${query}|${matches}`);

  const selectCategory = (nextId: CategoryId) => {
    setCategoryId(nextId);
    setVariantIndex(0);
  };

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Media query category"
          options={CATEGORY_OPTIONS}
          value={categoryId}
          onChange={selectCategory}
        />

        <div ref={frameRef}>
          <DemoPanel>
            <div className="flex flex-col items-center gap-2.5 py-1">
              <code
                title={query}
                className="max-w-full truncate font-mono text-xs font-bold text-foreground"
              >
                {query}
              </code>
              <Badge
                variant={matches ? "default" : "secondary"}
                size="compact"
                className="font-mono"
              >
                matches: {String(matches)}
              </Badge>
            </div>
          </DemoPanel>
        </div>
      </CardContent>

      <CardFooter className="border-t">
        <Button
          variant="secondary"
          size="compact"
          onClick={() => setVariantIndex((idx) => (idx + 1) % variantCount)}
          leadingIcon={SlidersHorizontal}
          className="w-full tabular-nums"
        >
          Cycle query ({position + 1}/{variantCount})
        </Button>
      </CardFooter>
    </Card>
  );
}
