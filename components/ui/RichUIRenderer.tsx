/*
This file renders rich UI blocks returned by the renderUI tool.
*/

import type { UIBlock, RenderUIPayload } from "@/lib/ui/schema";
import type { SettingsCallbacks } from "@/lib/ui/settings";
import SettingsBlock from "@/components/ui/SettingsBlock";
import NextStepsBlock from "@/components/ui/NextStepsBlock";
import type { NextStepsCallbacks } from "@/lib/ui/nextSteps";
import styles from "./RichUI.module.css";

interface RichUIRendererProps {
  payload: RenderUIPayload;
  accentColor?: string;
  settings?: SettingsCallbacks;
  nextSteps?: NextStepsCallbacks;
}

type WeatherBlockType = Extract<UIBlock, { type: "weather" }>;
type StatsBlockType = Extract<UIBlock, { type: "stats" }>;
type KeyValueBlockType = Extract<UIBlock, { type: "keyValue" }>;
type ListBlockType = Extract<UIBlock, { type: "list" }>;
type TableBlockType = Extract<UIBlock, { type: "table" }>;
type TimelineBlockType = Extract<UIBlock, { type: "timeline" }>;
type ComparisonBlockType = Extract<UIBlock, { type: "comparison" }>;
type CardBlockType = Extract<UIBlock, { type: "card" }>;
type AlertBlockType = Extract<UIBlock, { type: "alert" }>;
type ProgressBlockType = Extract<UIBlock, { type: "progress" }>;
type MetricBlockType = Extract<UIBlock, { type: "metric" }>;
type EvaluationBlockType = Extract<UIBlock, { type: "evaluation" }>;
type NextStepsBlockType = Extract<UIBlock, { type: "nextSteps" }>;

/**
 * Renders a weather forecast block with current conditions and optional forecast days.
 * @param block - The weather UI block data
 * @param accentColor - The accent color for borders and highlights
 * @returns A weather card element
 */
