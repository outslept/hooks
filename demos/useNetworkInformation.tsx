"use client";

import { useEffect, useRef, useState } from "react";
import { DatabaseZap } from "lucide-react";
import { DemoReadout, DemoSegmented, DemoStats, usePulse } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { useNetworkInformation } from "@/hooks/useNetworkInformation";
import type { EffectiveConnectionType } from "@/hooks/useNetworkInformation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

interface ProfilePreset {
  id: "system" | EffectiveConnectionType;
  label: string;
  effectiveType?: EffectiveConnectionType;
  downlink?: number;
  rtt?: number;
}

const PROFILES: ReadonlyArray<ProfilePreset> = [
  { id: "system", label: "system" },
  { id: "4g", label: "4g", effectiveType: "4g", downlink: 10, rtt: 50 },
  { id: "3g", label: "3g", effectiveType: "3g", downlink: 1.6, rtt: 300 },
  {
    id: "slow-2g",
    label: "2g",
    effectiveType: "slow-2g",
    downlink: 0.4,
    rtt: 1200,
  },
];

type ProfileId = (typeof PROFILES)[number]["id"];

const PROFILE_OPTIONS: Array<DemoSegmentedOption<ProfileId>> = PROFILES.map((item) => ({
  label: item.label,
  value: item.id,
}));

function syncNavigatorConnection(profileId: ProfileId, saveDataOverride: boolean | null) {
  if (typeof window === "undefined") {
    return;
  }

  delete (window.navigator as { connection?: unknown }).connection;

  const nativeConn = (
    window.navigator as Navigator & {
      connection?: {
        downlink?: number;
        downlinkMax?: number;
        effectiveType?: EffectiveConnectionType;
        rtt?: number;
        saveData?: boolean;
        type?: string;
      };
    }
  ).connection;

  if (profileId === "system" && saveDataOverride === null) {
    window.dispatchEvent(new Event(window.navigator.onLine ? "online" : "offline"));
    return;
  }

  const preset = PROFILES.find((item) => item.id === profileId);
  const mockTarget = new EventTarget();

  Object.assign(mockTarget, {
    effectiveType:
      profileId === "system" ? (nativeConn?.effectiveType ?? "4g") : preset?.effectiveType,
    downlink: profileId === "system" ? (nativeConn?.downlink ?? 10) : preset?.downlink,
    downlinkMax: nativeConn?.downlinkMax,
    rtt: profileId === "system" ? (nativeConn?.rtt ?? 50) : preset?.rtt,
    saveData: saveDataOverride !== null ? saveDataOverride : Boolean(nativeConn?.saveData),
    type: nativeConn?.type ?? "wifi",
  });

  Object.defineProperty(window.navigator, "connection", {
    value: mockTarget,
    configurable: true,
  });

  window.dispatchEvent(new Event(window.navigator.onLine ? "online" : "offline"));
}

export default function UseNetworkInformationDemo() {
  const { isOnline, isSupported, effectiveType, downlink, rtt, saveData } = useNetworkInformation();
  const [profile, setProfile] = useState<ProfileId>("system");
  const [saveDataOverride, setSaveDataOverride] = useState<boolean | null>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined") {
        delete (window.navigator as { connection?: unknown }).connection;
        window.dispatchEvent(new Event(window.navigator.onLine ? "online" : "offline"));
      }
    };
  }, []);

  usePulse(frameRef, `${effectiveType}|${downlink}|${rtt}|${saveData}|${isOnline}`);

  const handleSelectProfile = (nextProfile: ProfileId) => {
    const nextSaveData = nextProfile === "system" ? null : saveDataOverride;
    setProfile(nextProfile);
    setSaveDataOverride(nextSaveData);
    syncNavigatorConnection(nextProfile, nextSaveData);
  };

  const handleToggleSaveData = () => {
    const nextSaveData = !saveData;
    const nextProfile = profile === "system" && !isSupported ? "4g" : profile;
    setProfile(nextProfile);
    setSaveDataOverride(nextSaveData);
    syncNavigatorConnection(nextProfile, nextSaveData);
  };

  const speed = downlink !== undefined ? `${downlink} Mbps` : "— Mbps";

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Network profile"
          options={PROFILE_OPTIONS}
          value={profile}
          onChange={handleSelectProfile}
        />

        <div ref={frameRef}>
          <DemoReadout
            live
            value={effectiveType ?? "n/a"}
            caption={`${speed} · ${isOnline ? "online" : "offline"}`}
          />
        </div>
      </CardContent>

      <DemoStats
        items={[
          { label: "round trip", value: rtt !== undefined ? `${rtt}ms` : "—" },
          { label: "save data", value: saveData !== undefined ? String(saveData) : "—" },
        ]}
      />

      <CardFooter className="border-t">
        <Button
          variant="secondary"
          active={Boolean(saveData)}
          size="compact"
          onClick={handleToggleSaveData}
          leadingIcon={DatabaseZap}
          className="w-full"
        >
          Save data: {saveData ? "on" : "off"}
        </Button>
      </CardFooter>
    </Card>
  );
}
