/**
 * Pure control-update helpers (DES-011; DEC-025) — the editor emits new config
 * objects; the input config is never mutated.
 */
import type { AgentControls, RunConfig } from './types';

export type ControlKey = keyof AgentControls;

export function withControl(config: RunConfig, control: ControlKey, value: boolean): RunConfig {
  return { ...config, controls: { ...config.controls, [control]: value } };
}
