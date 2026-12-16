/**
 * Turns markdown that is only text (paragraphs, headings, lists of them) into
 * spans for one native text view. Android keeps a selection inside the text
 * view it started in, so a drag can only cross blocks drawn by the same one.
 * Code blocks, tables, quotes and rules need views of their own and end a run.
 */

import type { TextStyle } from "react-native";
import { blockGap, listItemBlocks, listMarkers, nodeText } from "./blocks";
import type { MarkdownNode } from "./parse";
import { MONOSPACE, type MarkdownTheme } from "./styles";

export type Span = string | { style?: TextStyle; href?: string; children: Span[] };

// Text has no margins or hanging indents, so list rows are laid out with
// spaces. The no-break spaces keep a marker on the line of its first word.
const INDENT = " ";
const MARKER_GAP = "  ";
const CONTINUATION = "  ";

function isSafeLink(url: string): boolean {
  return /^(https?:\/\/|mailto:)/i.test(url.trim());
}

export function inlineSpans(nodes: readonly MarkdownNode[], theme: MarkdownTheme): Span[] {
  return nodes.map((node): Span => {
    const children = () => inlineSpans(node.children ?? [], theme);
    switch (node.type) {
      case "text":
      case "html_inline":
      case "math_inline":
        return node.content ?? "";
      case "soft_break":
      case "line_break":
        return "\n";
      case "bold":
        return { style: { fontWeight: "700" }, children: children() };
      case "italic":
        return { style: { fontStyle: "italic" }, children: children() };
      case "strikethrough":
        return {
          style: { color: theme.muted, textDecorationLine: "line-through" },
          children: children(),
        };
      case "code_inline":
        return {
          style: {
            fontFamily: MONOSPACE,
            fontSize: 14,
            backgroundColor: theme.inlineCodeBackground,
          },
          children: [node.content ?? ""],
        };
      case "link": {
        const href = node.href ?? "";
        if (!isSafeLink(href)) return { children: children() };
        return {
          style: { color: theme.link, textDecorationLine: "underline" },
          href,
          children: children(),
        };
      }
      case "image":
        // Remote images are never fetched; the alt text stands in.
        return { style: { color: theme.muted }, children: [node.alt ?? ""] };
      default:
        return { children: children() };
    }
  });
}

export function spanText(spans: readonly Span[]): string {
  return spans.map((span) => (typeof span === "string" ? span : spanText(span.children))).join("");
}

/** Whether a block can share a text view with its neighbours. */
export function isFlowing(node: MarkdownNode): boolean {
  switch (node.type) {
    case "code_block":
    case "table":
    case "blockquote":
    case "horizontal_rule":
      return false;
    case "list":
      return (node.children ?? []).every((item) => listItemBlocks(item).every(isFlowing));
    default:
      return true;
  }
}

/** One paragraph of the text view. `gap` is the space above it, in px. */
interface Line {
  gap: number;
  style?: TextStyle;
  spans: Span[];
}

/** `depth` picks list markers; `level` is how many indents this run's lists add. */
function blockLines(
  node: MarkdownNode,
  theme: MarkdownTheme,
  depth: number,
  level: number,
): Line[] {
  switch (node.type) {
    case "heading":
      return [
        {
          gap: 0,
          style: theme.headings[(node.level ?? 1) - 1],
          spans: inlineSpans(node.children ?? [], theme),
        },
      ];
    case "list":
      return listLines(node, theme, depth, level);
    case "html_block":
    case "math_block":
      return [{ gap: 0, spans: [nodeText(node).replace(/\n$/, "")] }];
    default:
      return [{ gap: 0, spans: inlineSpans(node.children ?? [], theme) }];
  }
}

function listLines(list: MarkdownNode, theme: MarkdownTheme, depth: number, level: number): Line[] {
  const markers = listMarkers(list, depth);
  const indent = INDENT.repeat(level);
  return (list.children ?? []).flatMap((item, index) => {
    let marker: string | null = markers[index];
    return listItemBlocks(item).flatMap((block) => {
      // A nested list indents its own rows.
      if (block.type === "list") return listLines(block, theme, depth + 1, level + 1);
      return blockLines(block, theme, depth + 1, level + 1).map((line) => {
        const lead = marker === null ? indent + CONTINUATION : indent + marker + MARKER_GAP;
        marker = null;
        return {
          ...line,
          spans: [{ style: { color: theme.muted }, children: [lead] }, ...line.spans],
        };
      });
    });
  });
}

/**
 * A run of flowing blocks as one span tree. Blocks are apart by an empty line
 * as tall as the gap between them, which is also what puts a blank line
 * between paragraphs in copied text. Rows inside a list sit tight, since a gap
 * there would put blank lines between them when copied.
 */
export function flowSpans(
  nodes: readonly MarkdownNode[],
  theme: MarkdownTheme,
  depth: number,
  compact: boolean,
): Span[] {
  const lines = nodes.flatMap((node, index) => {
    const [first, ...rest] = blockLines(node, theme, depth, 0);
    if (!first) return rest;
    const gap = compact ? 0 : blockGap(nodes[index - 1], node, false);
    return [{ ...first, gap }, ...rest];
  });
  return lines.flatMap((line, index): Span[] => {
    // The newline that ends a line takes the line's style: a paragraph whose
    // characters disagree on line height lays out with either one.
    const body: Span = {
      style: line.style,
      children: index < lines.length - 1 ? [...line.spans, "\n"] : line.spans,
    };
    return index > 0 && line.gap > 0
      ? [{ style: { lineHeight: line.gap }, children: ["\n"] }, body]
      : [body];
  });
}
