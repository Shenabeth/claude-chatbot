/*
This file renders an animated ellipsis shown while the agent is still working.
*/

import styles from "./ChatInterface.module.css";

interface ThinkingDotsProps {
  accentColor?: string;
}

/**
 * Renders a bouncing "..." indicator below the thinking panel while streaming.
 * @param accentColor - Personality accent color for the dots
 * @returns An animated thinking ellipsis
 */
export default function ThinkingDots({
  accentColor = "#6366f1",
}: ThinkingDotsProps) {
  return (
    <div className={styles.thinkingDots} aria-label="Still thinking">
      <span style={{ background: accentColor }} />
      <span style={{ background: accentColor }} />
      <span style={{ background: accentColor }} />
    </div>
  );
}
