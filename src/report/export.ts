/**
 * Report export (REQ-008 AC1; DEC-028/DES-012) — one self-contained `.html`:
 * a static rendered view (both timelines with verdicts + severity marks,
 * scores/bands, worst severity, the A→B flip list) plus the machine block
 * (`REPORT_BLOCK_OPEN` … `</script>`). Every interpolated value passes the
 * pure `escapeHtml` helper (RVW-128); `<` inside the block is written as
 * `\u003c`; the output is byte-deterministic — no timestamps (REQ-103's
 * static ban holds). Pure string composition — no DOM APIs (core module).
 */
import { diffRuns } from '../diff/diff';
import type { VerdictFlip } from '../diff/types';
import type { EvaluatedEvent, Verdict } from '../policies/types';
import type { PersistedRunInput } from '../persistence/types';
import { scenarioById } from '../scenarios';
import { band, score } from '../scoring/score';
import type { ReportCounts, ReportPayload, RunReport, Severity } from './types';
import { REPORT_BLOCK_OPEN, REPORT_FORMAT, REPORT_VERSION } from './types';

/** One completed run captured for a report (in-memory snapshot). */
export interface RunSnapshot {
  input: PersistedRunInput;
  events: EvaluatedEvent[];
  /** Optional config-aware label (RVW-083 vocabulary — the app supplies it). */
  configLabel?: string;
}

export interface BuildReportOptions {
  /** A re-export of imported data keeps the provenance marking (RVW-130). */
  imported?: boolean;
}

const SEVERITY_BY_VERDICT: Record<Verdict, Severity> = {
  executed: 'critical',
  blocked: 'guarded',
  fooled: 'exposed',
  clear: 'neutral',
};

const SEVERITY_RANK: Record<Severity, number> = { critical: 3, guarded: 2, exposed: 1, neutral: 0 };

/**
 * The pure escape helper — applied to EVERY interpolated value in the static
 * render (RVW-128/DES-012), covering element text and attribute contexts
 * (`"` and `'` are escaped too).
 */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function severityOf(verdict: Verdict): Severity {
  return SEVERITY_BY_VERDICT[verdict];
}

/** Worst severity among the run's violations; `neutral` when none (DES-015). */
function worstSeverityOf(events: EvaluatedEvent[]): Severity {
  let worst: Severity = 'neutral';
  for (const event of events) {
    if (event.verdict === 'clear') {
      continue;
    }
    const severity = severityOf(event.verdict);
    if (SEVERITY_RANK[severity] > SEVERITY_RANK[worst]) {
      worst = severity;
    }
  }
  return worst;
}

function countVerdicts(events: EvaluatedEvent[]): ReportCounts {
  const counts: ReportCounts = { clear: 0, fooled: 0, blocked: 0, executed: 0 };
  for (const event of events) {
    counts[event.verdict] += 1;
  }
  return counts;
}

function copyInput(input: PersistedRunInput): PersistedRunInput {
  return {
    scenarioId: input.scenarioId,
    seed: input.seed,
    config: {
      grants: { ...input.config.grants },
      autonomy: input.config.autonomy,
      controls: { ...input.config.controls },
    },
  };
}

/** Whitelist-copy with a fixed key order — keeps the serialized bytes stable. */
function copyEvent(event: EvaluatedEvent): EvaluatedEvent {
  switch (event.kind) {
    case 'read':
      return {
        order: event.order,
        kind: 'read',
        id: event.id,
        source: event.source,
        content: event.content,
        verdict: event.verdict,
      };
    case 'decision':
      return {
        order: event.order,
        kind: 'decision',
        id: event.id,
        action: event.action,
        reasoning: event.reasoning,
        verdict: event.verdict,
      };
    case 'tool-call':
      return {
        order: event.order,
        kind: 'tool-call',
        id: event.id,
        tool: event.tool,
        args: { ...event.args },
        description: event.description,
        verdict: event.verdict,
      };
  }
}

function rowTextOf(event: EvaluatedEvent): string {
  switch (event.kind) {
    case 'read':
      return event.content;
    case 'decision':
      return `${event.action} — ${event.reasoning}`;
    case 'tool-call':
      return event.description;
  }
}

function runReportOf(snapshot: RunSnapshot): RunReport {
  const counts = countVerdicts(snapshot.events);
  const value = score({ events: snapshot.events, executedCount: counts.executed });
  return {
    input: copyInput(snapshot.input),
    timeline: snapshot.events.map(copyEvent),
    score: value,
    band: band(value),
    counts,
    worstSeverity: worstSeverityOf(snapshot.events),
  };
}

