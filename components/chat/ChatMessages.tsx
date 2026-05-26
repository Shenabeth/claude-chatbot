/*
This file renders the scrollable message list with empty state, loading, and errors.
*/

import type { Message } from "ai/react";
import { PERSONALITIES } from "@/lib/config";
import type { Personality, PersonalityId } from "@/lib/types";
import type { SettingsCallbacks } from "@/lib/ui/settings";
import type { NextStepsCallbacks } from "@/lib/ui/nextSteps";
import EmptyState from "@/components/chat/EmptyState";
import MessageBubble from "@/components/chat/MessageBubble";
import TypingIndicator from "@/components/chat/TypingIndicator";
import MarketingSuggestion from "@/components/chat/MarketingSuggestion";
import ScrollToBottomButton from "@/components/chat/ScrollToBottomButton";
import { useChatScroll } from "@/components/chat/hooks/useChatScroll";
import styles from "./ChatInterface.module.css";

interface ChatMessagesProps {
  messages: Message[];
  personality: Personality;
  personalityId: PersonalityId;
  messagePersonalities: Record<string, PersonalityId>;
  isLoading: boolean;
  error: Error | undefined;
  showMarketingButton: boolean;
  onSaveMessage: (message: Message) => void;
  onSwitchToMarketing: () => void;
  onSuggestionClick: (text: string) => void;
  settings: SettingsCallbacks;
  nextSteps: NextStepsCallbacks;
}

/**
 * Renders the scrollable chat message list with empty state, loading, and errors.
 * @param messages - The list of chat messages to display
 * @param personality - The active personality for styling assistant messages
 * @param personalityId - The active personality id for empty-state suggestions
 * @param messagePersonalities - Maps message ids to the personality that produced them
 * @param isLoading - Whether a response is currently streaming
 * @param error - An error from the chat API, if any
 * @param showMarketingButton - Whether to show the MarketingBot switch suggestion
 * @param onSaveMessage - Called when the user saves a message to files
 * @param onSwitchToMarketing - Called when the user accepts the marketing switch
 * @param onSuggestionClick - Called when the user clicks an empty-state suggestion
 * @param settings - Callbacks for in-chat settings UI blocks
 * @returns The message list area with status indicators
 */
export default function ChatMessages({
  messages,
  personality,
  personalityId,
  messagePersonalities,
  isLoading,
  error,
  showMarketingButton,
  onSaveMessage,
  onSwitchToMarketing,
  onSuggestionClick,
  settings,
  nextSteps,
}: ChatMessagesProps) {
  const { containerRef, endRef, showScrollButton, scrollToBottom } =
    useChatScroll(messages, isLoading);

  return (
    <div className={styles.messagesWrapper}>
      <div className={styles.messages} ref={containerRef}>
      {messages.length === 0 && (
        <EmptyState
          personality={personality}
          personalityId={personalityId}
          onSuggestionClick={onSuggestionClick}
        />
      )}

      {messages.map((msg, index) => {
        const msgPersonalityId =
          msg.role === "assistant"
            ? messagePersonalities[msg.id] ?? personalityId
            : personalityId;
        const msgPersonality = PERSONALITIES[msgPersonalityId];
        const isLastMessage = index === messages.length - 1;
        const isStreamingAssistant =
          isLoading && isLastMessage && msg.role === "assistant";

        return (
          <MessageBubble
            key={msg.id}
            message={msg}
            personality={msgPersonality}
            onSaveMessage={onSaveMessage}
            settings={settings}
            nextSteps={nextSteps}
            isStreaming={isStreamingAssistant}
          />
        );
      })}

      {isLoading &&
        (messages.length === 0 ||
          messages[messages.length - 1]?.role !== "assistant") && (
          <TypingIndicator personality={personality} />
        )}

      {error && (
        <div className={styles.errorMsg}>
          ⚠ An error occurred. Please try again.
        </div>
      )}

      {showMarketingButton && !isLoading && (
        <MarketingSuggestion onSwitch={onSwitchToMarketing} />
      )}

      <div ref={endRef} />
      </div>

      {showScrollButton && (
        <ScrollToBottomButton
          onClick={() => scrollToBottom()}
          accentColor={personality.color}
        />
      )}
    </div>
  );
}
