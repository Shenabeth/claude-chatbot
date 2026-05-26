/*
This file renders clickable next-step action buttons inside a chat message.
*/

import type { UIBlock } from "@/lib/ui/schema";
import type { NextStepsCallbacks } from "@/lib/ui/nextSteps";
import styles from "./RichUI.module.css";

type NextStepsBlockType = Extract<UIBlock, { type: "nextSteps" }>;

interface NextStepsBlockProps {
  block: NextStepsBlockType;
  accentColor: string;
  nextSteps: NextStepsCallbacks;
}

/**
 * Renders generative UI buttons that submit a follow-up prompt when clicked.
 * @param block - The nextSteps UI block with labels and prompts
 * @param accentColor - Personality accent for button styling
 * @param nextSteps - Callbacks to submit the prompt and reflect loading state
 * @returns A panel of clickable next-step buttons
 */
export default function NextStepsBlock({
  block,
  accentColor,
  nextSteps,
}: NextStepsBlockProps) {
  const { onSubmitPrompt, isLoading } = nextSteps;

  return (
    <div
      className={styles.nextSteps}
      style={{ borderColor: accentColor + "35" }}
    >
      <div className={styles.nextStepsTitle}>
        {block.title ?? "Next Steps"}
      </div>
      <div className={styles.nextStepsList}>
        {block.items.map((item, index) => (
          <button
            key={`${item.label}-${index}`}
            type="button"
            className={styles.nextStepsBtn}
            disabled={isLoading}
            style={{
              borderColor: accentColor + "45",
              color: accentColor,
            }}
            onClick={() => onSubmitPrompt(item.prompt)}
          >
            <span className={styles.nextStepsArrow}>→</span>
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
