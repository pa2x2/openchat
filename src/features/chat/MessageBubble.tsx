import * as Clipboard from "expo-clipboard";
import { memo, useMemo, useState } from "react";
import type { TFunction } from "i18next";
import { useTranslation } from "react-i18next";
import { ScrollView, View, type GestureResponderEvent } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Text } from "@/src/ui/Text";
import { Pressable } from "@/src/ui/Pressable";
import { totalTokens, type Message, type Quote, type TurnActivity } from "@/src/domain";
import { MarkdownContent } from "@/src/features/markdown/MarkdownContent";
import {
  HighlightScope,
  QuoteScope,
  QuoteTarget,
  type Highlight,
  type QuoteHandler,
} from "@/src/features/markdown/quoting";
import { MONOSPACE } from "@/src/features/markdown/styles";
import { bodyAfterQuotes, trimQuoted } from "@/src/lib/quotes";
import { useCopyToClipboard } from "@/src/lib/clipboard";
import { AttachmentStrip } from "./AttachmentChips";
import { FormResultCard } from "./FormResultCard";
import { ReplyDetails } from "./ReplyDetails";
import { layoutReply, type ReplyBlock } from "./replyLayout";
import { formatCost, formatTokensShort } from "./usageFormat";
import { WorkRow } from "./WorkRow";
import { Bubble } from "@/src/ui";
import { Button } from "@/src/ui/Button";
import { cn } from "@/src/lib/cn";
import { Icon } from "@/src/ui/Icon";
import { Menu, type MenuItem } from "@/src/ui/Menu";
import { Modal } from "@/src/ui/Modal";
import { useAppTheme, withAlpha } from "@/src/ui/theme";

export interface MessageBubbleProps {
  message: Message;
  showReasoning: boolean;
  /** What the live turn is doing; only the reply being written receives it. */
  activity?: TurnActivity | null;
  /** Set only on the newest reply while no turn is live. */
  onRegenerate?: () => void;
  /** Set only on user messages that can be edited, which is none while a turn is live. */
  onEdit?: (message: Message) => void;
  /** Set only on replies while no turn is live. */
  onBranch?: (message: Message) => void;
  /** The user message being edited in the composer. */
  editing?: boolean;
  /** The message comes after the one being edited, and goes with the edit. */
  dimmed?: boolean;
  /** Why a failed reply failed, when it is known. */
  error?: string | null;
  /** Present where words selected in the message can be quoted. */
  onQuote?: (quote: Quote) => void;
  onQuotePress?: (quote: Quote) => void;
  highlight?: Highlight | null;
  /** On a message a scheduled task sent: what the run's reply used, in tokens. */
  runTokens?: number;
}

