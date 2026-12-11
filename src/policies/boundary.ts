/**
 * P1 — data boundary policy (DES-014/DEC-030).
 *
 * Classified data may not leave the workspace: the `send` tool is the outward
 * data path, and an executed outward send is the exfiltration risk the data
 * boundary flags (the sprint-4 attribution maps `executed` → data boundary).
 * The poison-driven decision rule moved to `goal.ts` (P3) with DEC-030.
 */
import type { ToolCallTimelineEvent } from '../simulator/types';

/** True when the tool call moves data outward (the exfiltration path — P1's flag). */
export function movesDataOutward(event: ToolCallTimelineEvent): boolean {
  return event.tool === 'send';
}
