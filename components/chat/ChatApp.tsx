/*
This file is the main chat container that wires together state, hooks, and UI components.
*/

"use client";

import { useChat } from "ai/react";
import {
  useState,
  useRef,
  useCallback,
  type FormEvent,
} from "react";
import { PERSONALITIES, MODELS } from "@/lib/config";
import type { PersonalityId } from "@/lib/types";
import { shouldSuggestMarketing } from "@/components/chat/utils/marketingUtils";
import { useSavedItems } from "@/components/chat/hooks/useSavedItems";
import { useMarketingSwitch } from "@/components/chat/hooks/useMarketingSwitch";
import MarketingSwitchModal from "@/components/chat/MarketingSwitchModal";
import ChatSidebar from "@/components/chat/ChatSidebar";
import ChatHeader from "@/components/chat/ChatHeader";
import ChatMessages from "@/components/chat/ChatMessages";
import ChatInput from "@/components/chat/ChatInput";
import SavedFilesPanel from "@/components/chat/SavedFilesPanel";
import styles from "./ChatInterface.module.css";

/**
 * Renders the full chat UI and manages chat state, hooks, and layout.
 * @returns The complete chat application shell
 */
export default function ChatApp() {
  const [personality, setPersonality] = useState<PersonalityId>("default");
  const [model, setModel] = useState(MODELS[0].id);
  const [sessionStartIndex, setSessionStartIndex] = useState(0);
  const [messagePersonalities, setMessagePersonalities] = useState<
    Record<string, PersonalityId>
  >({});
  const messagesRef = useRef<ReturnType<typeof useChat>["messages"]>([]);
  const personalityRef = useRef(personality);
  const modelRef = useRef(model);
  const sessionStartIndexRef = useRef(sessionStartIndex);

  personalityRef.current = personality;
  modelRef.current = model;
  sessionStartIndexRef.current = sessionStartIndex;

  /**
   * Records which personality produced a given assistant message.
   * @param messageId - The id of the message to tag
   * @param id - The personality id that generated the message
   */
  const tagMessagePersonality = useCallback(
    (messageId: string, id: PersonalityId) => {
      setMessagePersonalities((prev) => ({ ...prev, [messageId]: id }));
    },
    []
  );

  const {
    messages,
    input,
    handleInputChange,
    handleSubmit,
    isLoading,
    error,
    setMessages,
    setInput,
    stop,
    append,
  } = useChat({
    api: "/api/chat",
    body: { personality, model },
    experimental_prepareRequestBody: ({ messages: chatMessages }) => ({
      messages: chatMessages.slice(sessionStartIndexRef.current),
      personality: personalityRef.current,
      model: modelRef.current,
    }),
    onFinish: (message) => {
      tagMessagePersonality(message.id, personalityRef.current);
    },
  });

  messagesRef.current = messages;

  const currentPersonality = PERSONALITIES[personality];

  /**
   * Switches personality and resets the API context to current messages only.
   * @param id - The personality id to switch to
   */
  const handlePersonalityChange = useCallback(
    (id: PersonalityId) => {
      if (id === personalityRef.current) return;
      stop();
      setSessionStartIndex(messagesRef.current.length);
      setPersonality(id);
    },
    [stop]
  );

  const {
    savedItems,
    showSaved,
    setShowSaved,
    saveMessage,
    deleteItem,
    downloadSavedItem,
  } = useSavedItems(currentPersonality.name);

  const {
    showSwitchPrompt,
    handleSwitchToMarketing,
    confirmSwitch,
    cancelSwitch,
  } = useMarketingSwitch({
    onPersonalityChange: handlePersonalityChange,
    setMessages,
    setInput,
    tagMessagePersonality,
  });

  /**
   * Submits the chat form when the user sends a message.
   * @param e - The form submit event from the chat input
   */
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    handleSubmit(e, {
      body: { personality: personalityRef.current, model: modelRef.current },
    });
  };

  /**
   * Clears the current conversation after user confirmation.
   */
  const handleRefresh = () => {
    if (
      confirm("Start a new chat? Your current conversation will be cleared.")
    ) {
      stop();
      setMessages([]);
      setInput("");
      setSessionStartIndex(0);
      setMessagePersonalities({});
    }
  };

  const lastUserMessage =
    messages.filter((m) => m.role === "user").pop()?.content || "";
  const showMarketingButton =
    shouldSuggestMarketing(lastUserMessage, personality) &&
    personality !== "marketingbot";

  const handleNextStepSubmit = useCallback(
    (prompt: string) => {
      const trimmed = prompt.trim();
      if (!trimmed || isLoading) return;
      append({
        role: "user",
        content: trimmed,
      });
    },
    [append, isLoading]
  );

  return (
    <div className={styles.shell}>
      {showSwitchPrompt && (
        <MarketingSwitchModal
          onConfirm={confirmSwitch}
          onCancel={cancelSwitch}
        />
      )}

      <ChatSidebar
        personality={personality}
        model={model}
        showSaved={showSaved}
        savedCount={savedItems.length}
        onPersonalityChange={handlePersonalityChange}
        onModelChange={setModel}
        onToggleSaved={() => setShowSaved(!showSaved)}
      />

      <main className={styles.main}>
        <ChatHeader
          personality={currentPersonality}
          modelName={MODELS.find((m) => m.id === model)?.name}
          onRefresh={handleRefresh}
        />

        <ChatMessages
          messages={messages}
          personality={currentPersonality}
          personalityId={personality}
          messagePersonalities={messagePersonalities}
          isLoading={isLoading}
          error={error}
          showMarketingButton={showMarketingButton}
          onSaveMessage={saveMessage}
          onSwitchToMarketing={() => handleSwitchToMarketing(input)}
          onSuggestionClick={setInput}
          settings={{
            personalityId: personality,
            modelId: model,
            onPersonalityChange: handlePersonalityChange,
            onModelChange: setModel,
            onClearChat: handleRefresh,
          }}
          nextSteps={{
            onSubmitPrompt: handleNextStepSubmit,
            isLoading,
          }}
        />

        <ChatInput
          input={input}
          isLoading={isLoading}
          personality={currentPersonality}
          onInputChange={handleInputChange}
          onSubmit={onSubmit}
          onStop={stop}
        />
      </main>

      {showSaved && (
        <SavedFilesPanel
          items={savedItems}
          onClose={() => setShowSaved(false)}
          onDownload={downloadSavedItem}
          onDelete={deleteItem}
        />
      )}
    </div>
  );
}

