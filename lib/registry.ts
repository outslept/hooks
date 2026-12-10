import fs from "node:fs";
import path from "node:path";
import { appName, appUrl, registryBaseUrl } from "./shared.ts";

const ROOT_DIR = process.cwd();
const HOOKS_DIR = path.join(ROOT_DIR, "hooks");
const EVENT_TARGET_FILE = path.join(ROOT_DIR, "lib", "event-target.ts");
const EVENT_TARGET_ITEM = "event-target";

export type RegistryItemType = "registry:hook" | "registry:lib";

export interface RegistryFile {
  path: string;
  type: RegistryItemType;
  target: string;
  content?: string;
}

export interface RegistryItem {
  $schema?: string;
  name: string;
  type: RegistryItemType;
  title: string;
  description: string;
  categories?: Array<string>;
  registryDependencies?: Array<string>;
  files: Array<RegistryFile>;
}

function escapeRegExp(value: string): string {
  return value.replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);
}

export function toKebabCase(str: string): string {
  return str
    .replaceAll(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replaceAll(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
    .toLowerCase();
}

function extractHookMetadata(
  content: string,
  hookName: string,
): { description: string; categories?: Array<string> } {
  const escapedName = escapeRegExp(hookName);
  const hookJsdocRegex = new RegExp(
    `\\/\\*\\*((?:(?!\\*\\/)[\\s\\S])*?)\\*\\/\\s*export\\s+(?:async\\s+)?(?:function|const)\\s+${escapedName}\\b`,
  );
  const match = content.match(hookJsdocRegex);

  if (!match?.[1]) {
    // oxlint-disable-next-line quality/no-known-value-widening -- the annotated return type is the contract of this helper
    return { description: `React hook ${hookName}.` };
  }

  const lines = match[1].split("\n").map((line) => line.replace(/^\s*\*\s?/, "").trim());
  const descriptionParts: Array<string> = [];
  const categories: Array<string> = [];
  let seenTag = false;

  for (const line of lines) {
    if (line.startsWith("@")) {
      seenTag = true;
      const categoryMatch = line.match(/^@category\s+(.+)$/i);
      if (categoryMatch?.[1]) {
        categories.push(categoryMatch[1].trim().toLowerCase());
      }
      continue;
    }

    if (!seenTag && line.length > 0) {
      descriptionParts.push(line);
    }
  }

  const description = descriptionParts.join(" ").trim() || `React hook ${hookName}.`;

  // oxlint-disable-next-line quality/no-known-value-widening -- the annotated return type is the contract of this helper
  return {
    description,
    // oxlint-disable-next-line quality/no-conditional-empty-object-spread -- omits the key instead of writing undefined into the object
    ...(categories.length > 0 ? { categories } : {}),
  };
}

// Any import counts, including type-only ones: the shipped file must resolve every local import.
function importsEventTarget(content: string): boolean {
  return /\bfrom\s+['"](?:@\/lib\/event-target|\.\.\/lib\/event-target)['"]/.test(content);
}

function extractDependencies(content: string, selfName: string): Array<string> {
  const deps = new Set<string>();

  if (importsEventTarget(content)) {
    deps.add(`${registryBaseUrl}/${EVENT_TARGET_ITEM}.json`);
  }

  const hookImportRegex = /from\s+['"](?:@\/hooks\/|\.\.?\/)(use[A-Za-z0-9]+)['"]/g;
  for (const match of content.matchAll(hookImportRegex)) {
    const dep = match[1];
    if (dep && dep !== selfName) {
      deps.add(`${registryBaseUrl}/${dep}.json`);
    }
  }

  return Array.from(deps);
}

function buildRegistryItems(): Array<RegistryItem> {
  const files = fs
    .readdirSync(HOOKS_DIR)
    .filter((file) => file.endsWith(".ts") && file !== "index.ts")
    .sort((a, b) => a.localeCompare(b));

  const hookItems: Array<RegistryItem> = files.map((file) => {
    const hookName = path.basename(file, ".ts");
    const fullPath = path.join(HOOKS_DIR, file);
    const content = fs.readFileSync(fullPath, "utf8");
    const { description, categories } = extractHookMetadata(content, hookName);
    const registryDependencies = extractDependencies(content, hookName);

    return {
      name: hookName,
      type: "registry:hook",
      title: hookName,
      description,
      // oxlint-disable-next-line quality/no-conditional-empty-object-spread -- omits the key instead of writing undefined into the object
      ...(categories ? { categories } : {}),
      // oxlint-disable-next-line quality/no-conditional-empty-object-spread -- omits the key instead of writing undefined into the object
      ...(registryDependencies.length > 0 ? { registryDependencies } : {}),
      files: [
        {
          path: `hooks/${file}`,
          type: "registry:hook",
          target: `@hooks/${file}`,
          content,
        },
      ],
    };
  });

  let eventTargetItem: RegistryItem | null = null;

  if (fs.existsSync(EVENT_TARGET_FILE)) {
    const content = fs.readFileSync(EVENT_TARGET_FILE, "utf8");
    const registryDependencies = extractDependencies(content, EVENT_TARGET_ITEM);

    eventTargetItem = {
      name: EVENT_TARGET_ITEM,
      type: "registry:lib",
      title: "DOM Target Utilities",
      description:
        "Utilities (resolveTargetElement, isRefObject) for resolving DOM elements and React refs.",
      // oxlint-disable-next-line quality/no-conditional-empty-object-spread -- omits the key instead of writing undefined into the object
      ...(registryDependencies.length > 0 ? { registryDependencies } : {}),
      files: [
        {
          path: "lib/event-target.ts",
          type: "registry:lib",
          target: "@lib/event-target.ts",
          content,
        },
      ],
    };
  }

  const allBundle: RegistryItem = {
    name: "all",
    type: "registry:hook",
    title: "All Hooks",
    description: "Complete collection of all ohooks React hooks and utilities.",
    files: [
      ...(eventTargetItem ? eventTargetItem.files : []),
      ...hookItems.flatMap((item) => item.files),
    ],
  };

  return [...(eventTargetItem ? [eventTargetItem] : []), ...hookItems, allBundle];
}

export function getRegistryCatalog() {
  const items = getAllRegistryItems().map((item) => ({
    ...item,
    files: item.files.map(({ content: _content, ...rest }) => rest),
  }));

  return {
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: appName,
    homepage: appUrl,
    items,
  };
}

export function getRegistryItemByName(rawName: string): RegistryItem | null {
  const cleanName = rawName.replace(/\.json$/i, "");
  const items = getAllRegistryItems();

  for (const item of items) {
    if (item.name === cleanName) {
      return {
        $schema: "https://ui.shadcn.com/schema/registry-item.json",
        ...item,
      };
    }

    const kebab = toKebabCase(item.name);
    if (kebab === cleanName) {
      return {
        $schema: "https://ui.shadcn.com/schema/registry-item.json",
        ...item,
        name: kebab,
      };
    }
  }

  return null;
}

// Hook sources only change between builds, so one scan per process is enough in
// production. In development the files are edited constantly, so the scan stays live.
let cachedItems: ReturnType<typeof buildRegistryItems> | undefined;

export function getAllRegistryItems() {
  if (process.env.NODE_ENV !== "production") {
    return buildRegistryItems();
  }
  return (cachedItems ??= buildRegistryItems());
}
