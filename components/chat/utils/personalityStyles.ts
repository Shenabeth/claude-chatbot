/*
This file provides utility functions for building personality-themed inline styles.
*/

import type { CSSProperties } from "react";

/**
 * Builds inline styles for the active personality button in the sidebar.
 * @param color - The primary personality color used for border and background
 * @param accentColor - The accent color stored as a CSS custom property
 * @returns A CSSProperties object for the active personality button
 */
export function activePersonalityStyle(
  color: string,
  accentColor: string
): CSSProperties {
  return {
    "--p-color": color,
    "--p-accent": accentColor,
    borderColor: color + "60",
    background: color + "18",
  } as CSSProperties;
}
