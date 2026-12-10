import { HighlightedCode } from "@/components/highlighted-code";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Steps, Step } from "@/components/ui/steps";
import { HookInstallationCli } from "@/components/hook-installation-cli";
import type { PackageManagerCommand } from "@/components/hook-installation-cli";
import { getRegistryItemByName } from "@/lib/registry";
import { registryBaseUrl as defaultRegistryBaseUrl } from "@/lib/shared";

export interface HookInstallationProps {
  name: string;
  code?: string;
  registryBaseUrl?: string;
}

interface ManualFile {
  title: string;
  code: string;
}

type RegistryItem = NonNullable<ReturnType<typeof getRegistryItemByName>>;

const INSTALLERS: ReadonlyArray<{
  id: string;
  label: string;
  group: PackageManagerCommand["group"];
  prefix: string;
}> = [
  { id: "pnpm", label: "pnpm", group: "standard", prefix: "pnpm dlx shadcn@latest add" },
  { id: "npm", label: "npm", group: "standard", prefix: "npx shadcn@latest add" },
  { id: "yarn", label: "yarn", group: "standard", prefix: "yarn dlx shadcn@latest add" },
  { id: "bun", label: "bun", group: "standard", prefix: "bunx --bun shadcn@latest add" },
  { id: "deno", label: "deno", group: "modern", prefix: "deno run -A npm:shadcn@latest add" },
  { id: "ni", label: "ni", group: "modern", prefix: "nlx shadcn@latest add" },
  { id: "vlt", label: "vlt", group: "modern", prefix: "vlx shadcn@latest add" },
  { id: "vp", label: "vp", group: "modern", prefix: "vp dlx shadcn@latest add" },
  { id: "nub", label: "nub", group: "modern", prefix: "nub shadcn@latest add" },
  { id: "upm", label: "upm", group: "modern", prefix: "upm dlx shadcn@latest add" },
];

function kebabToCamel(value: string): string {
  return value.replaceAll(/-([a-z0-9])/g, (_, char: string) => char.toUpperCase());
}

function dependencyName(url: string): string {
  return url.slice(url.lastIndexOf("/") + 1).replace(/\.json$/, "");
}

// The manual steps must list exactly what the CLI would install, so they walk the same
// registry graph. Dependencies come before dependents: the order the files get created in.
function collectItems(name: string, seen = new Set<string>()): Array<RegistryItem> {
  const item = getRegistryItemByName(name);
  if (!item || seen.has(item.name)) {
    return [];
  }
  seen.add(item.name);
  const dependencies = "registryDependencies" in item ? (item.registryDependencies ?? []) : [];
  return [...dependencies.flatMap((url) => collectItems(dependencyName(url), seen)), item];
}

function toManualFiles(items: Array<RegistryItem>): Array<ManualFile> {
  return items.flatMap((item) =>
    item.files.flatMap((file) =>
      file.content ? [{ title: file.path, code: file.content.trim() }] : [],
    ),
  );
}

function resolveManualFiles(
  name: string,
  explicitCode?: string,
): { mainFile: ManualFile; dependencyFiles: Array<ManualFile> } {
  const fallbackTitle = `hooks/${kebabToCamel(name)}.ts`;

  if (explicitCode) {
    // oxlint-disable-next-line quality/no-known-value-widening -- the annotated return type is the contract of this helper
    return { mainFile: { title: fallbackTitle, code: explicitCode.trim() }, dependencyFiles: [] };
  }

  const items = collectItems(name);
  const root = items.at(-1);
  const mainFile = root ? toManualFiles([root])[0] : undefined;
  if (!root || !mainFile) {
    // oxlint-disable-next-line quality/no-known-value-widening -- the annotated return type is the contract of this helper
    return {
      mainFile: { title: fallbackTitle, code: `// Could not resolve "${name}" in the registry` },
      dependencyFiles: [],
    };
  }

  // oxlint-disable-next-line quality/no-known-value-widening -- the annotated return type is the contract of this helper
  return { mainFile, dependencyFiles: toManualFiles(items.slice(0, -1)) };
}

export function HookInstallation({
  name,
  code,
  registryBaseUrl = defaultRegistryBaseUrl,
}: HookInstallationProps) {
  const { mainFile, dependencyFiles } = resolveManualFiles(name, code);
  const registryUrl = `${registryBaseUrl.replace(/\/$/, "")}/${name}.json`;

  const commands: Array<PackageManagerCommand> = INSTALLERS.map(({ id, label, group, prefix }) => ({
    id,
    label,
    group,
    prefix,
    target: registryUrl,
    command: `${prefix} ${registryUrl}`,
  }));

  return (
    <div className="my-6">
      <Tabs defaultValue="cli">
        <TabsList>
          <TabsTrigger value="cli">cli</TabsTrigger>
          <TabsTrigger value="manual">manual</TabsTrigger>
        </TabsList>

        <TabsContent value="cli">
          <HookInstallationCli commands={commands} />
        </TabsContent>

        <TabsContent value="manual">
          <Steps>
            {dependencyFiles.length > 0 && (
              <Step
                label="Install required internal dependencies"
                description="This hook relies on the following internal files."
              >
                {dependencyFiles.map((dep) => (
                  <HighlightedCode
                    key={dep.title}
                    lang="ts"
                    code={dep.code}
                    title={dep.title}
                    collapsible
                    collapsedHeight={320}
                  />
                ))}
              </Step>
            )}
            <Step
              label="Copy and paste the hook into your project"
              description={`Create ${mainFile.title} and paste the source code below.`}
            >
              <HighlightedCode
                lang="ts"
                code={mainFile.code}
                title={mainFile.title}
                collapsible
                collapsedHeight={320}
              />
            </Step>
            <Step
              label="Update the import paths to match your project setup"
              description="Adjust any alias or relative imports to fit your directory structure."
            />
          </Steps>
        </TabsContent>
      </Tabs>
    </div>
  );
}
