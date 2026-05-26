/*
This file defines the root HTML layout and global metadata for the Next.js app.
*/

import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "ChatBot",
  description: "A chatbot with multiple personalities",
};

/**
 * Wraps every page in the root HTML layout.
 * @param children - The page content rendered inside the body
 * @returns The root HTML document structure
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