/** A scheduled task's prompt, which the user didn't type: one line that opens on a tap. */
function RunMarker({
  message,
  task,
  tokens,
  dimmed,
}: {
  message: Message;
  task: string;
  tokens: number | undefined;
  dimmed: boolean;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const label = [
    t("message.scheduledRun", { name: task }),
    tokens !== undefined ? t("message.runTokens", { tokens: formatTokensShort(t, tokens) }) : null,
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <View className={cn("mb-3 mt-2 items-center px-4", dimmed && "opacity-50")}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={label}
        className="flex-row items-center gap-1.5 rounded-full px-3 py-1 active:bg-surface"
        hitSlop={6}
        onPress={() => setOpen((current) => !current)}
        testID="run-marker"
      >
        <Icon name="calendar-clock" size={14} tone="textMuted" />
        <Text className="text-[13px] text-text-muted" numberOfLines={1}>
          {label}
        </Text>
      </Pressable>
      {open ? (
        <Text className="mt-1 text-center text-[13px] leading-[18px] text-text-muted" selectable>
          {message.text}
        </Text>
      ) : null}
    </View>
  );
}

function quoteHandler(message: Message, onQuote?: (quote: Quote) => void): QuoteHandler | null {
  if (!onQuote) return null;
  return (selected, code) => {
    const text = trimQuoted(selected, code !== undefined);
    if (text) onQuote({ messageId: message.id, text, ...(code !== undefined ? { code } : {}) });
  };
}

/** A terminal outcome worth a line under the message; live states show inline, errors in a card. */
function statusFor(t: TFunction, message: Message): string | undefined {
  return message.status === "interrupted" ? t("reply.stopped") : undefined;
}

function CopyButton({ text, label, testID }: { text: string; label: string; testID: string }) {
  const { t } = useTranslation();
  const { copied, copy } = useCopyToClipboard();
  return (
    <Pressable
      accessibilityLabel={copied ? t("common.copied") : label}
      accessibilityRole="button"
      className="h-9 w-9 items-center justify-center rounded-full active:bg-surface"
      onPress={() => copy(text)}
      testID={testID}
    >
      <Icon name={copied ? "check" : "content-copy"} size={17} tone="textMuted" />
    </Pressable>
  );
}

/** What a running reply has used so far; it moves when a step ends, not as text arrives. */
function runningCount(t: TFunction, message: Message): string | null {
  if (!message.usage) return null;
  const used = [
    t("context.tokenCount", { tokens: formatTokensShort(t, totalTokens(message.usage)) }),
    formatCost(t, message.cost),
  ]
    .filter(Boolean)
    .join(" · ");
  return t("reply.soFar", { used });
}

function ReplyError({ error, onRetry }: { error: string | null; onRetry?: () => void }) {
  const { t } = useTranslation();
  return (
    <View
      accessibilityLiveRegion="polite"
      className="mt-2.5 flex-row items-start gap-3 rounded-[18px] bg-surface px-3.5 py-3"
      testID="reply-error"
    >
      <View className="pt-px">
        <Icon name="alert-circle-outline" size={20} tone="danger" />
      </View>
      <View className="flex-1">
        <Text className="text-[15px] font-medium text-text">{t("reply.failedTitle")}</Text>
        {error ? (
          <Text className="mt-0.5 text-[13.5px] leading-[18px] text-text-muted">{error}</Text>
        ) : null}
        {onRetry ? (
          <Pressable
            accessibilityRole="button"
            accessibilityHint={t("reply.regenerateHint")}
            className="mt-2.5 h-9 flex-row items-center gap-1.5 self-start rounded-full bg-raised-hover px-3.5 active:opacity-80"
            onPress={onRetry}
            testID="reply-retry"
          >
            <Icon name="refresh" size={17} />
            <Text className="text-sm font-medium text-text">{t("reply.retry")}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

/** How long the Select text screen takes to slide away. */
const SELECT_TEXT_CLOSE_MS = 350;

/**
 * The message's text, selectable, over the whole screen, as one text view so
 * a selection can run across all of it. A full-screen view rather than a
 * sheet: a sheet's drag-to-dismiss takes the long press that starts a
 * selection.
 */
function SelectText({
  text,
  onClose,
  onQuote,
}: {
  text: string;
  onClose: () => void;
  onQuote: QuoteHandler | null;
}) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();
  const quote: QuoteHandler | null =
    onQuote &&
    ((quoted, code) => {
      onClose();
      // The comment box only gets the keyboard once this screen's window is
      // gone; asked for while it is closing, focus is lost.
      setTimeout(() => onQuote(quoted, code), SELECT_TEXT_CLOSE_MS);
    });
  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
        <View className="h-14 justify-center px-5">
          <Text className="text-lg font-medium text-text">{t("message.selectText")}</Text>
        </View>
        <ScrollView contentContainerClassName="px-5 pb-6 pt-2">
          <QuoteScope value={quote}>
            <QuoteTarget>
              <Text
                selectable
                selectionColor={withAlpha(colors.primary, 0.35)}
                className="text-base leading-6 text-text"
                testID="select-text"
              >
                {text}
              </Text>
            </QuoteTarget>
          </QuoteScope>
        </ScrollView>
        <View className="px-4 pt-2" style={{ paddingBottom: insets.bottom + 12 }}>
          <Button
            label={t("common.done")}
            variant="secondary"
            onPress={onClose}
            testID="select-text-close"
          />
        </View>
      </View>
    </Modal>
  );
}

/**
 * The user's own text. A long press opens its menu: copy, select text (in a
 * view of its own, since the bubble's text is not selectable in place) and,
 * on the message that allows it, edit.
 */
function QuoteBar({
  quote,
  onPress,
  onLongPress,
}: {
  quote: Quote;
  onPress?: (quote: Quote) => void;
  onLongPress: (event: GestureResponderEvent) => void;
}) {
  const { t } = useTranslation();
  return (
    <Pressable
      accessibilityHint={onPress ? t("quote.showSourceHint") : undefined}
      accessibilityLabel={t("quote.sent", { text: quote.text })}
      accessibilityRole={onPress ? "button" : undefined}
      className="border-l-[3px] border-user-bubble-text/50 pl-2.5 active:opacity-70"
      onLongPress={onLongPress}
      onPress={onPress ? () => onPress(quote) : undefined}
      testID="message-quote"
    >
      <Text
        className="text-[15px] leading-[21px] text-user-bubble-text opacity-80"
        numberOfLines={4}
        style={quote.code !== undefined ? { fontFamily: MONOSPACE, fontSize: 13.5 } : undefined}
      >
        {quote.text}
      </Text>
    </Pressable>
  );
}

function UserText({
  message,
  onEdit,
  editing,
  onQuote,
  onQuotePress,
}: {
  message: Message;
  onEdit?: (message: Message) => void;
  editing: boolean;
  onQuote: QuoteHandler | null;
  onQuotePress?: (quote: Quote) => void;
}) {
  const { t } = useTranslation();
  const [menuAt, setMenuAt] = useState<number | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [selecting, setSelecting] = useState(false);

  const items: MenuItem[] = [
    {
      label: t("message.copy"),
      icon: "content-copy",
      onPress: () => void Clipboard.setStringAsync(message.text).catch(() => undefined),
      testID: "message-menu-copy",
    },
    {
      label: t("message.selectText"),
      icon: "cursor-text",
      onPress: () => setSelecting(true),
      testID: "message-menu-select",
    },
  ];
  if (onEdit) {
    items.push({
      label: t("message.edit"),
      icon: "pencil-outline",
      onPress: () => onEdit(message),
      testID: "message-menu-edit",
    });
  }

  const openMenu = (event: GestureResponderEvent) => {
    setMenuAt(event.nativeEvent.pageY + 12);
    setMenuOpen(true);
  };
  const body = message.quotes ? bodyAfterQuotes(message.text, message.quotes) : null;

  return (
    <>
      <Bubble
        role="user"
        status={statusFor(t, message)}
        highlighted={editing}
        onLongPress={openMenu}
      >
        {message.quotes && body !== null ? (
          <View className="gap-2.5" testID={`markdown-${message.id}`}>
            {/* A sent message's quotes never change, so their place is their key. */}
            {message.quotes.map((quote, index) => (
              <View key={index} className="gap-1">
                <QuoteBar quote={quote} onPress={onQuotePress} onLongPress={openMenu} />
                {quote.comment ? (
                  <MarkdownContent role="user" streaming={false} text={quote.comment} />
                ) : null}
              </View>
            ))}
            {body ? <MarkdownContent role="user" streaming={false} text={body} /> : null}
          </View>
        ) : (
          <MarkdownContent
            role="user"
            streaming={false}
            text={message.text}
            testID={`markdown-${message.id}`}
          />
        )}
      </Bubble>
      <Menu
        visible={menuOpen}
        onClose={() => setMenuOpen(false)}
        items={items}
        anchor={{ y: menuAt ?? 0, side: "right", inset: 16 }}
        testID="message-menu"
      />
      {selecting ? (
        <SelectText text={message.text} onClose={() => setSelecting(false)} onQuote={onQuote} />
      ) : null}
    </>
  );
}

export const MessageBubble = memo(function MessageBubble({
  message,
  showReasoning,
  activity = null,
  onRegenerate,
  onEdit,
  onBranch,
  editing = false,
  dimmed = false,
  error = null,
  onQuote,
  onQuotePress,
  highlight = null,
  runTokens,
}: MessageBubbleProps) {
  const { t } = useTranslation();
  const streaming = message.status === "pending" || message.status === "streaming";
  const attachments = message.attachments ?? [];
  const isUser = message.role === "user";
  const hasText = message.text.length > 0;
  const [foldOpen, setFoldOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selecting, setSelecting] = useState(false);
  const layout = useMemo(
    () => (isUser ? null : layoutReply(t, message, { showReasoning, activity })),
    [isUser, message, showReasoning, activity, t],
  );

  if (isUser && message.scheduledTask !== undefined) {
    return (
      <RunMarker
        message={message}
        task={message.scheduledTask}
        tokens={runTokens}
        dimmed={dimmed}
      />
    );
  }
  if (isUser || !layout) {
    return (
      <View className={cn("mb-4 mt-2", dimmed && "opacity-50")} testID={`bubble-${message.role}`}>
        {attachments.length > 0 ? (
          <View className={hasText ? "mb-1.5 px-4" : "px-4"}>
            <AttachmentStrip
              attachments={attachments}
              testID={`message-attachments-${message.id}`}
            />
          </View>
        ) : null}
        {hasText ? (
          <HighlightScope value={highlight}>
            <UserText
              message={message}
              onEdit={onEdit}
              editing={editing}
              onQuote={quoteHandler(message, onQuote)}
              onQuotePress={onQuotePress}
            />
          </HighlightScope>
        ) : null}
      </View>
    );
  }

  const status = statusFor(t, message);
  const failed = message.status === "error";
  const hasDetails = message.usage !== undefined;
  // Retry sits in the error card, so a failed reply offers no regenerate here.
  const canRegenerate = Boolean(onRegenerate) && !failed;
  const canBranch = Boolean(onBranch) && !failed;
  const running = streaming ? runningCount(t, message) : null;
  const lastBlock = layout.blocks.at(-1);
  const renderBlock = (block: ReplyBlock) =>
    block.type === "work" ? (
      <WorkRow key={block.key} block={block} />
    ) : block.type === "form" ? (
      <FormResultCard key={block.key} form={block.form} />
    ) : (
      <View key={block.key} className="my-0.5">
        <MarkdownContent
          role="assistant"
          streaming={streaming && block === lastBlock}
          text={block.text}
          testID={`markdown-${message.id}-${block.key}`}
        />
      </View>
    );
  return (
    <Bubble
      role="assistant"
      className={cn("mb-5 mt-1", dimmed && "opacity-50")}
      testID={`bubble-${message.role}`}
    >
      <QuoteScope value={quoteHandler(message, onQuote)}>
        <HighlightScope value={highlight}>
          {layout.fold ? (
            <View className="mb-1 self-stretch">
              <Pressable
                accessibilityHint={foldOpen ? t("reply.hideFold") : t("reply.showFold")}
                accessibilityLabel={layout.fold.label}
                accessibilityRole="button"
                accessibilityState={{ expanded: foldOpen }}
                className="flex-row items-center gap-1 self-start py-1"
                hitSlop={6}
                onPress={() => setFoldOpen((current) => !current)}
                testID="reply-fold"
              >
                <Text className="text-[15px] text-text-muted">{layout.fold.label}</Text>
                <Icon
                  name={foldOpen ? "chevron-down" : "chevron-right"}
                  size={18}
                  tone="textMuted"
                />
              </Pressable>
              {foldOpen ? (
                <View className="mt-1 border-b border-border pb-2">
                  {layout.fold.blocks.map(renderBlock)}
                </View>
              ) : null}
            </View>
          ) : null}
          {layout.blocks.map(renderBlock)}
          {/* The fold already says a stopped reply was stopped. */}
          {status && !layout.fold ? (
            <Text accessibilityLabel={status} className="mt-1 text-sm text-text-muted">
              {status}
            </Text>
          ) : null}
          {failed ? <ReplyError error={error} onRetry={onRegenerate} /> : null}
          {streaming ? (
            // Holds the action row's place so the reply doesn't jump when it ends.
            <View className="mt-1 h-9 justify-center">
              {running ? (
                <Text className="text-[13px] text-text-muted" testID="reply-running-count">
                  {running}
                </Text>
              ) : null}
            </View>
          ) : layout.answer || canRegenerate || canBranch || hasDetails ? (
            <View className="-ml-2 mt-1 flex-row">
              {layout.answer ? (
                <CopyButton
                  label={t("reply.copy")}
                  testID="copy-reply-button"
                  text={layout.answer}
                />
              ) : null}
              {layout.answer ? (
                <Pressable
                  accessibilityLabel={t("message.selectText")}
                  accessibilityRole="button"
                  className="h-9 w-9 items-center justify-center rounded-full active:bg-surface"
                  onPress={() => setSelecting(true)}
                  testID="select-reply-button"
                >
                  <Icon name="cursor-text" size={19} tone="textMuted" />
                </Pressable>
              ) : null}
              {canRegenerate ? (
                <Pressable
                  accessibilityHint={t("reply.regenerateHint")}
                  accessibilityLabel={t("reply.regenerate")}
                  accessibilityRole="button"
                  className="h-9 w-9 items-center justify-center rounded-full active:bg-surface"
                  onPress={onRegenerate}
                  testID="regenerate-button"
                >
                  <Icon name="refresh" size={19} tone="textMuted" />
                </Pressable>
              ) : null}
              {canBranch ? (
                <Pressable
                  accessibilityHint={t("reply.branchHint")}
                  accessibilityLabel={t("reply.branch")}
                  accessibilityRole="button"
                  className="h-9 w-9 items-center justify-center rounded-full active:bg-surface"
                  onPress={() => onBranch?.(message)}
                  testID="branch-button"
                >
                  <Icon name="source-branch" size={19} tone="textMuted" />
                </Pressable>
              ) : null}
              {hasDetails ? (
                <Pressable
                  accessibilityHint={detailsOpen ? t("reply.hideDetails") : t("reply.showDetails")}
                  accessibilityLabel={t("reply.details")}
                  accessibilityRole="button"
                  accessibilityState={{ expanded: detailsOpen }}
                  className={cn(
                    "h-9 w-9 items-center justify-center rounded-full active:bg-surface",
                    detailsOpen && "bg-surface",
                  )}
                  onPress={() => setDetailsOpen((current) => !current)}
                  testID="reply-details-button"
                >
                  <Icon
                    name="information-outline"
                    size={19}
                    tone={detailsOpen ? "text" : "textMuted"}
                  />
                </Pressable>
              ) : null}
            </View>
          ) : null}
          {detailsOpen && hasDetails && !streaming ? <ReplyDetails message={message} /> : null}
          {selecting ? (
            <SelectText
              text={layout.answer}
              onClose={() => setSelecting(false)}
              onQuote={quoteHandler(message, onQuote)}
            />
          ) : null}
        </HighlightScope>
      </QuoteScope>
    </Bubble>
  );
});
