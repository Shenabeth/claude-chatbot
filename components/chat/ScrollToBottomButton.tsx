/*
This file renders a floating button to jump back to the latest messages.
*/

import styles from "./ChatInterface.module.css";

interface ScrollToBottomButtonProps {
  onClick: () => void;
  accentColor?: string;
}

/**
 * Renders a floating down-arrow control to scroll the chat to the latest message.
 * @param onClick - Called when the user wants to jump to the bottom
 * @param accentColor - Optional accent color from the active personality
 * @returns A positioned scroll-to-bottom button
 */
export default function ScrollToBottomButton({
  onClick,
  accentColor = "#6366f1",
}: ScrollToBottomButtonProps) {
  return (
    <button
      type="button"
      className={styles.scrollToBottomBtn}
      onClick={onClick}
      aria-label="Scroll to bottom"
      style={{
        borderColor: accentColor + "50",
        color: accentColor,
        boxShadow: `0 4px 20px ${accentColor}25`,
      }}
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M12 5v14" />
        <path d="M19 12l-7 7-7-7" />
      </svg>
    </button>
  );
}
