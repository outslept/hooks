"use client";
import * as React from "react";
import { Radio } from "lucide-react";
import { useBroadcastChannel } from "@/hooks/useBroadcastChannel";
import { DemoPanel, DemoSegmented, DemoStats, usePulse } from "@/components/demo-kit";
import type { DemoSegmentedOption } from "@/components/demo-kit";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface Packet {
  seq: number;
  text: string;
}

const LISTENER_MODES: Array<DemoSegmentedOption<boolean>> = [
  { id: "listening", label: "listening", value: true },
  { id: "closed", label: "closed", value: false },
];

export function UseBroadcastChannelDemo() {
  const [input, setInput] = React.useState("sync_state");
  const [seq, setSeq] = React.useState(0);
  const [receivedCount, setReceivedCount] = React.useState(0);
  const [listening, setListening] = React.useState(true);
  const packetRef = React.useRef<HTMLDivElement>(null);

  // Two instances on one channel: a channel never delivers to the instance that posted.
  const sender = useBroadcastChannel<Packet>("demo-sync-channel");
  const receiver = useBroadcastChannel<Packet>("demo-sync-channel", {
    enabled: listening,
    onMessage: () => {
      setReceivedCount((c) => c + 1);
    },
  });

  const lastPacket = receiver.lastMessage;
  usePulse(packetRef, lastPacket?.seq ?? null);

  const broadcast = (payloadText: string) => {
    const trimmed = payloadText.trim() || "ping";
    const nextSeq = seq + 1;
    setSeq(nextSeq);
    sender.postMessage({ seq: nextSeq, text: trimmed });
  };

  return (
    <Card className="w-full max-w-80">
      <CardContent className="flex flex-col gap-3">
        <DemoSegmented
          label="Receiver subscription"
          options={LISTENER_MODES}
          value={listening}
          onChange={setListening}
        />
        <form
          onSubmit={(e) => {
            e.preventDefault();
            broadcast(input);
          }}
        >
          <Input
            size="compact"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Payload…"
            aria-label="Broadcast payload"
            className="font-mono text-xs"
          />
        </form>
        <DemoPanel>
          <div ref={packetRef} className="flex h-5 min-w-0 items-center gap-2 font-mono text-xs">
            {lastPacket ? (
              <>
                <Badge size="compact" variant="code" className="tabular-nums">
                  #{lastPacket.seq}
                </Badge>
                <span className="truncate font-medium text-foreground">{lastPacket.text}</span>
              </>
            ) : (
              <span className="text-2xs text-muted-foreground">
                {sender.isSupported ? "Awaiting a packet…" : "BroadcastChannel unsupported"}
              </span>
            )}
          </div>
        </DemoPanel>
      </CardContent>
      <DemoStats
        items={[
          { label: "sent", value: String(seq) },
          { label: "received", value: String(receivedCount) },
        ]}
      />
      <CardFooter className="border-t">
        <Button
          size="compact"
          variant="secondary"
          leadingIcon={Radio}
          disabled={!sender.isSupported}
          onClick={() => broadcast(input)}
          className="w-full font-mono tabular-nums"
        >
          Broadcast #{seq + 1}
        </Button>
      </CardFooter>
    </Card>
  );
}

export default UseBroadcastChannelDemo;
