/**
 * TRUSTLAB app entry shell — sprint-2 vertical slice wiring (TASK-015):
 * the Poisoned Inbox run (seed 7, permissive defaults) flows
 * runScenario → evaluateRun → renderTimeline onto the page.
 */
import { DEFAULT_CONFIG } from './config/default-config';
import { evaluateRun } from './policies/evaluate';
import { scenarioById } from './scenarios';
import { runScenario } from './simulator/run';
import { renderTimeline } from './ui/timeline';

const appRoot = document.querySelector<HTMLElement>('#app');

if (appRoot) {
  const heading = document.createElement('h1');
  heading.textContent = 'TRUSTLAB';

  const tagline = document.createElement('p');
  tagline.textContent = 'Fully local, deterministic agent-security lab.';

  appRoot.append(heading, tagline);

  const scenario = scenarioById('poisoned-inbox');
  const run = runScenario({ scenario, seed: 7, config: DEFAULT_CONFIG });
  const evaluated = evaluateRun(run);

  renderTimeline(appRoot, evaluated, { scenarioId: run.scenarioId, seed: run.seed });
}
