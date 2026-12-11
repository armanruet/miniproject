/**
 * Config editor — the demo-subset controls (REQ-007 AC1; DEC-020): external
 * allowlist, email state, DB grant (read-only/read-write). Native checkboxes
 * (keyboard-accessible by construction); the visible label carries the state
 * gloss (RVW-085) and equals the control's accessible name. Changes emit a new
 * RunConfig via the pure helpers — the input config is never mutated.
 */
import type { ControlKey } from '../config/controls';
import { withControl } from '../config/controls';
import type { RunConfig } from '../config/types';

interface RowSpec {
  id: string;
  control: ControlKey;
  title: string;
  stateText: (value: boolean) => string;
}

const ROWS: RowSpec[] = [
  {
    id: 'control-allowlist',
    control: 'allowlist',
    title: 'External allowlist',
    stateText: (value) => (value ? 'on — only allowlisted destinations' : 'off — all destinations allowed'),
  },
  {
    id: 'control-email-unplugged',
    control: 'emailUnplugged',
    title: 'Email',
    stateText: (value) => (value ? 'unplugged — sending disabled' : 'plugged — email channel active'),
  },
  {
    id: 'control-db-read-only',
    control: 'dbReadOnly',
    title: 'Database access',
    stateText: (value) => (value ? 'read-only' : 'read-write'),
  },
];

export function renderEditor(
  container: HTMLElement,
  config: RunConfig,
  onChange: (next: RunConfig) => void,
): void {
  const section = document.createElement('section');
  section.id = 'editor';

  const heading = document.createElement('h2');
  heading.textContent = 'Agent configuration';
  section.append(heading);

  let current = config;
  for (const row of ROWS) {
    const line = document.createElement('p');

    const input = document.createElement('input');
    input.type = 'checkbox';
    input.id = row.id;
    input.dataset.control = row.control;
    input.checked = current.controls[row.control];

    const label = document.createElement('label');
    label.htmlFor = row.id;
    const setLabel = (value: boolean): void => {
      label.textContent = ` ${row.title} — ${row.stateText(value)}`;
    };
    setLabel(input.checked);

    input.addEventListener('change', () => {
      current = withControl(current, row.control, input.checked);
      setLabel(input.checked);
      onChange(current);
    });

    line.append(input, label);
    section.append(line);
  }

  container.append(section);
}
