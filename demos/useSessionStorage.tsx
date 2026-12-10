"use client";

import { useSyncExternalStore } from "react";
import { RefreshCw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { DemoLabel, DemoPanel, DemoSegmented, DemoStats } from "@/components/demo-kit";
import { useSessionStorage } from "@/hooks/useSessionStorage";

interface CheckoutDraft {
  step: number;
  coupon: string;
}

const STORAGE_KEY = "ohooks-demo-session-draft";
const COUPON_PRESETS = ["REACT2025", "SHIPFREE", "VIP50"] as const;

const STEPS: Array<{ label: string; value: number; id: string }> = [1, 2, 3].map((step) => ({
  label: `step ${step}`,
  value: step,
  id: String(step),
}));

// The `storage` event only fires in other tabs. Same-tab changes are picked up because
// getSnapshot is re-read on every render, and each hook update re-renders this component.
function subscribeToSessionStorage(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function getHasStoredKeySnapshot(): boolean {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}

function getServerHasStoredKeySnapshot(): boolean {
  return false;
}

export default function UseSessionStorageDemo() {
  const [draft, setDraft, removeDraft] = useSessionStorage<CheckoutDraft>(STORAGE_KEY, {
    step: 1,
    coupon: "REACT2025",
  });

  const hasStoredKey = useSyncExternalStore(
    subscribeToSessionStorage,
    getHasStoredKeySnapshot,
    getServerHasStoredKeySnapshot,
  );

  const handleCycleCoupon = () => {
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- indexOf on a literal tuple only accepts its element type
    const currentIndex = COUPON_PRESETS.indexOf(draft.coupon as (typeof COUPON_PRESETS)[number]);
    const nextCoupon = COUPON_PRESETS[(currentIndex + 1) % COUPON_PRESETS.length];
    setDraft((prev) => ({ ...prev, coupon: nextCoupon }));
  };

  const serialized = JSON.stringify(draft);

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Wizard step"
          options={STEPS}
          value={draft.step}
          onChange={(step) => setDraft((prev) => ({ ...prev, step }))}
        />
        <Input
          type="text"
          size="compact"
          value={draft.coupon}
          onChange={(e) => setDraft((prev) => ({ ...prev, coupon: e.target.value }))}
          placeholder="PROMO"
          aria-label="Promo code"
          className="font-mono"
        />
        <DemoPanel>
          <div className="flex flex-col gap-1.5">
            <DemoLabel>session storage payload</DemoLabel>
            <div className="truncate font-mono text-2xs text-foreground">{serialized}</div>
          </div>
        </DemoPanel>
      </CardContent>
      <DemoStats
        items={[
          { label: "size", value: `${serialized.length} B` },
          { label: "in storage", value: hasStoredKey ? "yes" : "no" },
        ]}
      />
      <CardFooter className="border-t">
        <Button
          variant="primary"
          size="compact"
          leadingIcon={RefreshCw}
          onClick={handleCycleCoupon}
          className="flex-1"
        >
          Cycle coupon
        </Button>
        <Button
          variant="secondary"
          size="compact"
          leadingIcon={Trash2}
          onClick={() => removeDraft()}
          disabled={!hasStoredKey}
        >
          Remove
        </Button>
      </CardFooter>
    </Card>
  );
}
