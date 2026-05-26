/*
This file provides a hook for the MarketingBot personality switch flow.
*/

import { useState, type Dispatch, type SetStateAction } from "react";
import type { Message } from "ai/react";
import type { PersonalityId } from "@/lib/types";

interface UseMarketingSwitchOptions {
  onPersonalityChange: (id: PersonalityId) => void;
  setMessages: Dispatch<SetStateAction<Message[]>>;
  setInput: (value: string) => void;
  tagMessagePersonality: (messageId: string, id: PersonalityId) => void;
}

/**
 * Manages the MarketingBot switch prompt and confirmation flow.
 * @param options - Callbacks to update chat state when switching personalities
 * @param options.onPersonalityChange - Called with "marketingbot" when the user confirms
 * @param options.setMessages - Updates the message list with the intro message
 * @param options.setInput - Restores the pending message into the input field
 * @param options.tagMessagePersonality - Tags a message with its personality id
 * @returns State and handlers for the marketing switch modal
 */
export function useMarketingSwitch({
  onPersonalityChange,
  setMessages,
  setInput,
  tagMessagePersonality,
}: UseMarketingSwitchOptions) {
  const [showSwitchPrompt, setShowSwitchPrompt] = useState(false);
  const [pendingMessage, setPendingMessage] = useState("");

  /**
   * Opens the prompt to switch to MarketingBot.
   * @param currentInput - The current message in the input field to preserve
   */
  const handleSwitchToMarketing = (currentInput: string) => {
    setPendingMessage(currentInput);
    setShowSwitchPrompt(true);
  };

  /**
   * Switches to MarketingBot and shows an introductory assistant message.
   */
  const confirmSwitch = () => {
    onPersonalityChange("marketingbot");
    setShowSwitchPrompt(false);

    setTimeout(() => {
      const introMessage: Message = {
        id: Date.now().toString(),
        role: "assistant",
        content:
          "Hey there! I'm **MarketingBot** 📊, your AI marketing strategist. I specialize in campaigns, ad creation, market research, and content strategy.\n\nI noticed you had a marketing question. Would you like me to help with that?",
      };
      tagMessagePersonality(introMessage.id, "marketingbot");
      setMessages((prev) => [...prev, introMessage]);

      if (pendingMessage) {
        setInput(pendingMessage);
      }
    }, 100);
  };

  /**
   * Closes the MarketingBot switch prompt without changing personality.
   */
  const cancelSwitch = () => {
    setShowSwitchPrompt(false);
  };

  return {
    showSwitchPrompt,
    handleSwitchToMarketing,
    confirmSwitch,
    cancelSwitch,
  };
}
