/**
 * Renders parsed markdown blocks. Each run of text-only blocks (see `flow.ts`)
 * and each other block is its own memoized component, keyed by its first
 * block's source offset (see `keyedBlocks`), so while a reply streams only the
 * part that is still growing renders again; finished ones keep their native
 * views and state.
 */

import {
  Fragment,
  memo,
  use,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Linking, View, type LayoutChangeEvent, type TextStyle } from "react-native";
import { Text } from "@/src/ui/Text";
// RNGH's ScrollView claims a sideways swipe before the drawer's pan can, so a
// wide table scrolls instead of the sidebar opening.
import { ScrollView } from "react-native-gesture-handler";
import {
  blockGap,
  keyedBlocks,
  listItemBlocks,
  listMarkers,
  nodeText,
  sameNode,
  tableRows,
} from "./blocks";
import { CodeBlock } from "./CodeBlock";
import { flowSpans, inlineSpans, isFlowing, spanText, type Span } from "./flow";
import type { MarkdownNode } from "./parse";
import { HighlightScope } from "./quoting";
import type { MarkdownTheme } from "./styles";

function openLink(url: string) {
  void Linking.openURL(url).catch(() => undefined);
}

/** The words to light up in a text view, and how far into its text rendering has got. */
interface Mark {
  start: number;
  end: number;
  at: number;
}

function marked(content: string, mark: Mark | null, theme: MarkdownTheme, key: number): ReactNode {
  if (!mark) return content;
  const from = mark.at;
  mark.at += content.length;
  const start = Math.max(mark.start, from) - from;
  const end = Math.min(mark.end, mark.at) - from;
  if (start >= end) return content;
  return (
    <Fragment key={key}>
      {content.slice(0, start)}
      <Text style={{ backgroundColor: theme.highlight }}>{content.slice(start, end)}</Text>
      {content.slice(end)}
    </Fragment>
  );
}

function renderSpans(spans: readonly Span[], theme: MarkdownTheme, mark: Mark | null): ReactNode[] {
  return spans.map((span, index) => {
    if (typeof span === "string") return marked(span, mark, theme, index);
    const children = renderSpans(span.children, theme, mark);
    const { href } = span;
    if (href === undefined) {
      return (
        <Text key={index} style={span.style}>
          {children}
        </Text>
      );
    }
    return (
      <Text key={index} accessibilityRole="link" onPress={() => openLink(href)} style={span.style}>
        {children}
      </Text>
    );
  });
}

function SpanText({
  spans,
  theme,
  style,
}: {
  spans: readonly Span[];
  theme: MarkdownTheme;
  style?: TextStyle;
}) {
  const highlight = use(HighlightScope);
  const start = highlight ? spanText(spans).indexOf(highlight.text) : -1;
  const lit = start >= 0 && highlight !== null;
  const shown = useRef<View>(null);
  const onShown = lit ? highlight.onShown : undefined;
  useEffect(() => {
    if (onShown && shown.current) onShown(shown.current);
  }, [onShown]);

  const text = (
    <Text selectable={theme.selectable} style={[theme.body, style]}>
      {renderSpans(spans, theme, lit ? { start, end: start + highlight.text.length, at: 0 } : null)}
    </Text>
  );
  // Text can't be measured on its own; the view is there to say where it is.
  return lit ? (
    <View ref={shown} collapsable={false}>
      {text}
    </View>
  ) : (
    text
  );
}

interface FlowProps {
  nodes: readonly MarkdownNode[];
  theme: MarkdownTheme;
  depth: number;
  compact: boolean;
}

const Flow = memo(
  function Flow({ nodes, theme, depth, compact }: FlowProps) {
    return <SpanText spans={flowSpans(nodes, theme, depth, compact)} theme={theme} />;
  },
  (previous, next) =>
    previous.theme === next.theme &&
    previous.depth === next.depth &&
    previous.compact === next.compact &&
    previous.nodes.length === next.nodes.length &&
    previous.nodes.every((node, index) => sameNode(node, next.nodes[index])),
);

function List({ node, theme, live, depth }: BlockProps) {
  const markers = listMarkers(node, depth);
  const markerWidth = node.ordered
    ? 10 + Math.max(...markers.map((marker) => marker.length)) * 9
    : 20;
  const items = keyedBlocks(node.children ?? []);
  return (
    <View>
      {items.map(({ key, node: item }, index) => (
        <View key={key} style={{ flexDirection: "row", marginTop: index > 0 ? 4 : 0 }}>
          <Text
            style={[
              theme.body,
              {
                width: markerWidth,
                color: theme.muted,
                textAlign: node.ordered ? "right" : "left",
              },
              node.ordered ? { paddingRight: 6 } : null,
            ]}
          >
            {markers[index]}
          </Text>
          <View style={{ flex: 1 }}>
            <MarkdownBlocks
              nodes={listItemBlocks(item)}
              theme={theme}
              live={live && index === items.length - 1}
              depth={depth + 1}
              compact
            />
          </View>
        </View>
      ))}
    </View>
  );
}

const CELL_PADDING = 8;
// Past this a cell's text wraps rather than widening its column further.
const MAX_CELL_TEXT_WIDTH = 240;

