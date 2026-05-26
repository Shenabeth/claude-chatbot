/*
This file converts rich UI payloads into markdown for saving to files.
*/

import type { UIBlock, RenderUIPayload } from "@/lib/ui/schema";

/**
 * Escapes pipe characters in table cell values for markdown output.
 * @param value - The raw cell text to escape
 * @returns The cell text with pipe characters escaped
 */
function escapeCell(value: string): string {
  return value.replace(/\|/g, "\\|");
}

/**
 * Converts a single UI block into its markdown representation.
 * @param block - The UI block to convert (weather, table, list, etc.)
 * @returns A markdown string for the block, or an empty string for unknown types
 */
function uiBlockToMarkdown(block: UIBlock): string {
  switch (block.type) {
    case "weather": {
      const lines = [
        `## Weather — ${block.location}`,
        "",
        `**${block.condition}** ${block.icon || ""}`.trim(),
        `**Temperature:** ${Math.round(block.temperature)}°${block.unit}`,
      ];
      if (block.high != null && block.low != null) {
        lines.push(`**High / Low:** ${block.high}° / ${block.low}°`);
      }
      if (block.humidity != null) {
        lines.push(`**Humidity:** ${block.humidity}%`);
      }
      if (block.wind) lines.push(`**Wind:** ${block.wind}`);
      if (block.forecast?.length) {
        lines.push("", "### Forecast", "");
        lines.push("| Day | Condition | High | Low |");
        lines.push("| --- | --- | --- | --- |");
        for (const day of block.forecast) {
          lines.push(
            `| ${day.day} | ${day.condition} ${day.icon || ""} | ${day.high}° | ${day.low}° |`
          );
        }
      }
      return lines.join("\n");
    }

    case "stats": {
      const lines = ["| Stat | Value | Trend |", "| --- | --- | --- |"];
      for (const item of block.items) {
        const trend = item.trendValue
          ? `${item.trend === "up" ? "↑" : item.trend === "down" ? "↓" : "→"} ${item.trendValue}`
          : "—";
        lines.push(
          `| ${item.icon ? item.icon + " " : ""}${item.label} | ${item.value} | ${trend} |`
        );
      }
      return lines.join("\n");
    }

    case "keyValue": {
      const lines = ["| Key | Value |", "| --- | --- |"];
      for (const item of block.items) {
        lines.push(
          `| ${escapeCell(item.key)} | ${escapeCell(item.value)} |`
        );
      }
      return lines.join("\n");
    }

    case "list": {
      const lines: string[] = [];
      if (block.title) lines.push(`### ${block.title}`, "");
      const style = block.style || "bullet";
      block.items.forEach((item, i) => {
        const prefix =
          style === "numbered"
            ? `${i + 1}.`
            : style === "check"
              ? `- [${item.checked ? "x" : " "}]`
              : "-";
        const icon = item.icon ? `${item.icon} ` : "";
        lines.push(`${prefix} ${icon}${item.text}`);
      });
      return lines.join("\n");
    }

    case "table": {
      const lines = [
        `| ${block.headers.map(escapeCell).join(" | ")} |`,
        `| ${block.headers.map(() => "---").join(" | ")} |`,
      ];
      for (const row of block.rows) {
        lines.push(`| ${row.map(escapeCell).join(" | ")} |`);
      }
      return lines.join("\n");
    }

    case "timeline": {
      const lines = ["| Time | Event | Details |", "| --- | --- | --- |"];
      for (const event of block.events) {
        lines.push(
          `| ${escapeCell(event.time)} | ${escapeCell(event.title)} | ${escapeCell(event.description || "—")} |`
        );
      }
      return lines.join("\n");
    }

    case "comparison": {
      const lines: string[] = [];
      for (const item of block.items) {
        lines.push(`### ${item.name}${item.highlight ? " ⭐" : ""}`, "");
        for (const f of item.features) {
          lines.push(`- **${f.label}:** ${f.value}`);
        }
        lines.push("");
      }
      return lines.join("\n").trim();
    }

    case "card": {
      const lines = [`### ${block.icon ? block.icon + " " : ""}${block.title}`];
      if (block.badge) lines.push(`*${block.badge}*`);
      if (block.subtitle) lines.push("", block.subtitle);
      if (block.body) lines.push("", block.body);
      if (block.footer) lines.push("", `_${block.footer}_`);
      return lines.join("\n");
    }

    case "alert": {
      const title = block.title ? `**${block.title}** — ` : "";
      return `> ${title}${block.message}`;
    }

    case "progress": {
      const lines = block.items.map(
        (item) => `- **${item.label}:** ${item.value}%`
      );
      return lines.join("\n");
    }

    case "metric": {
      const lines = [`**${block.value}**`, block.label];
      if (block.change) {
        lines.push(
          `Change: ${block.changeDirection === "up" ? "↑" : block.changeDirection === "down" ? "↓" : "→"} ${block.change}`
        );
      }
      return lines.join("\n");
    }

    case "settings":
      return block.intro ? `*${block.intro}*` : "";

    case "nextSteps": {
      const heading = block.title ?? "Next Steps";
      const lines = [`**${heading}**`, ""];
      for (const item of block.items) {
        lines.push(`- → ${item.label}`);
      }
      return lines.join("\n");
    }

    case "evaluation": {
      const lines = [
        `**Quality Score:** ${block.averageScore}/10 (${block.passed ? "Passed" : "Needs improvement"})`,
        "",
        `- Completeness: ${block.scores.completeness}/10`,
        `- Clarity: ${block.scores.clarity}/10`,
        `- Usefulness: ${block.scores.usefulness}/10`,
      ];
      if (block.summary) lines.unshift(block.summary, "");
      if (block.issues?.length) {
        lines.push("", "**Issues:**", ...block.issues.map((i) => `- ${i}`));
      }
      if (block.recommendations?.length) {
        lines.push(
          "",
          "**Recommendations:**",
          ...block.recommendations.map((r) => `- ${r}`)
        );
      }
      return lines.join("\n");
    }

    default:
      return "";
  }
}

/**
 * Converts a renderUI payload into markdown text.
 * @param payload - The structured UI payload from the renderUI tool
 * @returns A markdown string combining the title, subtitle, and all blocks
 */
export function uiPayloadToMarkdown(payload: RenderUIPayload): string {
  const sections: string[] = [];

  if (payload.title) {
    sections.push(`## ${payload.title}`);
    if (payload.subtitle) sections.push(payload.subtitle);
    sections.push("");
  } else if (payload.subtitle) {
    sections.push(`*${payload.subtitle}*`, "");
  }

  for (const block of payload.blocks) {
    const md = uiBlockToMarkdown(block);
    if (md) sections.push(md);
  }

  return sections.join("\n\n").trim();
}

/**
 * Converts multiple UI payloads into a single markdown document.
 * @param payloads - An array of renderUI payloads to convert
 * @returns A markdown string with payloads separated by horizontal rules
 */
export function uiPayloadsToMarkdown(payloads: RenderUIPayload[]): string {
  return payloads.map(uiPayloadToMarkdown).filter(Boolean).join("\n\n---\n\n");
}
