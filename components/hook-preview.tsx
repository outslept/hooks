import fs from "node:fs/promises";
import path from "node:path";
import { DynamicCodeBlock } from "fumadocs-ui/components/dynamic-codeblock";
import { demos } from "@/demos";
import { HookPreviewFrame } from "@/components/hook-preview-frame";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface HookPreviewProps {
  name: string;
}

export async function HookPreview({ name }: HookPreviewProps) {
  // Pages are prerendered, so a missing demo should fail the build, not ship an error string.
  if (!Object.hasOwn(demos, name)) {
    throw new Error(`HookPreview: no demo registered for "${name}" in demos/index.ts`);
  }

  const Demo = demos[name];
  const code = await fs.readFile(path.join(process.cwd(), "demos", `${name}.tsx`), "utf-8");

  return (
    <Tabs defaultValue="Preview" variant="underline" className="my-6 gap-3">
      <TabsList>
        <TabsTrigger value="Preview">Preview</TabsTrigger>
        <TabsTrigger value="Code">Code</TabsTrigger>
      </TabsList>
      <TabsContent value="Preview">
        <HookPreviewFrame>
          <Demo />
        </HookPreviewFrame>
      </TabsContent>
      <TabsContent value="Code">
        <div className="not-prose [&_figure]:my-0 [&_figure]:rounded-xl [&_figure]:border-border-subtle [&_figure]:bg-code [&_figure]:shadow-control">
          <DynamicCodeBlock lang="tsx" code={code.trim()} />
        </div>
      </TabsContent>
    </Tabs>
  );
}
