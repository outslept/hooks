import { source } from "@/lib/source";

type TreeNode = ReturnType<typeof source.getPageTree>["children"][number];

export interface HookLink {
  name: string;
  url: string;
}

export interface HookGroup {
  label: string;
  hooks: Array<HookLink>;
}

function toText(value: unknown): string {
  return typeof value === "string" || typeof value === "number" ? String(value) : "";
}

// Separators in meta.json ("---State---") open a group; pages before the first separator
// fall into an unlabeled one.
export function getHookGroups(): Array<HookGroup> {
  const groups: Array<HookGroup> = [];

  const addGroup = (label: string): HookGroup => {
    const group: HookGroup = { label, hooks: [] };
    groups.push(group);
    return group;
  };

  const addPage = (name: unknown, url: string) => {
    if (url === "/") {
      return;
    }
    const group = groups.at(-1) ?? addGroup("");
    group.hooks.push({ name: toText(name), url });
  };

  const walk = (nodes: Array<TreeNode>) => {
    for (const node of nodes) {
      if (node.type === "separator") {
        addGroup(toText(node.name));
      } else if (node.type === "page") {
        addPage(node.name, node.url);
      } else if (node.type === "folder") {
        if (node.index) {
          addPage(node.index.name, node.index.url);
        }
        walk(node.children);
      }
    }
  };

  walk(source.getPageTree().children);
  return groups.filter((group) => group.hooks.length > 0);
}
