/*
This file renders a collapsible panel showing agent thinking steps and tool progress.
*/

"use client";

import { useState, useEffect } from "react";
import type { AgentThinkingStep } from "@/components/chat/utils/agentUtils";
import styles from "./ChatInterface.module.css";

interface ThinkingPanelProps {
  steps: AgentThinkingStep[];
  isStreaming?: boolean;
  accentColor?: string;
}

/**
 * Renders a collapsible "thinking" timeline for agent tool steps.
 * @param steps - Ordered steps from tool invocations on the message
 * @param isStreaming - Whether the agent is still working on this message
 * @param accentColor - Personality accent for highlights
 * @returns A collapsible thinking panel, or null if there are no steps
 */
export default function ThinkingPanel({
  steps,
  isStreaming = false,
  accentColor = "#6366f1",
}: ThinkingPanelProps) {
  const [expanded, setExpanded] = useState(isStreaming);

  useEffect(() => {
    if (isStreaming) setExpanded(true);
  }, [isStreaming]);

  const completeCount = steps.filter((s) => s.status === "complete").length;
  const runningStep = steps.find((s) => s.status === "running");
  const summary = isStreaming
    ? steps.length === 0
      ? "Starting…"
      : runningStep
        ? runningStep.label
        : completeCount < steps.length
          ? "Working on deliverables…"
          : "Finishing up…"
    : steps.length === 0
      ? "Completed"
      : `Thought through ${steps.length} step${steps.length === 1 ? "" : "s"}`;

  if (!steps.length && !isStreaming) return null;

  return (
    <div
      className={styles.thinkingPanel}
      style={{ borderColor: accentColor + "35" }}
    >
      <button
        type="button"
        className={styles.thinkingToggle}
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
      >
        <span className={styles.thinkingIcon} style={{ color: accentColor }}>
          {isStreaming ? "◐" : "✦"}
        </span>
        <span className={styles.thinkingSummary}>
          {isStreaming ? "Thinking" : "Show thinking"}
          <span className={styles.thinkingSummarySub}>{summary}</span>
        </span>
        <span className={styles.thinkingChevron}>{expanded ? "▾" : "▸"}</span>
      </button>

      {expanded && (
        <ol className={styles.thinkingSteps}>
          {steps.map((step) => (
            <li
              key={step.id}
              className={`${styles.thinkingStep} ${styles[`thinkingStep_${step.status}`]}`}
            >
              <span
                className={styles.thinkingStepDot}
                style={{
                  background:
                    step.status === "complete"
                      ? accentColor
                      : step.status === "running"
                        ? accentColor + "90"
                        : undefined,
                }}
              />
              <div className={styles.thinkingStepBody}>
                <div className={styles.thinkingStepLabel}>{step.label}</div>
                {step.detail && (
                  <div className={styles.thinkingStepDetail}>{step.detail}</div>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