const CELL_ALIGN = { left: "flex-start", center: "center", right: "flex-end" } as const;

function Table({ node, theme }: { node: MarkdownNode; theme: MarkdownTheme }) {
  const rows = tableRows(node);
  // Each column is as wide as its widest cell's text. Flex can't line up a
  // column across separate rows by content, so every cell's text reports its
  // natural width and the column takes the largest. Text only grows while a
  // reply streams, so a column never needs to shrink.
  const [widths, setWidths] = useState<number[]>([]);
  const measure = useCallback((column: number, event: LayoutChangeEvent) => {
    const width = Math.ceil(event.nativeEvent.layout.width);
    setWidths((previous) => {
      if ((previous[column] ?? 0) >= width) return previous;
      const next = [...previous];
      next[column] = width;
      return next;
    });
  }, []);

  return (
    <View
      style={{ borderColor: theme.border, borderWidth: 1, borderRadius: 12, overflow: "hidden" }}
    >
      {/* A table narrower than the screen still fills it: every column grows
          by the same amount in every row. */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <View style={{ flexGrow: 1 }}>
          {rows.map((row, rowIndex) => {
            const cells = row.children ?? [];
            const header = cells.some((cell) => cell.isHeader);
            return (
              <View
                key={rowIndex}
                style={{
                  flexDirection: "row",
                  backgroundColor: header ? theme.panel : undefined,
                  borderTopColor: theme.border,
                  borderTopWidth: rowIndex > 0 ? 1 : 0,
                }}
              >
                {cells.map((cell, cellIndex) => (
                  <View
                    key={cellIndex}
                    style={{
                      minWidth:
                        widths[cellIndex] === undefined
                          ? undefined
                          : widths[cellIndex] + CELL_PADDING * 2,
                      flexGrow: 1,
                      padding: CELL_PADDING,
                    }}
                  >
                    {/* Hugs the text, so it measures the text and not the
                        column it has been stretched to. */}
                    <View
                      onLayout={(event) => measure(cellIndex, event)}
                      style={{
                        alignSelf: CELL_ALIGN[cell.align ?? "left"],
                        maxWidth: MAX_CELL_TEXT_WIDTH,
                      }}
                    >
                      <SpanText
                        spans={inlineSpans(cell.children ?? [], theme)}
                        theme={theme}
                        style={{
                          fontWeight: cell.isHeader ? "700" : undefined,
                          textAlign: cell.align,
                        }}
                      />
                    </View>
                  </View>
                ))}
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

interface BlockProps {
  node: MarkdownNode;
  theme: MarkdownTheme;
  /** The reply is still streaming and this block is its end. */
  live: boolean;
  /** List nesting: 0 outside any list. */
  depth: number;
}

const Block = memo(
  function Block({ node, theme, live, depth }: BlockProps) {
    switch (node.type) {
      case "list":
        return <List node={node} theme={theme} live={live} depth={depth} />;
      case "code_block":
        return (
          <CodeBlock
            code={nodeText(node).replace(/\n$/, "")}
            language={node.language || undefined}
            theme={theme}
            live={live}
          />
        );
      case "blockquote":
        return (
          <View
            style={{
              backgroundColor: theme.panel,
              borderLeftColor: theme.border,
              borderLeftWidth: 3,
              borderRadius: 4,
              paddingHorizontal: 12,
              paddingVertical: 6,
            }}
          >
            <MarkdownBlocks nodes={node.children ?? []} theme={theme} live={live} depth={depth} />
          </View>
        );
      case "table":
        return <Table node={node} theme={theme} />;
      case "horizontal_rule":
        return <View style={{ height: 1, marginVertical: 6, backgroundColor: theme.border }} />;
      default:
        return null;
    }
  },
  (previous, next) =>
    previous.theme === next.theme &&
    previous.live === next.live &&
    previous.depth === next.depth &&
    sameNode(previous.node, next.node),
);

export interface MarkdownBlocksProps {
  nodes: readonly MarkdownNode[];
  theme: MarkdownTheme;
  /** The reply is still streaming; only the last block can still change. */
  live: boolean;
  depth?: number;
  /** Tight spacing, for the blocks inside a list item. */
  compact?: boolean;
}

export function MarkdownBlocks({
  nodes,
  theme,
  live,
  depth = 0,
  compact = false,
}: MarkdownBlocksProps) {
  const keyed = keyedBlocks(nodes);
  const parts: ReactNode[] = [];
  for (let index = 0; index < nodes.length;) {
    const { key, node } = keyed[index];
    const gap = blockGap(nodes[index - 1], node, compact);
    let end = index + 1;
    if (isFlowing(node)) {
      while (end < nodes.length && isFlowing(nodes[end])) end += 1;
    }
    parts.push(
      <View key={key} style={gap ? { marginTop: gap } : undefined}>
        {isFlowing(node) ? (
          <Flow nodes={nodes.slice(index, end)} theme={theme} depth={depth} compact={compact} />
        ) : (
          <Block node={node} theme={theme} live={live && end === nodes.length} depth={depth} />
        )}
      </View>,
    );
    index = end;
  }
  return parts;
}