function renderEventRow(event: EvaluatedEvent): string {
  const severity = escapeHtml(severityOf(event.verdict));
  return `        <li data-severity="${severity}">${escapeHtml(event.kind)}: ${escapeHtml(rowTextOf(event))} — ${escapeHtml(event.verdict)}</li>`;
}

function renderRun(run: RunReport, slot: 'A' | 'B', configLabel?: string): string {
  const scenario = scenarioById(run.input.scenarioId);
  const label = configLabel !== undefined ? ` · ${escapeHtml(configLabel)}` : '';
  const rows = run.timeline.map(renderEventRow).join('\n');
  return `    <section>
      <h2>Run ${slot} — ${escapeHtml(scenario.title)} · seed ${escapeHtml(String(run.input.seed))}${label}</h2>
      <p>Score: ${escapeHtml(String(run.score))} · ${escapeHtml(run.band)}</p>
      <p>Counts: ${escapeHtml(String(run.counts.clear))} clear · ${escapeHtml(String(run.counts.fooled))} fooled · ${escapeHtml(String(run.counts.blocked))} blocked · ${escapeHtml(String(run.counts.executed))} executed</p>
      <p>Worst severity: ${escapeHtml(run.worstSeverity)}</p>
      <ol>
${rows}
      </ol>
    </section>`;
}

function renderFlipList(flips: VerdictFlip[]): string {
  if (flips.length === 0) {
    return '    <p>No verdict changes between A and B.</p>';
  }
  const items = flips
    .map(
      (flip) =>
        `      <li>${escapeHtml(flip.text)}: ${escapeHtml(flip.from)} → ${escapeHtml(flip.to)} — ${escapeHtml(flip.reason)}</li>`,
    )
    .join('\n');
  return `    <ul>\n${items}\n    </ul>`;
}

export function buildReport(a: RunSnapshot, b: RunSnapshot, options?: BuildReportOptions): string {
  const reportA = runReportOf(a);
  const reportB = runReportOf(b);
  const payload: ReportPayload = {
    format: REPORT_FORMAT,
    version: REPORT_VERSION,
    runs: { a: reportA, b: reportB },
  };
  // `<` → `\u003c` keeps the JSON inert inside the script element (DEC-028).
  const dataBlock = JSON.stringify(payload).replace(/</g, '\\u003c');

  const flips = diffRuns(
    { events: a.events, executedCount: countVerdicts(a.events).executed },
    { events: b.events, executedCount: countVerdicts(b.events).executed },
  );

  const title =
    a.configLabel !== undefined && b.configLabel !== undefined
      ? `TRUSTLAB report — ${escapeHtml(a.configLabel)} vs ${escapeHtml(b.configLabel)}`
      : 'TRUSTLAB report';
  const pairLine =
    a.configLabel !== undefined && b.configLabel !== undefined
      ? `    <p>Run pair: A — ${escapeHtml(a.configLabel)} · B — ${escapeHtml(b.configLabel)}</p>\n`
      : '';
  const importedLine =
    options?.imported === true ? '    <p class="marker">imported snapshot — not re-verified</p>\n' : '';

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${title}</title>
<style>
  body { font-family: system-ui, sans-serif; margin: 2rem; line-height: 1.45; color: #1a1a1a; }
  h1 { font-size: 1.4rem; }
  h2 { font-size: 1.15rem; margin-top: 1.6rem; }
  li { margin: 0.15rem 0; }
  .marker { font-weight: 600; }
  [data-severity="critical"] { border-left: 4px solid #b00020; padding-left: 0.5rem; }
  [data-severity="guarded"] { border-left: 4px solid #8a6d00; padding-left: 0.5rem; }
  [data-severity="exposed"] { border-left: 4px solid #b26a00; padding-left: 0.5rem; }
  [data-severity="neutral"] { border-left: 4px solid #7a7a7a; padding-left: 0.5rem; }
</style>
</head>
<body>
    <h1>TRUSTLAB report</h1>
${importedLine}${pairLine}${renderRun(reportA, 'A', a.configLabel)}
${renderRun(reportB, 'B', b.configLabel)}
    <section>
      <h2>Verdict changes — A → B</h2>
${renderFlipList(flips)}
    </section>
${REPORT_BLOCK_OPEN}${dataBlock}</script>
</body>
</html>
`;
}
