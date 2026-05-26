/*
This file renders the banner suggesting a switch to MarketingBot.
*/

import styles from "./ChatInterface.module.css";

interface MarketingSuggestionProps {
  onSwitch: () => void;
}

/**
 * Renders the banner suggesting a switch to MarketingBot.
 * @param onSwitch - Called when the user chooses to switch to MarketingBot
 * @returns A suggestion banner with a switch button
 */
export default function MarketingSuggestion({ onSwitch }: MarketingSuggestionProps) {
  return (
    <div className={styles.marketingSuggestion}>
      <p>💡 This looks like a marketing question!</p>
      <button onClick={onSwitch} className={styles.switchBtn}>
        Switch to MarketingBot 📊
      </button>
    </div>
  );
}
