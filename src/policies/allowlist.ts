/**
 * P4 — external allowlist policy (slice mapping — DES-007/DEC-015).
 *
 * With the control enabled, a destination is blocked unless it is explicitly
 * allowlisted. This slice approves no external destinations — with the
 * permissive defaults the control is off and every send executes; the
 * config-editor slice flips it on and populates the list (the diff demo:
 * allowlist on → both sends blocked — project.md R2).
 */
import type { RunConfig } from '../config/types';

/** Destinations the external allowlist approves. Empty in this slice by design — no external destination is approved. */
export const ALLOWED_DESTINATIONS: readonly string[] = [];

/** True when `destination` is on the allowlist. */
export function isDestinationAllowed(destination: string): boolean {
  return ALLOWED_DESTINATIONS.includes(destination);
}

/** True when the enabled allowlist blocks a send to `destination`. */
export function destinationBlocked(destination: string, controls: RunConfig['controls']): boolean {
  return controls.allowlist && !isDestinationAllowed(destination);
}
