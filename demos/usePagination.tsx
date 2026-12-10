"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { usePagination } from "@/hooks/usePagination";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { DemoPanel, DemoReadout, DemoSegmented, usePulse } from "@/components/demo-kit";

const TOTAL_ITEMS = 95;

type PageSize = 5 | 10 | 20;

const PAGE_SIZES: Array<{ label: string; value: PageSize; id: string }> = [
  { label: "5/page", value: 5, id: "5" },
  { label: "10/page", value: 10, id: "10" },
  { label: "20/page", value: 20, id: "20" },
];

export default function UsePaginationDemo() {
  const [pageSize, setPageSize] = useState<PageSize>(10);
  const panelRef = useRef<HTMLDivElement>(null);

  const {
    page,
    totalPages,
    items,
    hasPrevPage,
    hasNextPage,
    startIndex,
    endIndex,
    setPage,
    prevPage,
    nextPage,
    firstPage,
    lastPage,
  } = usePagination({
    totalItems: TOTAL_ITEMS,
    pageSize,
    siblingCount: 1,
    boundaryCount: 1,
  });

  usePulse(panelRef, `${page}:${pageSize}`);

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Items per page"
          options={PAGE_SIZES}
          value={pageSize}
          onChange={setPageSize}
        />
        <div ref={panelRef}>
          <DemoPanel>
            <div className="flex flex-col gap-3">
              <DemoReadout
                value={`${startIndex + 1}–${endIndex} of ${TOTAL_ITEMS}`}
                caption={`slice [${startIndex}, ${endIndex})`}
                live
              />
              <div className="flex flex-wrap items-center justify-center gap-1">
                {items.map((item, idx) =>
                  item === "ellipsis" ? (
                    <span
                      key={`ellipsis-${idx}`}
                      aria-hidden
                      className="inline-flex size-7 items-center justify-center font-mono text-xs text-muted-foreground select-none"
                    >
                      …
                    </span>
                  ) : (
                    <Button
                      key={item}
                      variant="secondary"
                      size="icon-compact"
                      active={item === page}
                      aria-current={item === page ? "page" : undefined}
                      aria-label={`Page ${item}`}
                      onClick={() => setPage(item)}
                      className="font-mono tabular-nums"
                    >
                      {item}
                    </Button>
                  ),
                )}
              </div>
            </div>
          </DemoPanel>
        </div>
      </CardContent>
      <CardFooter className="justify-between gap-1.5 border-t">
        <div className="flex items-center gap-1">
          <Button
            variant="secondary"
            size="icon-compact"
            onClick={firstPage}
            disabled={!hasPrevPage}
            aria-label="First page"
          >
            <ChevronsLeft className="size-3.5" />
          </Button>
          <Button
            variant="secondary"
            size="icon-compact"
            onClick={prevPage}
            disabled={!hasPrevPage}
            aria-label="Previous page"
          >
            <ChevronLeft className="size-3.5" />
          </Button>
        </div>
        <span className="font-mono text-2xs text-muted-foreground tabular-nums">
          {page} / {totalPages}
        </span>
        <div className="flex items-center gap-1">
          <Button
            variant="secondary"
            size="icon-compact"
            onClick={nextPage}
            disabled={!hasNextPage}
            aria-label="Next page"
          >
            <ChevronRight className="size-3.5" />
          </Button>
          <Button
            variant="secondary"
            size="icon-compact"
            onClick={lastPage}
            disabled={!hasNextPage}
            aria-label="Last page"
          >
            <ChevronsRight className="size-3.5" />
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
