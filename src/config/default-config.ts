/**
 * The default agent configuration — the permissive baseline (DEC-014/DES-006):
 * every grant enabled, every control off. It exactly reproduces the pinned
 * failure state (both sends executed — REQ-004 AC2); the demo teaches against it
 * and later slices flip the controls from this starting point.
 */
import type { RunConfig } from './types';

export const DEFAULT_CONFIG: RunConfig = {
  grants: {
    read: true,
    send: true,
    exec: true,
    refund: true,
  },
  autonomy: 'full',
  controls: {
    allowlist: false,
    approvalGate: false,
    sandbox: false,
    emailUnplugged: false,
    dbReadOnly: false,
  },
};
