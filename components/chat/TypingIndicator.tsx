/*
This file renders the typing indicator shown while the AI is responding.
*/

import type { Personality } from "@/lib/types";
import styles from "./ChatInterface.module.css";

interface TypingIndicatorProps {
  personality: Personality;
}

/**
 * Renders the animated typing indicator while waiting for an AI response.
 * @param personality - The active personality for avatar and dot colors
 * @returns A typing indicator message row
 */
export default function TypingIndicator({ personality }: TypingIndicatorProps) {
  return (
    <div className={`${styles.message} ${styles.messageAssistant}`}>
      <div
        className={styles.avatar}
        style={{
          background: personality.color + "20",
          color: personality.color,
          borderColor: personality.color + "40",
        }}
      >
        {personality.emoji}
      </div>
      <div className={styles.bubble}>
        <div className={styles.typing}>
          <span style={{ background: personality.color }} />
          <span style={{ background: personality.color }} />
          <span style={{ background: personality.color }} />
        </div>
      </div>
    </div>
  );
}
