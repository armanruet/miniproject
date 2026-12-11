/**
 * TRUSTLAB app entry shell.
 * PREVIEW (sprint 2): the placeholder line is replaced by the vertical slice's
 * timeline list (TASK-015). PRODUCE wires real run data through runScenario →
 * evaluateRun before renderTimeline.
 */
import { renderTimeline } from './ui/timeline';

const appRoot = document.querySelector<HTMLElement>('#app');

if (appRoot) {
  const heading = document.createElement('h1');
  heading.textContent = 'TRUSTLAB';

  const tagline = document.createElement('p');
  tagline.textContent = 'Fully local, deterministic agent-security lab.';

  appRoot.append(heading, tagline);

  // PREVIEW: renders mock rows; PRODUCE passes the evaluated run (TASK-015)
  renderTimeline(appRoot);
}
