/*
This file is the Next.js home page that mounts the main chat application.
*/

import ChatApp from "@/components/chat/ChatApp";

/**
 * Renders the home page with the chat interface.
 * @returns The root chat application component
 */
export default function Home() {
  return <ChatApp />;
}
