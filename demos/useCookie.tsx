"use client";
import { useRef } from "react";
import { Trash2 } from "lucide-react";
import { useCookie } from "@/hooks/useCookie";
import { DemoReadout, DemoSegmented, usePulse } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

const COOKIE_NAME = "demo_consent_tier";
const TIERS = ["essential", "analytics", "marketing"] as const;

const TIER_OPTIONS: Array<DemoSegmentedOption<string | null>> = TIERS.map((tier) => ({
  label: tier,
  value: tier,
}));

export function UseCookieDemo() {
  const [cookieValue, setCookieValue, deleteCookie] = useCookie(COOKIE_NAME, {
    defaultValue: null,
    path: "/",
    sameSite: "lax",
  });
  const readoutRef = useRef<HTMLDivElement>(null);
  usePulse(readoutRef, cookieValue);

  const hasCookie = cookieValue !== null;

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoReadout
          ref={readoutRef}
          live
          value={cookieValue ? `"${cookieValue}"` : "null"}
          caption={hasCookie ? `${COOKIE_NAME}=${cookieValue}` : "max-age=0 (expired)"}
        />
        <DemoSegmented
          label="Cookie consent tier"
          options={TIER_OPTIONS}
          value={cookieValue}
          onChange={(next) => {
            if (next !== null) {
              setCookieValue(next);
            }
          }}
          fill
        />
      </CardContent>
      <CardFooter className="border-t">
        <Button
          size="compact"
          variant={hasCookie ? "destructive" : "secondary"}
          leadingIcon={Trash2}
          disabled={!hasCookie}
          onClick={() => deleteCookie()}
          className="w-full"
        >
          Delete cookie
        </Button>
      </CardFooter>
    </Card>
  );
}

export default UseCookieDemo;
