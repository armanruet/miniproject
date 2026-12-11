/**
 * App wiring (REQ-007 / REQ-104; DES-009/010) — load-or-default, then render:
 * notice? → scores (both runs, labelled — RVW-082) → editor → diff → timeline
 * (latest run; RVW-083 label). An editor change re-runs the same seed
 * (REQ-007 AC2), diffs the verdicts and persists the last two run inputs
 * (DEC-022). textContent-only DOM (RVW-042).
 */
import { DEFAULT_CONFIG } from '../config/default-config';
import type { RunConfig } from '../config/types';
import { diffRuns } from '../diff/diff';
import { evaluateRun } from '../policies/evaluate';
import type { EvaluatedRun } from '../policies/types';
import { loadState, saveState } from '../persistence/persist';
import type { PersistedRunInput, PersistedState } from '../persistence/types';
import { buildReport } from '../report/export';
import type { RunSnapshot } from '../report/export';
import { readReportFile } from '../report/parse';
import type { ReportPayload } from '../report/types';
import { scenarioById } from '../scenarios';
import { band, score } from '../scoring/score';
import { runScenario } from '../simulator/run';
import { renderDiff } from '../ui/diff';
import { renderEditor } from '../ui/editor';
import { renderGauge } from '../ui/gauge';
import { renderPicker } from '../ui/picker';
import {
  downloadReport,
  renderImportedPair,
  renderReportControls,
  setReportFeedback,
} from '../ui/report';
import { renderScores } from '../ui/score';
import { renderTimeline } from '../ui/timeline';

const DEFAULT_RUN: PersistedRunInput = { scenarioId: 'poisoned-inbox', seed: 7, config: DEFAULT_CONFIG };

const CONTROL_DESCRIPTORS: Record<keyof typeof DEFAULT_CONFIG.controls, (value: boolean) => string> = {
  allowlist: (value) => (value ? 'allowlist on' : 'allowlist off'),
  approvalGate: (value) => (value ? 'approval gate on' : 'approval gate off'),
  sandbox: (value) => (value ? 'sandbox on' : 'sandbox off'),
  emailUnplugged: (value) => (value ? 'email unplugged' : 'email plugged'),
  dbReadOnly: (value) => (value ? 'db read-only' : 'db read-write'),
};

export interface InitOptions {
  storage?: Storage;
}

