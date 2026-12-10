import type { Theme } from "@pierre/highlights";

// Syntax colors of the Eclat Zed theme by Akiyama Kohane; the light palette keeps its hues at a darker tone.
// Every color was checked for 4.5:1 against the code surface of its mode and moved along lightness if it fell short.
// Only colors are set: the site font ships without an italic face, so font styles would be synthesized.
interface Palette {
  /** Code surface. The block paints its own background; this only feeds the root style. */
  background: string;
  /** Variables, punctuation and everything without a scope of its own. */
  text: string;
  /** Brackets, delimiters, operators, escapes and doc comments. */
  muted: string;
  comment: string;
  keyword: string;
  string: string;
  /** Functions, properties, namespaces and regular expressions. */
  violet: string;
  /** Attributes, booleans, constructors and special punctuation. */
  rose: string;
  /** Numbers, types and tags. */
  amber: string;
  /** Constants and headings. */
  teal: string;
}

function createTheme(name: string, appearance: "light" | "dark", palette: Palette): Theme {
  return {
    name,
    appearance,
    style: {
      "editor.background": palette.background,
      "editor.foreground": palette.text,
      syntax: {
        primary: palette.muted,
        attribute: palette.rose,
        boolean: palette.rose,
        comment: palette.comment,
        "comment.doc": palette.muted,
        constant: palette.teal,
        constructor: palette.rose,
        embedded: palette.text,
        emphasis: palette.violet,
        "emphasis.strong": palette.amber,
        enum: palette.text,
        function: palette.violet,
        hint: palette.violet,
        keyword: palette.keyword,
        label: palette.string,
        link_text: palette.string,
        link_uri: palette.string,
        namespace: palette.violet,
        number: palette.amber,
        operator: palette.muted,
        predictive: palette.violet,
        preproc: palette.string,
        property: palette.violet,
        punctuation: palette.text,
        "punctuation.bracket": palette.muted,
        "punctuation.delimiter": palette.muted,
        "punctuation.list_marker": palette.string,
        "punctuation.markup": palette.string,
        "punctuation.special": palette.rose,
        selector: palette.amber,
        "selector.pseudo": palette.rose,
        string: palette.string,
        "string.escape": palette.muted,
        "string.regex": palette.violet,
        "string.special": palette.violet,
        "string.special.symbol": palette.violet,
        tag: palette.amber,
        "text.literal": palette.rose,
        title: palette.teal,
        type: palette.amber,
        variable: palette.text,
        "variable.special": palette.violet,
        variant: palette.amber,
      },
    },
  };
}

export const eclatLight = createTheme("Eclat Light", "light", {
  background: "#f5f4ef",
  text: "#2e2d26",
  muted: "#6b6a60",
  comment: "#6f6e64",
  keyword: "#b23a48",
  string: "#667018",
  violet: "#6a55a3",
  rose: "#a04566",
  amber: "#9a5f1c",
  teal: "#1f7358",
});

export const eclatDark = createTheme("Eclat Dark", "dark", {
  background: "#22211d",
  text: "#c0beaf",
  muted: "#8f8f8a",
  comment: "#898989",
  keyword: "#da7c7e",
  string: "#a0a973",
  violet: "#aa9dca",
  rose: "#ce94a7",
  amber: "#d1a075",
  teal: "#47987c",
});
