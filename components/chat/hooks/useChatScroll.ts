/*
This file tracks chat scroll position and auto-scrolls when the user is at the bottom.
*/

import { useRef, useState, useCallback, useEffect } from "react";
import type { Message } from "ai/react";

const BOTTOM_THRESHOLD_PX = 80;

/**
 * Manages scroll-to-bottom behavior for the message list.
 * Auto-scrolls only when the user is already near the bottom.
 * @param messages - Chat messages (triggers scroll when content grows)
 * @param isLoading - Whether a response is streaming
 * @returns Container ref, end anchor ref, scroll button visibility, and scroll helper
 */
export function useChatScroll(messages: Message[], isLoading: boolean) {
  const containerRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const isAtBottomRef = useRef(true);

  const checkAtBottom = useCallback(() => {
    const el = containerRef.current;
    if (!el) return true;

    const distanceFromBottom =
      el.scrollHeight - el.scrollTop - el.clientHeight;
    const atBottom = distanceFromBottom <= BOTTOM_THRESHOLD_PX;
    isAtBottomRef.current = atBottom;
    setShowScrollButton(!atBottom);
    return atBottom;
  }, []);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = "smooth") => {
    endRef.current?.scrollIntoView({ behavior });
    isAtBottomRef.current = true;
    setShowScrollButton(false);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const onScroll = () => checkAtBottom();
    el.addEventListener("scroll", onScroll, { passive: true });
    checkAtBottom();

    return () => el.removeEventListener("scroll", onScroll);
  }, [checkAtBottom]);

  useEffect(() => {
    if (isAtBottomRef.current) {
      scrollToBottom(isLoading ? "auto" : "smooth");
    } else {
      checkAtBottom();
    }
  }, [messages, isLoading, scrollToBottom, checkAtBottom]);

  return {
    containerRef,
    endRef,
    showScrollButton,
    scrollToBottom,
  };
}
