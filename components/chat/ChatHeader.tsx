/*
This file renders the chat header with active personality info and new chat button.
*/

import type { Personality } from "@/lib/types";
import styles from "./ChatInterface.module.css";

interface ChatHeaderProps {
  personality: Personality;
  modelName?: string;
  onRefresh: () => void;
}

/**
 * Renders the chat area header with personality info and new chat button.
 * @param personality - The currently active personality
 * @param modelName - The display name of the selected AI model
 * @param onRefresh - Called when the user starts a new chat
 * @returns The chat header bar element
 */
export default function ChatHeader({
  personality,
  modelName,
  onRefresh,
}: ChatHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.headerLeft}>
        <span className={styles.headerEmoji}>{personality.emoji}</span>
        <div>
          <p className={styles.headerName}>{personality.label}</p>
          <p className={styles.headerModel}>{modelName}</p>
        </div>
      </div>
      <div className={styles.headerRight}>
        <div
          className={styles.headerIndicator}
          style={{
            background: personality.color + "30",
            color: personality.color,
          }}
        >
          <span
            className={styles.dot}
            style={{ background: personality.color }}
          />
          Active
        </div>
        <button
          className={styles.refreshBtn}
          onClick={onRefresh}
          title="New chat"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path
              d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </header>
  );
}
