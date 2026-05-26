/*
This file provides a hook for managing saved chat messages and the saved files panel.
*/

import { useState } from "react";
import type { Message } from "ai/react";
import type { SavedItem } from "@/lib/types";
import {
  buildMessageSaveContent,
  detectMessageContentType,
  extractTitleFromMessage,
} from "@/components/chat/utils/saveUtils";
import { downloadSavedItem as downloadItem } from "@/components/chat/utils/savedItemUtils";

/**
 * Manages saved items state and save/delete/download actions.
 * @param personalityName - The name of the active personality, stored on new saves
 * @returns Saved items state and handler functions for the saved files panel
 */
export function useSavedItems(personalityName: string) {
  const [savedItems, setSavedItems] = useState<SavedItem[]>([]);
  const [showSaved, setShowSaved] = useState(false);

  /**
   * Saves an assistant message to the saved files list.
   * @param message - The message to save, including any generative UI content
   */
  const saveMessage = (message: Message) => {
    const content = buildMessageSaveContent(message);
    const savedItem: SavedItem = {
      id: Date.now().toString(),
      messageId: message.id,
      content,
      title: extractTitleFromMessage(message),
      personality: personalityName,
      timestamp: new Date().toISOString(),
      type: detectMessageContentType(message),
    };
    setSavedItems((prev) => [...prev, savedItem]);
    setShowSaved(true);
  };

  /**
   * Removes a saved item from the saved files list.
   * @param id - The id of the saved item to delete
   */
  const deleteItem = (id: string) => {
    setSavedItems((prev) => prev.filter((item) => item.id !== id));
  };

  /**
   * Downloads a saved item as a markdown file.
   * @param item - The saved file record to download
   */
  const downloadSavedItem = (item: SavedItem) => {
    downloadItem(item);
  };

  return {
    savedItems,
    showSaved,
    setShowSaved,
    saveMessage,
    deleteItem,
    downloadSavedItem,
  };
}