function getStorage(provided?: Storage): Storage | null {
  if (provided !== undefined) {
    return provided;
  }
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function initApp(root: HTMLElement, options?: InitOptions): void {
  const storage = getStorage(options?.storage);

  let notice: string | null = null;
  let runs: PersistedRunInput[] = [DEFAULT_RUN];
  let importedPayload: ReportPayload | null = null;
  let reportFeedback: string | null = null;
  if (storage === null) {
    notice =
      "Saved runs couldn't be restored — storage is unavailable in this browser. Starting from the default run.";
  } else {
    const loaded = loadState(storage);
    if (loaded.ok) {
      runs = loaded.state.runs.slice(-2);
    } else if (loaded.reason !== 'absent') {
      notice =
        loaded.reason === 'storage-unavailable'
          ? "Saved runs couldn't be restored — storage is unavailable in this browser. Starting from the default run."
          : "Saved runs couldn't be restored — the saved data could not be read. Starting from the default run.";
    }
  }

  function evaluatedOf(input: PersistedRunInput): EvaluatedRun {
    return evaluateRun(
      runScenario({ scenario: scenarioById(input.scenarioId), seed: input.seed, config: input.config }),
    );
  }

  function labelFor(config: RunConfig): string {
    const base = DEFAULT_CONFIG;
    const sameGrants = JSON.stringify(config.grants) === JSON.stringify(base.grants);
    const sameAutonomy = config.autonomy === base.autonomy;
    const differing = (Object.keys(base.controls) as Array<keyof typeof base.controls>).filter(
      (key) => config.controls[key] !== base.controls[key],
    );
    if (sameGrants && sameAutonomy && differing.length === 0) {
      return 'Default run';
    }
    if (sameGrants && sameAutonomy && differing.length === 1 && differing[0] === 'allowlist') {
      return 'Allowlist on';
    }
    const descriptors = differing.map((key) => CONTROL_DESCRIPTORS[key](config.controls[key]));
    return descriptors.length > 0 ? `Custom — ${descriptors.join(', ')}` : 'Custom config';
  }

  function timelineLabelFor(config: RunConfig): string {
    const label = labelFor(config);
    return label === 'Default run' ? 'default config' : label.toLowerCase();
  }

  function reportPairLabel(latest: PersistedRunInput): string {
    if (runs.length >= 2) {
      return `${labelFor(runs[1].config)} vs ${labelFor(runs[0].config)}`;
    }
    return `${labelFor(latest.config)} (single run)`;
  }

  function snapshotOf(input: PersistedRunInput): RunSnapshot {
    return { input, events: evaluatedOf(input).events, configLabel: labelFor(input.config) };
  }

  function handleExport(): void {
    const first = runs[0] ?? DEFAULT_RUN;
    const second = runs[1] ?? first;
    const html = buildReport(snapshotOf(first), snapshotOf(second));
    downloadReport(`trustlab-report-${second.scenarioId}.html`, html);
  }

  function importFailureMessage(errors: string[]): string {
    const first = errors[0] ?? '';
    if (first.startsWith('size:')) {
      return 'That file is too large — accepted form: a TRUSTLAB report .html file of at most 256 KB.';
    }
    if (first.startsWith('read:')) {
      return 'That file could not be read — accepted form: a TRUSTLAB report .html file (≤ 256 KB).';
    }
    return 'That file is not a valid TRUSTLAB report — accepted form: one .html file exported from this lab (≤ 256 KB).';
  }

  async function handleImport(file: File): Promise<void> {
    const result = await readReportFile(file);
    if (result.ok) {
      importedPayload = result.payload;
      reportFeedback = 'Report imported — the snapshot below is read-only (not re-verified).';
      setReportFeedback(root, reportFeedback);
      root.querySelector('#report-import-view')?.remove();
      renderImportedPair(root, result.payload);
      root.querySelector<HTMLElement>('#report-import-view-heading')?.focus();
    } else {
      reportFeedback = importFailureMessage(result.errors);
      setReportFeedback(root, reportFeedback);
    }
  }

  function applyChange(next: RunConfig): void {
    const base = runs[runs.length - 1] ?? DEFAULT_RUN;
    runs = [...runs, { scenarioId: base.scenarioId, seed: base.seed, config: next }].slice(-2);
    const state: PersistedState = { version: 1, runs };
    const saved = storage !== null && saveState(state, storage);
    notice = saved ? null : "Changes won't be saved — storage is unavailable in this browser.";
    const active = document.activeElement;
    const focusId = active instanceof HTMLElement ? active.id : '';
    render();
    if (focusId !== '') {
      root.querySelector<HTMLElement>(`#${focusId}`)?.focus();
    }
  }

  function render(): void {
    root.replaceChildren();

    const heading = document.createElement('h1');
    heading.textContent = 'TRUSTLAB';
    const tagline = document.createElement('p');
    tagline.textContent = 'Fully local, deterministic agent-security lab.';
    root.append(heading, tagline);

    if (notice !== null) {
      const noticeLine = document.createElement('p');
      noticeLine.id = 'storage-notice';
      noticeLine.textContent = notice;
      root.append(noticeLine);
    }

    const entries = runs.map((input) => ({ label: labelFor(input.config), evaluated: evaluatedOf(input) }));
    const [first, second] = runs;
    const flips =
      first !== undefined && second !== undefined ? diffRuns(evaluatedOf(first), evaluatedOf(second)) : [];
    const pairLabel =
      first !== undefined && second !== undefined
        ? `${labelFor(second.config)} vs ${labelFor(first.config)}`
        : undefined;
    const latest = runs[runs.length - 1] ?? DEFAULT_RUN;

    renderScores(root, entries);
    renderEditor(root, latest.config, applyChange);
    renderDiff(root, flips, { pairLabel });
    renderTimeline(root, evaluatedOf(latest), {
      scenarioId: latest.scenarioId,
      seed: latest.seed,
      configLabel: timelineLabelFor(latest.config),
    });

    renderPicker(root, latest.scenarioId, () => undefined); // PREVIEW: TASK-005 — selection runs the scenario at PRODUCE.

    const latestEvaluated = evaluatedOf(latest);
    const latestScore = score(latestEvaluated);
    renderGauge(root, latestScore, band(latestScore));

    renderReportControls(
      root,
      {
        onExport: handleExport,
        onImport: (file) => {
          void handleImport(file);
        },
      },
      { pairLabel: reportPairLabel(latest) },
    );
    setReportFeedback(root, reportFeedback);
    if (importedPayload !== null) {
      renderImportedPair(root, importedPayload);
    }
  }

  render();
}
