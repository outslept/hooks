import type { CSSProperties } from "react";

export const OG_SIZE = { width: 1200, height: 630 } as const;

export interface OgRow {
  label: string;
  text: string;
  maxLines?: number;
  link?: boolean;
}

export interface OgCardProps {
  title: string;
  rows: Array<OgRow>;
}

// Satori renders a flexbox subset without CSS variables, so the spec-sheet grid of the site is
// rebuilt from fixed pixel widths and literal colors.
const COLOR = {
  background: "#f5f4ef",
  foreground: "#16150f",
  muted: "#6b6a60",
  rule: "#d9d7cf",
  link: "#0a7396",
} as const;

const PAD = 48;
const LABEL_WIDTH = 232;
// Slack for the vertical rule, so a full line never touches the right edge.
const TEXT_WIDTH = OG_SIZE.width - LABEL_WIDTH - PAD * 2 - 8;
const HEADER_HEIGHT = 168;
const BODY_SIZE = 26;
const LABEL_SIZE = 24;
const TITLE_SIZE = 76;
// JetBrains Mono advances 600 of 1000 units per glyph. Lines are wrapped and clipped by hand
// because a monospace width is exact, while Satori's own wrapping cannot clamp with an ellipsis.
const ADVANCE = 0.6;
const ELLIPSIS = "\u2026";
const RULE = `2px solid ${COLOR.rule}`;

function columnsFor(size: number) {
  return Math.floor(TEXT_WIDTH / (size * ADVANCE) + 1e-6);
}

function fit(length: number, max: number) {
  return Math.min(max, Math.floor(TEXT_WIDTH / (Math.max(length, 1) * ADVANCE) + 1e-6));
}

function clip(line: string, columns: number) {
  return line.length > columns ? `${line.slice(0, columns - 1)}${ELLIPSIS}` : line;
}

function wrap(text: string, columns: number, maxLines: number): Array<string> {
  const lines: Array<string> = [];
  let current = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= columns) {
      current = candidate;
    } else {
      if (current) {
        lines.push(current);
      }
      current = word;
    }
  }
  if (current) {
    lines.push(current);
  }
  if (lines.length <= maxLines) {
    return lines.map((line) => clip(line, columns));
  }
  const kept = lines.slice(0, maxLines);
  kept[maxLines - 1] = `${kept[maxLines - 1]}${ELLIPSIS}`;
  return kept.map((line) => clip(line, columns));
}

const labelCell: CSSProperties = {
  display: "flex",
  alignItems: "center",
  flexShrink: 0,
  width: LABEL_WIDTH,
  paddingLeft: PAD,
  borderRight: RULE,
};

const contentCell: CSSProperties = {
  display: "flex",
  alignItems: "center",
  flexGrow: 1,
  paddingLeft: PAD,
  paddingRight: PAD,
};

// The same mark as components/logo.tsx, with literal colors: an SVG inside an image has no
// currentColor to inherit.
function Mark({ size }: { size: number }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="14 14 39 39">
      <path
        d="M35.62 45.52A14 14 0 1 1 45.52 35.62"
        fill="none"
        stroke={COLOR.foreground}
        strokeWidth="7"
        strokeLinecap="round"
      />
      <circle cx="47.5" cy="47.5" r="4.5" fill={COLOR.foreground} />
    </svg>
  );
}

function CardRow({ row, last }: { row: OgRow; last: boolean }) {
  const maxLines = row.maxLines ?? 1;
  const size = maxLines > 1 ? BODY_SIZE : fit(row.text.length, BODY_SIZE);
  const lines = wrap(row.text, columnsFor(size), maxLines);
  const frame: CSSProperties = last
    ? { display: "flex", flexGrow: 1 }
    : {
        display: "flex",
        flexShrink: 0,
        height: maxLines > 1 ? 176 : 100,
        borderBottom: RULE,
      };
  return (
    <div style={frame}>
      <div style={labelCell}>
        <div style={{ display: "flex", fontSize: LABEL_SIZE, color: COLOR.muted }}>{row.label}</div>
      </div>
      <div style={contentCell}>
        <div
          style={{
            display: "flex",
            whiteSpace: "pre",
            fontSize: size,
            lineHeight: 1.4,
            color: row.link ? COLOR.link : COLOR.foreground,
            textDecoration: row.link ? "underline" : "none",
            textDecorationColor: COLOR.link,
          }}
        >
          {lines.join("\n")}
        </div>
      </div>
    </div>
  );
}

export function OgCard({ title, rows }: OgCardProps) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: OG_SIZE.width,
        height: OG_SIZE.height,
        overflow: "hidden",
        backgroundColor: COLOR.background,
        color: COLOR.foreground,
        fontFamily: "JetBrains Mono",
      }}
    >
      <div style={{ display: "flex", flexShrink: 0, height: HEADER_HEIGHT, borderBottom: RULE }}>
        <div style={labelCell}>
          <Mark size={88} />
        </div>
        <div style={contentCell}>
          <div
            style={{
              display: "flex",
              whiteSpace: "nowrap",
              fontSize: fit(title.length, TITLE_SIZE),
              fontWeight: 700,
            }}
          >
            {title}
          </div>
        </div>
      </div>
      {rows.map((row, index) => (
        <CardRow key={row.label} row={row} last={index === rows.length - 1} />
      ))}
    </div>
  );
}
