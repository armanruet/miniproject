/**
 * TRUSTLAB app entry (sprint-3 config-diff wiring — TASK-006): everything lives
 * in `initApp` so the wiring is testable with an injected storage.
 */
import { initApp } from './app/app';

const appRoot = document.querySelector<HTMLElement>('#app');

if (appRoot) {
  initApp(appRoot);
}
