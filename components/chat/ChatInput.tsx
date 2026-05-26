/*
This file renders the chat input form, send button, and stop control.
*/

import type { ChangeEventHandler, FormEventHandler } from "react";
import type { Personality } from "@/lib/types";
import styles from "./ChatInterface.module.css";

interface ChatInputProps {
  input: string;
  isLoading: boolean;
  personality: Personality;
  onInputChange: ChangeEventHandler<HTMLInputElement>;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onStop: () => void;
}

/**
 * Renders the message input field with send and stop controls.
 * @param input - The current input field value
 * @param isLoading - Whether the AI is currently generating a response
 * @param personality - The active personality for placeholder and button styling
 * @param onInputChange - Called when the user types in the input field
 * @param onSubmit - Called when the user submits the chat form
 * @param onStop - Called when the user stops an in-progress generation
 * @returns The chat input form element
 */
export default function ChatInput({
  input,
  isLoading,
  personality,
  onInputChange,
  onSubmit,
  onStop,
}: ChatInputProps) {
  return (
    <form className={styles.inputArea} onSubmit={onSubmit}>
      <input
        className={styles.input}
        value={input}
        onChange={onInputChange}
        placeholder={`Message ${personality.name}...`}
        disabled={isLoading}
        autoFocus
      />
      {isLoading ? (
        <button
          className={styles.stopBtn}
          type="button"
          onClick={onStop}
          aria-label="Stop generating"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <rect x="4" y="4" width="16" height="16" rx="2" />
          </svg>
          Stop
        </button>
      ) : (
        <button
          className={styles.sendBtn}
          type="submit"
          disabled={!input.trim()}
          style={
            input.trim()
              ? {
                  background: personality.color,
                  boxShadow: `0 0 20px ${personality.color}50`,
                }
              : undefined
          }
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path
              d="M22 2L11 13M22 2L15 22L11 13M22 2L2 9L11 13"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      )}
    </form>
  );
}
