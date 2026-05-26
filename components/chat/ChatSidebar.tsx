/*
This file renders the sidebar with personality, model, and saved files controls.
*/

import { PERSONALITIES, MODELS } from "@/lib/config";
import type { PersonalityId } from "@/lib/types";
import { activePersonalityStyle } from "@/components/chat/utils/personalityStyles";
import styles from "./ChatInterface.module.css";

interface ChatSidebarProps {
  personality: PersonalityId;
  model: string;
  showSaved: boolean;
  savedCount: number;
  onPersonalityChange: (id: PersonalityId) => void;
  onModelChange: (id: string) => void;
  onToggleSaved: () => void;
}

/**
 * Renders the sidebar with personality, model, and saved files controls.
 * @param personality - The currently selected personality id
 * @param model - The currently selected model id
 * @param showSaved - Whether the saved files panel is visible
 * @param savedCount - The number of items in the saved files list
 * @param onPersonalityChange - Called when the user picks a personality
 * @param onModelChange - Called when the user picks an AI model
 * @param onToggleSaved - Called when the user toggles the saved files panel
 * @returns The chat sidebar aside element
 */
export default function ChatSidebar({
  personality,
  model,
  showSaved,
  savedCount,
  onPersonalityChange,
  onModelChange,
  onToggleSaved,
}: ChatSidebarProps) {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <span className={styles.logoIcon}>◈</span>
        <span className={styles.logoText}>ChatBot</span>
      </div>

      <div className={styles.section}>
        <p className={styles.sectionLabel}>Personality</p>
        <div className={styles.personalityList}>
          {Object.values(PERSONALITIES).map((p) => (
            <button
              key={p.id}
              className={`${styles.personalityBtn} ${
                personality === p.id ? styles.personalityBtnActive : ""
              }`}
              style={
                personality === p.id
                  ? activePersonalityStyle(p.color, p.accentColor)
                  : undefined
              }
              onClick={() => onPersonalityChange(p.id)}
            >
              <span className={styles.personalityEmoji}>{p.emoji}</span>
              <div className={styles.personalityInfo}>
                <span className={styles.personalityName}>{p.name}</span>
                <span className={styles.personalityDesc}>{p.description}</span>
              </div>
              {personality === p.id && (
                <span
                  className={styles.activeDot}
                  style={{ background: p.color }}
                />
              )}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.section}>
        <p className={styles.sectionLabel}>Model</p>
        <div className={styles.modelList}>
          {MODELS.map((m) => (
            <button
              key={m.id}
              className={`${styles.modelBtn} ${model === m.id ? styles.modelBtnActive : ""}`}
              onClick={() => onModelChange(m.id)}
            >
              <div className={styles.modelLeft}>
                <span className={styles.modelName}>{m.name}</span>
                <span className={styles.modelDesc}>{m.description}</span>
              </div>
              <span
                className={styles.modelBadge}
                style={{ color: m.badgeColor, borderColor: m.badgeColor + "50" }}
              >
                {m.badge}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className={styles.section}>
        <div className={styles.workspaceHeader}>
          <p className={styles.sectionLabel}>Saved Files</p>
          <button className={styles.toggleWorkspace} onClick={onToggleSaved}>
            {showSaved ? "Hide" : "Show"}
          </button>
        </div>
        <p className={styles.artifactCount}>
          {savedCount} item{savedCount !== 1 ? "s" : ""}
        </p>
      </div>

      <div className={styles.sidebarFooter}>
        <span>Powered by Anthropic</span>
      </div>
    </aside>
  );
}
