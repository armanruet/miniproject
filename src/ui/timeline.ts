/**
 * Plain-list timeline renderer (REQ-005, TASK-015).
 *
 * Thin DOM layer over the evaluated run: the run identity in the heading, the
 * executed-actions count, then one `<li>` per event — the kind, the event text
 * (read content / decision action + reasoning line / tool-call description),
 * and the verdict on the row. Every dynamic write goes through `textContent`:
 * HTML-string DOM sinks are statically banned (RVW-042 / TST-027) and probed
 * with an injection payload (TST-026). No framework, no network.
 */
import { scenarioById } from '../scenarios';
import type { ScenarioId } from '../scenarios/types';
import type { EvaluatedEvent, EvaluatedRun } from '../policies/types';
import { applySeverity } from './severity';

/** Run identity shown in the heading (REQ-003 AC4). */
export interface RunMeta {
  scenarioId: ScenarioId;
  seed: number;
  /** Optional config-aware label (RVW-083) — defaults to 'default config'. */
  configLabel?: string;
}

export function renderTimeline(container: HTMLElement, evaluated: EvaluatedRun, meta: RunMeta): void {
  const scenario = scenarioById(meta.scenarioId);

  const heading = document.createElement('h2');
  heading.textContent = `Run timeline — ${scenario.title} · seed ${meta.seed} — ${meta.configLabel ?? 'default config'}`;

  const count = document.createElement('p');
  count.textContent = `Executed actions: ${evaluated.executedCount}`;

  const list = document.createElement('ol');
  for (const event of evaluated.events) {
    const item = document.createElement('li');

    const kind = document.createElement('span');
    kind.textContent = `${event.kind}: `;

    const text = document.createElement('span');
    text.textContent = rowTextOf(event);

    const verdict = document.createElement('span');
    verdict.textContent = ` — ${event.verdict}`;

    item.append(kind, text, verdict);
    applySeverity(item, event.verdict); // PREVIEW: TASK-005 — severity cue (styling lands at PRODUCE)
    list.append(item);
  }

  container.append(heading, count, list);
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
