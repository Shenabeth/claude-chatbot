/*
This file renders the modal that prompts the user to switch to MarketingBot.
*/

import styles from "./ChatInterface.module.css";

interface MarketingSwitchModalProps {
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Renders the modal that prompts the user to switch to MarketingBot.
 * @param onConfirm - Called when the user confirms the personality switch
 * @param onCancel - Called when the user dismisses the modal
 * @returns A confirmation modal overlay
 */
export default function MarketingSwitchModal({
  onConfirm,
  onCancel,
}: MarketingSwitchModalProps) {
  return (
    <div className={styles.modal}>
      <div className={styles.modalContent}>
        <h3>Switch to MarketingBot?</h3>
        <p>
          MarketingBot specializes in marketing strategy, campaigns, and content
          creation. Your conversation will continue.
        </p>
        <div className={styles.modalActions}>
          <button className={styles.modalCancel} onClick={onCancel}>
            Cancel
          </button>
          <button className={styles.modalConfirm} onClick={onConfirm}>
            Switch to MarketingBot
          </button>
        </div>
      </div>
    </div>
  );
}
