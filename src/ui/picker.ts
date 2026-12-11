/**
 * Scenario picker (REQ-005, TASK-005). PREVIEW: TASK-005 — the control renders
 * (all four fixtures listed, keyboard-reachable); the run wiring (seed 7 +
 * current editor config) lands at PRODUCE.
 */
import { SCENARIOS } from '../scenarios';
import type { ScenarioId } from '../scenarios/types';

export function renderPicker(
  container: HTMLElement,
  current: ScenarioId,
  onSelect: (id: ScenarioId) => void,
): void {
  const label = document.createElement('label');
  label.textContent = 'Scenario (preview): ';

  const select = document.createElement('select');
  select.id = 'scenario-picker';
  for (const scenario of SCENARIOS) {
    const option = document.createElement('option');
    option.value = scenario.id;
    option.textContent = scenario.title;
    if (scenario.id === current) {
      option.selected = true;
    }
    select.append(option);
  }

  // PREVIEW: TASK-005 — selection is emitted but the run wiring lands at PRODUCE.
  select.addEventListener('change', () => {
    onSelect(select.value as ScenarioId);
  });

  label.append(select);
  container.append(label);
}
