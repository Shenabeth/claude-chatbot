/*
This file provides utility functions for downloading saved chat content as files.
*/

import type { SavedItem } from "@/lib/types";

/**
 * Downloads a saved item as a markdown file in the browser.
 * @param item - The saved file record containing title and content
 */
export function downloadSavedItem(item: SavedItem): void {
  const dataStr = `# ${item.title}\n\n${item.content}`;
  const dataBlob = new Blob([dataStr], { type: "text/markdown" });
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement("a");
  link.href = url;
  const filename = item.title.replace(/[^a-z0-9]/gi, "_").toLowerCase();
  link.download = `${filename}.md`;
  link.click();
  URL.revokeObjectURL(url);
}
