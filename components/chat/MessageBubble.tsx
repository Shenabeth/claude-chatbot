/*
This file renders a single chat message bubble for user or assistant messages.
*/

import type { Message } from "ai/react";
import type { Personality } from "@/lib/types";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { isMessageSaveable } from "@/components/chat/utils/saveUtils";
import {
  getAgentThinkingSteps,
  getMessageUIPayloads,
  messageHasAgentThinking,
  messageHasRichUI,
  partitionNextStepsPayloads,
  stripMarkdownNextSteps,
  stripUIBlocksFromContent,
} from "@/components/chat/utils/uiUtils";
import type { NextStepsCallbacks } from "@/lib/ui/nextSteps";
import ThinkingPanel from "@/components/chat/ThinkingPanel";
import ThinkingDots from "@/components/chat/ThinkingDots";
import RichUIRenderer from "@/components/ui/RichUIRenderer";
import type { SettingsCallbacks } from "@/lib/ui/settings";
import styles from "./ChatInterface.module.css";

interface MessageBubbleProps {
  message: Message;
  personality: Personality;
  onSaveMessage: (message: Message) => void;
  settings?: SettingsCallbacks;
  nextSteps?: NextStepsCallbacks;
  isStreaming?: boolean;
}

/**
 * Renders a single user or assistant message bubble in the chat.
 * @param message - The chat message to display
 * @param personality - The personality used for styling assistant messages
 * @param onSaveMessage - Called when the user saves message content to files
 * @param settings - Optional callbacks for in-chat settings UI blocks
 * @returns A styled message bubble with markdown and rich UI content
 */
export default function MessageBubble({
  message,
  personality,
  onSaveMessage,
  settings,
  nextSteps,
  isStreaming = false,
}: MessageBubbleProps) {
  const isAssistant = message.role === "assistant";
  const thinkingSteps = isAssistant
    ? getAgentThinkingSteps(message, isStreaming)
    : [];
  const hasThinking =
    isAssistant && (messageHasAgentThinking(message) || isStreaming);
  const allUiPayloads = isAssistant
    ? getMessageUIPayloads(message, isStreaming)
    : [];
  const { displayPayloads, nextStepsBlocks } = partitionNextStepsPayloads(
    allUiPayloads
  );
  const hasRichUI =
    isAssistant && (displayPayloads.length > 0 || nextStepsBlocks.length > 0);
  const showDeliverables =
    displayPayloads.length > 0 && (!isStreaming || displayPayloads.length > 0);
  const showNextSteps =
    nextStepsBlocks.length > 0 && !!nextSteps && !isStreaming;
  const displayContent = isAssistant
    ? stripMarkdownNextSteps(stripUIBlocksFromContent(message.content))
    : message.content;
  const showClosingText =
    isAssistant && displayContent && (!isStreaming || !hasThinking);

  return (
    <div
      className={`${styles.message} ${
        isAssistant ? styles.messageAssistant : styles.messageUser
      } ${hasRichUI ? styles.messageRich : ""}`}
    >
      {isAssistant && (
        <div
          className={`${styles.avatar} ${hasRichUI ? styles.avatarRich : ""}`}
          style={{
            background: personality.color + "20",
            color: personality.color,
            borderColor: personality.color + "40",
          }}
        >
          {personality.emoji}
        </div>
      )}
      <div
        className={`${styles.bubble} ${hasRichUI ? styles.bubbleRich : ""}`}
        style={
          isAssistant
            ? { borderColor: personality.color + "25" }
            : undefined
        }
      >
        {isAssistant ? (
          <>
            {showDeliverables &&
              displayPayloads.map((payload, i) => (
                <RichUIRenderer
                  key={i}
                  payload={payload}
                  accentColor={personality.color}
                  settings={settings}
                />
              ))}
            {showClosingText && (
              <div className={styles.markdown}>
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {displayContent}
                </ReactMarkdown>
              </div>
            )}
            {isMessageSaveable(message) && !isStreaming && (
              <button
                className={styles.saveBtn}
                onClick={() => onSaveMessage(message)}
              >
                💾 Save to Files
              </button>
            )}
            {showNextSteps &&
              nextStepsBlocks.map((block, i) => (
                <RichUIRenderer
                  key={`next-${i}`}
                  payload={{ blocks: [block] }}
                  accentColor={personality.color}
                  nextSteps={nextSteps}
                />
              ))}
            {hasThinking && (
              <ThinkingPanel
                steps={thinkingSteps}
                isStreaming={isStreaming}
                accentColor={personality.color}
              />
            )}
            {isStreaming && (
              <ThinkingDots accentColor={personality.color} />
            )}
          </>
        ) : (
          message.content
        )}
      </div>
    </div>
  );
}
