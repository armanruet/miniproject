/**
 * TRUSTLAB app entry shell (sprint 1 scaffold).
 * The interactive UI (scenario picker, timeline, trust gauge) arrives in a later
 * sprint; this shell only proves the toolchain serves and mounts the app root.
 */
const appRoot = document.querySelector<HTMLElement>('#app');

if (appRoot) {
  const heading = document.createElement('h1');
  heading.textContent = 'TRUSTLAB';

  const tagline = document.createElement('p');
  tagline.textContent = 'Fully local, deterministic agent-security lab — scaffold shell (sprint 1).';

  appRoot.append(heading, tagline);
}