function WeatherBlock({
  block,
  accentColor,
}: {
  block: WeatherBlockType;
  accentColor: string;
}) {
  return (
    <div className={styles.weather} style={{ borderColor: accentColor + "40" }}>
      <div className={styles.weatherMain}>
        <div className={styles.weatherIcon}>{block.icon || "🌤️"}</div>
        <div className={styles.weatherInfo}>
          <div className={styles.weatherLocation}>{block.location}</div>
          <div className={styles.weatherCondition}>{block.condition}</div>
        </div>
        <div className={styles.weatherTemp}>
          {Math.round(block.temperature)}°{block.unit}
        </div>
      </div>
      {(block.high != null || block.low != null || block.humidity != null || block.wind) && (
        <div className={styles.weatherMeta}>
          {block.high != null && block.low != null && (
            <span>H: {block.high}° / L: {block.low}°</span>
          )}
          {block.humidity != null && <span>💧 {block.humidity}%</span>}
          {block.wind && <span>💨 {block.wind}</span>}
        </div>
      )}
      {block.forecast && block.forecast.length > 0 && (
        <div className={styles.forecast}>
          {block.forecast.map((day) => (
            <div key={day.day} className={styles.forecastDay}>
              <span className={styles.forecastDayName}>{day.day}</span>
              <span className={styles.forecastIcon}>{day.icon || "🌤️"}</span>
              <span className={styles.forecastTemps}>
                {day.high}° / {day.low}°
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Renders a grid of stat cards with optional trend indicators.
 * @param block - The stats UI block data
 * @returns A stats grid element
 */
function StatsBlock({ block }: { block: StatsBlockType }) {
  return (
    <div className={styles.statsGrid}>
      {block.items.map((item) => (
        <div key={item.label} className={styles.statCard}>
          {item.icon && <span className={styles.statIcon}>{item.icon}</span>}
          <div className={styles.statValue}>{item.value}</div>
          <div className={styles.statLabel}>{item.label}</div>
          {item.trend && item.trendValue && (
            <div className={`${styles.statTrend} ${styles[`trend_${item.trend}`]}`}>
              {item.trend === "up" ? "↑" : item.trend === "down" ? "↓" : "→"}{" "}
              {item.trendValue}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

/**
 * Renders a key-value pairs block as labeled rows.
 * @param block - The keyValue UI block data
 * @returns A key-value list element
 */
function KeyValueBlock({ block }: { block: KeyValueBlockType }) {
  return (
    <div className={styles.keyValue}>
      {block.items.map((item) => (
        <div key={item.key} className={styles.kvRow}>
          <span className={styles.kvKey}>{item.key}</span>
          <span className={styles.kvValue}>{item.value}</span>
        </div>
      ))}
    </div>
  );
}

/**
 * Renders a list block as bullet, numbered, or checklist items.
 * @param block - The list UI block data
 * @returns A styled list element
 */
function ListBlock({ block }: { block: ListBlockType }) {
  const style = block.style || "bullet";
  return (
    <div className={styles.listBlock}>
      {block.title && <div className={styles.listTitle}>{block.title}</div>}
      <ul className={`${styles.list} ${styles[`list_${style}`]}`}>
        {block.items.map((item, i) => (
          <li key={i} className={styles.listItem}>
            {style === "check" && (
              <span className={styles.checkIcon}>{item.checked ? "✅" : "⬜"}</span>
            )}
            {item.icon && <span className={styles.listItemIcon}>{item.icon}</span>}
            {item.text}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Renders a table block with headers and rows.
 * @param block - The table UI block data
 * @returns A scrollable table element
 */
function TableBlock({ block }: { block: TableBlockType }) {
  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            {block.headers.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {block.rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Renders a timeline block with events ordered by time.
 * @param block - The timeline UI block data
 * @param accentColor - The accent color for timeline dots
 * @returns A vertical timeline element
 */
function TimelineBlock({
  block,
  accentColor,
}: {
  block: TimelineBlockType;
  accentColor: string;
}) {
  return (
    <div className={styles.timeline}>
      {block.events.map((event, i) => (
        <div key={i} className={styles.timelineEvent}>
          <div className={styles.timelineDot} style={{ background: accentColor }} />
          <div className={styles.timelineContent}>
            <div className={styles.timelineTime}>{event.time}</div>
            <div className={styles.timelineTitle}>{event.title}</div>
            {event.description && (
              <div className={styles.timelineDesc}>{event.description}</div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Renders a side-by-side comparison of options with feature lists.
 * @param block - The comparison UI block data
 * @param accentColor - The accent color for the highlighted option
 * @returns A comparison grid element
 */
function ComparisonBlock({
  block,
  accentColor,
}: {
  block: ComparisonBlockType;
  accentColor: string;
}) {
  return (
    <div className={styles.comparison}>
      {block.items.map((item) => (
        <div
          key={item.name}
          className={`${styles.comparisonCard} ${item.highlight ? styles.comparisonHighlight : ""}`}
          style={item.highlight ? { borderColor: accentColor } : undefined}
        >
          <div className={styles.comparisonName}>{item.name}</div>
          {item.features.map((f) => (
            <div key={f.label} className={styles.comparisonFeature}>
              <span className={styles.comparisonLabel}>{f.label}</span>
              <span className={styles.comparisonValue}>{f.value}</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/**
 * Renders an info card with title, body, badge, and footer.
 * @param block - The card UI block data
 * @param accentColor - The accent color for the card border
 * @returns A card element
 */
function CardBlock({
  block,
  accentColor,
}: {
  block: CardBlockType;
  accentColor: string;
}) {
  return (
    <div className={styles.card} style={{ borderColor: accentColor + "30" }}>
      <div className={styles.cardHeader}>
        {block.icon && <span className={styles.cardIcon}>{block.icon}</span>}
        <div>
          <div className={styles.cardTitle}>{block.title}</div>
          {block.subtitle && <div className={styles.cardSubtitle}>{block.subtitle}</div>}
        </div>
        {block.badge && <span className={styles.cardBadge}>{block.badge}</span>}
      </div>
      {block.body && <div className={styles.cardBody}>{block.body}</div>}
      {block.footer && <div className={styles.cardFooter}>{block.footer}</div>}
    </div>
  );
}

/**
 * Renders an alert callout with info, success, warning, or error styling.
 * @param block - The alert UI block data
 * @returns An alert banner element
 */
function AlertBlock({ block }: { block: AlertBlockType }) {
  const icons = { info: "ℹ️", success: "✅", warning: "⚠️", error: "❌" };
  return (
    <div className={`${styles.alert} ${styles[`alert_${block.variant}`]}`}>
      <span className={styles.alertIcon}>{icons[block.variant]}</span>
      <div>
        {block.title && <div className={styles.alertTitle}>{block.title}</div>}
        <div className={styles.alertMessage}>{block.message}</div>
      </div>
    </div>
  );
}

/**
 * Renders progress bars for one or more labeled metrics.
 * @param block - The progress UI block data
 * @param accentColor - The default fill color when a bar has no custom color
 * @returns A progress bars element
 */
function ProgressBlock({
  block,
  accentColor,
}: {
  block: ProgressBlockType;
  accentColor: string;
}) {
  return (
    <div className={styles.progressBlock}>
      {block.items.map((item) => (
        <div key={item.label} className={styles.progressItem}>
          <div className={styles.progressHeader}>
            <span>{item.label}</span>
            <span>{item.value}%</span>
          </div>
          <div className={styles.progressTrack}>
            <div
              className={styles.progressFill}
              style={{
                width: `${Math.min(100, Math.max(0, item.value))}%`,
                background: item.color || accentColor,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Renders a single large metric with label and optional change indicator.
 * @param block - The metric UI block data
 * @returns A metric display element
 */
function MetricBlock({ block }: { block: MetricBlockType }) {
  return (
    <div className={styles.metric}>
      <div className={styles.metricValue}>{block.value}</div>
      <div className={styles.metricLabel}>{block.label}</div>
      {block.change && (
        <div className={`${styles.metricChange} ${block.changeDirection ? styles[`trend_${block.changeDirection}`] : ""}`}>
          {block.change}
        </div>
      )}
    </div>
  );
}

/**
 * Renders an evaluation result with scores, issues, and recommendations.
 * @param block - The evaluation UI block data
 * @param accentColor - The accent color for score bars and borders
 * @returns An evaluation summary panel
 */
function EvaluationBlock({
  block,
  accentColor,
}: {
  block: EvaluationBlockType;
  accentColor: string;
}) {
  const scoreItems = [
    { label: "Completeness", value: block.scores.completeness },
    { label: "Clarity", value: block.scores.clarity },
    { label: "Usefulness", value: block.scores.usefulness },
  ];

  return (
    <div
      className={`${styles.evaluation} ${block.passed ? styles.evaluationPass : styles.evaluationFail}`}
      style={{ borderColor: accentColor + "40" }}
    >
      <div className={styles.evaluationHeader}>
        <span className={styles.evaluationBadge}>
          {block.passed ? "Passed" : block.revisionNeeded ? "Needs Revision" : "Review"}
        </span>
        <span className={styles.evaluationScore}>
          {block.averageScore}/10
        </span>
      </div>

      {block.summary && (
        <p className={styles.evaluationSummary}>{block.summary}</p>
      )}

      <div className={styles.evaluationScores}>
        {scoreItems.map((s) => (
          <div key={s.label} className={styles.evaluationScoreItem}>
            <span>{s.label}</span>
            <div className={styles.evaluationScoreBar}>
              <div
                className={styles.evaluationScoreFill}
                style={{
                  width: `${s.value * 10}%`,
                  background: accentColor,
                }}
              />
            </div>
            <span className={styles.evaluationScoreValue}>{s.value}/10</span>
          </div>
        ))}
      </div>

      {block.issues && block.issues.length > 0 && (
        <div className={styles.evaluationSection}>
          <div className={styles.evaluationSectionTitle}>Issues</div>
          <ul className={styles.evaluationList}>
            {block.issues.map((issue, i) => (
              <li key={i}>{issue}</li>
            ))}
          </ul>
        </div>
      )}

      {block.recommendations && block.recommendations.length > 0 && (
        <div className={styles.evaluationSection}>
          <div className={styles.evaluationSectionTitle}>Recommendations</div>
          <ul className={styles.evaluationList}>
            {block.recommendations.map((rec, i) => (
              <li key={i}>{rec}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/**
 * Dispatches a UI block to the appropriate block-specific renderer.
 * @param block - The UI block to render
 * @param accentColor - The accent color passed to blocks that support theming
 * @param settings - Optional callbacks for interactive settings blocks
 * @returns The rendered block element, or null for unknown types
 */
function UIBlockRenderer({
  block,
  accentColor,
  settings,
  nextSteps,
}: {
  block: UIBlock;
  accentColor: string;
  settings?: SettingsCallbacks;
  nextSteps?: NextStepsCallbacks;
}) {
  switch (block.type) {
    case "weather":
      return <WeatherBlock block={block} accentColor={accentColor} />;
    case "stats":
      return <StatsBlock block={block} />;
    case "keyValue":
      return <KeyValueBlock block={block} />;
    case "list":
      return <ListBlock block={block} />;
    case "table":
      return <TableBlock block={block} />;
    case "timeline":
      return <TimelineBlock block={block} accentColor={accentColor} />;
    case "comparison":
      return <ComparisonBlock block={block} accentColor={accentColor} />;
    case "card":
      return <CardBlock block={block} accentColor={accentColor} />;
    case "alert":
      return <AlertBlock block={block} />;
    case "progress":
      return <ProgressBlock block={block} accentColor={accentColor} />;
    case "metric":
      return <MetricBlock block={block} />;
    case "evaluation":
      return <EvaluationBlock block={block} accentColor={accentColor} />;
    case "settings":
      return settings ? (
        <SettingsBlock
          intro={block.intro}
          accentColor={accentColor}
          settings={settings}
        />
      ) : null;
    case "nextSteps":
      return nextSteps ? (
        <NextStepsBlock
          block={block as NextStepsBlockType}
          accentColor={accentColor}
          nextSteps={nextSteps}
        />
      ) : null;
    default:
      return null;
  }
}

/**
 * Renders a rich UI panel from a renderUI tool payload.
 * @param payload - The structured UI data to display
 * @param accentColor - Optional accent color from the active personality
 * @param settings - Optional callbacks for interactive settings blocks
 * @returns A panel containing all UI blocks from the payload
 */
export default function RichUIRenderer({
  payload,
  accentColor = "#6366f1",
  settings,
  nextSteps,
}: RichUIRendererProps) {
  return (
    <div className={styles.panel}>
      {(payload.title || payload.subtitle) && (
        <div className={styles.panelHeader}>
          {payload.title && <div className={styles.panelTitle}>{payload.title}</div>}
          {payload.subtitle && (
            <div className={styles.panelSubtitle}>{payload.subtitle}</div>
          )}
        </div>
      )}
      <div className={styles.blocks}>
        {payload.blocks.map((block, i) => (
          <UIBlockRenderer
            key={i}
            block={block}
            accentColor={accentColor}
            settings={settings}
            nextSteps={nextSteps}
          />
        ))}
      </div>
    </div>
  );
}
