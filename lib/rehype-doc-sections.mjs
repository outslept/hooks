/**
 * Splits a compiled MDX page into numbered sections: every `##` heading and the content up to
 * the next one become `<DocSection>`, the content before the first `##` becomes section 0.
 *
 * It runs last, as a rehype plugin, so the structure used for search, llms text and the table
 * of contents is already built from the original headings and stays untouched.
 */

/** @param {any} node */
function isBlank(node) {
  return node.type === "text" && !node.value.trim();
}

/** @param {any} node @returns {string} */
function textOf(node) {
  if (node.type === "text") {
    return node.value;
  }
  return Array.isArray(node.children) ? node.children.map(textOf).join("") : "";
}

/** @param {string} name @param {string} value */
function attribute(name, value) {
  return { type: "mdxJsxAttribute", name, value };
}

export function rehypeDocSections() {
  /** @param {any} tree */
  return (tree) => {
    // import/export statements added by other plugins must stay at the top level of the module.
    /** @type {any[]} */
    const esm = [];
    /** @type {{ label: string; id?: string; index: number; children: any[] }[]} */
    const sections = [];
    let current = null;
    let hasHeading = false;

    for (const node of tree.children) {
      if (node.type === "mdxjsEsm") {
        esm.push(node);
        continue;
      }
      if (isBlank(node)) {
        continue;
      }

      if (node.type === "element" && node.tagName === "h2") {
        hasHeading = true;
        const id = typeof node.properties?.id === "string" ? node.properties.id : undefined;
        current = {
          label: textOf(node).trim(),
          id,
          index: sections.filter((section) => section.index > 0).length + 1,
          children: [],
        };
        sections.push(current);
        continue;
      }

      if (!current) {
        current = { label: "preview", id: "preview", index: 0, children: [] };
        sections.push(current);
      }
      current.children.push(node);
    }

    // Pages without a `##` (such as an index page) keep their original layout.
    if (!hasHeading) {
      return;
    }

    tree.children = [
      ...esm,
      ...sections.map((section) => ({
        type: "mdxJsxFlowElement",
        name: "DocSection",
        attributes: [
          attribute("label", section.label),
          attribute("index", String(section.index)),
          ...(section.id ? [attribute("id", section.id)] : []),
        ],
        children: section.children,
      })),
    ];
  };
}
