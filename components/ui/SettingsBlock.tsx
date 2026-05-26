/*
This file renders an interactive settings panel inside a chat message.
*/

import { PERSONALITIES, MODELS } from "@/lib/config";
import type { PersonalityId } from "@/lib/types";
import type { SettingsCallbacks } from "@/lib/ui/settings";
import styles from "./RichUI.module.css";

interface SettingsBlockProps {
  intro?: string;
  accentColor: string;
  settings: SettingsCallbacks;
}

/**
 * Renders in-chat controls for personality, model, and chat actions.
 * @param intro - Optional message shown above the settings controls
 * @param accentColor - The accent color for borders and active states
 * @param settings - Callbacks and current values for personality, model, and clear chat
 * @returns An interactive settings panel rendered inside a chat message
 */
export default function SettingsBlock({
  intro,
  accentColor,
  settings,
}: SettingsBlockProps) {
  const {
    personalityId,
    modelId,
    onPersonalityChange,
    onModelChange,
    onClearChat,
  } = settings;

  return (
    <div className={styles.settings} style={{ borderColor: accentColor + "40" }}>
      {intro && <p className={styles.settingsIntro}>{intro}</p>}

      <div className={styles.settingsSection}>
        <div className={styles.settingsLabel}>Personality</div>
        <div className={styles.settingsGrid}>
          {(Object.keys(PERSONALITIES) as PersonalityId[]).map((id) => {
            const p = PERSONALITIES[id];
            const active = id === personalityId;
            return (
              <button
                key={id}
                type="button"
                className={`${styles.settingsOption} ${active ? styles.settingsOptionActive : ""}`}
                style={
                  active
                    ? {
                        borderColor: p.color,
                        background: p.color + "18",
                      }
                    : undefined
                }
                onClick={() => onPersonalityChange(id)}
              >
                <span className={styles.settingsOptionEmoji}>{p.emoji}</span>
                <span className={styles.settingsOptionName}>{p.name}</span>
                <span className={styles.settingsOptionDesc}>{p.description}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className={styles.settingsSection}>
        <div className={styles.settingsLabel}>Model</div>
        <div className={styles.settingsModelList}>
          {MODELS.map((m) => {
            const active = m.id === modelId;
            return (
              <button
                key={m.id}
                type="button"
                className={`${styles.settingsModelBtn} ${active ? styles.settingsOptionActive : ""}`}
                style={
                  active
                    ? {
                        borderColor: m.badgeColor,
                        background: m.badgeColor + "18",
                      }
                    : undefined
                }
                onClick={() => onModelChange(m.id)}
              >
                <span className={styles.settingsModelName}>{m.name}</span>
                <span
                  className={styles.settingsModelBadge}
                  style={{ color: m.badgeColor }}
                >
                  {m.badge}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className={styles.settingsActions}>
        <button
          type="button"
          className={styles.settingsActionBtn}
          onClick={onClearChat}
        >
          🔄 Start New Chat
        </button>
      </div>
    </div>
  );
}
