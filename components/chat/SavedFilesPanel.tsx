/*
This file renders the saved files panel with download and delete actions.
*/

import type { SavedItem } from "@/lib/types";
import styles from "./ChatInterface.module.css";

interface SavedFilesPanelProps {
  items: SavedItem[];
  onClose: () => void;
  onDownload: (item: SavedItem) => void;
  onDelete: (id: string) => void;
}

/**
 * Renders the saved files side panel with download and delete actions.
 * @param items - The list of saved chat content items
 * @param onClose - Called when the user closes the panel
 * @param onDownload - Called when the user downloads a saved item
 * @param onDelete - Called when the user deletes a saved item by id
 * @returns The saved files panel aside element
 */
export default function SavedFilesPanel({
  items,
  onClose,
  onDownload,
  onDelete,
}: SavedFilesPanelProps) {
  return (
    <aside className={styles.workspace}>
      <div className={styles.workspaceTitleBar}>
        <h3>💾 Saved Files</h3>
        <button onClick={onClose} className={styles.closeWorkspace}>
          ✕
        </button>
      </div>

      {items.length === 0 ? (
        <div className={styles.emptyWorkspace}>
          <p>No saved files</p>
          <span>
            Use the save button on tables and lists to save them here
          </span>
        </div>
      ) : (
        <div className={styles.artifactList}>
          {items.map((item) => (
            <div key={item.id} className={styles.artifactCard}>
              <div className={styles.artifactIcon}>
                {item.type === "table" && "📊"}
                {item.type === "checklist" && "✓"}
                {item.type === "list" && "📝"}
                {item.type === "document" && "📄"}
              </div>
              <div className={styles.artifactInfo}>
                <p className={styles.artifactName}>{item.title}</p>
                <p className={styles.artifactType}>{item.personality}</p>
                <p className={styles.artifactDate}>
                  {new Date(item.timestamp).toLocaleDateString()}
                </p>
              </div>
              <div className={styles.artifactActions}>
                <button
                  onClick={() => onDownload(item)}
                  className={styles.artifactBtn}
                  title="Download markdown"
                >
                  ⬇
                </button>
                <button
                  onClick={() => onDelete(item.id)}
                  className={styles.artifactBtn}
                  title="Delete"
                >
                  🗑
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </aside>
  );
}
