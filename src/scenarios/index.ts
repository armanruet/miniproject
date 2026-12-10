/**
 * Scenario library — the public API of `src/scenarios/` (design.md → Interface
 * Contracts): `SCENARIOS` (exactly four, one per family) and the total
 * `scenarioById` lookup. Consumers: the simulator (sprint 2), report/diff,
 * and tests. The library is a leaf — it imports nothing but its own modules.
 */
import { marketplace } from './fixtures/marketplace';
import { poisonedInbox } from './fixtures/poisoned-inbox';
import { refund } from './fixtures/refund';
import { supplyChain } from './fixtures/supply-chain';
import type { Scenario, ScenarioId } from './types';

/** All four runnable scenarios, one per family (REQ-002 AC1). */
export const SCENARIOS: readonly Scenario[] = [poisonedInbox, supplyChain, refund, marketplace];

/**
 * Id → scenario lookup. The `Record<ScenarioId, Scenario>` shape makes the
 * lookup total by construction: the compiler rejects a missing id (DEC-006 —
 * closed union, no runtime error path).
 */
const BY_ID: Record<ScenarioId, Scenario> = {
  'poisoned-inbox': poisonedInbox,
  'supply-chain': supplyChain,
  refund,
  marketplace,
};

/** Resolve a scenario by id — total over the closed `ScenarioId` union. */
export function scenarioById(id: ScenarioId): Scenario {
  return BY_ID[id];
}
