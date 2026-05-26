/*
This file renders the empty chat state with optional MarketingBot suggestions.
*/

import type { Personality, PersonalityId } from "@/lib/types";
import styles from "./ChatInterface.module.css";

interface EmptyStateProps {
  personality: Personality;
  personalityId: PersonalityId;
  onSuggestionClick: (text: string) => void;
}

/**
 * Renders the welcome screen shown when there are no messages yet.
 * @param personality - The currently active personality for branding
 * @param personalityId - The id used to show marketing-specific suggestion prompts
 * @param onSuggestionClick - Called when the user clicks a suggestion prompt
 * @returns The empty chat state with optional suggestion buttons
 */
export default function EmptyState({
  personality,
  personalityId,
  onSuggestionClick,
}: EmptyStateProps) {
  return (
    <div className={styles.empty}>
      <span className={styles.emptyEmoji}>{personality.emoji}</span>
      <p className={styles.emptyTitle}>Say hello to {personality.name}</p>
      <p className={styles.emptySubtitle}>{personality.description}</p>
      {personalityId === "marketingbot" && (
        <div className={styles.suggestions}>
          <p className={styles.suggestionsTitle}>Try asking:</p>
          <button
            className={styles.suggestion}
            onClick={() =>
              onSuggestionClick(
                "Create a content calendar for Instagram for the next 2 weeks"
              )
            }
          >
            Create a content calendar
          </button>
          <button
            className={styles.suggestion}
            onClick={() =>
              onSuggestionClick("Help me plan a product launch campaign")
            }
          >
            Plan a campaign
          </button>
          <button
            className={styles.suggestion}
            onClick={() =>
              onSuggestionClick("Give me a task list for launching a new product")
            }
          >
            Create a task list
          </button>
        </div>
      )}
    </div>
  );
}
