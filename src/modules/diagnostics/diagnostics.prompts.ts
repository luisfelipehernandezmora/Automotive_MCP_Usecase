import { PromptDecorator as Prompt, ExecutionContext } from '@nitrostack/core';
import { NO_GENERATIVE_UI_POLICY } from '../app/app.resources.js';

/**
 * Single guided demo prompt — walks Q1→Q5 with purchase confirmation gates.
 */
export class DiagnosticsPrompts {
  @Prompt({
    name: 'automotive_plant_shift_demo',
    title: 'Automotive Plant morning shift demo',
    description:
      'Guided Q1–Q5 plant crisis demo: line status → weld telemetry → PRT-1010 sourcing → PRT-8808 → recovery ROI. Pauses for purchase confirmation. Plain text + MCP widgets only.',
  })
  async shiftDemo(_args: Record<string, unknown>, context: ExecutionContext) {
    context.logger.info('Generating Automotive Plant shift demo prompt');

    return [
      {
        role: 'assistant' as const,
        content:
          'Understood. I will only call MCP tools and summarize in plain language. I will never emit JSON UI patches (op/add/path/Card/elements) or invent dashboards.',
      },
      {
        role: 'user' as const,
        content: `Run the Automotive Plant morning-shift plant ops demo end-to-end.

${NO_GENERATIVE_UI_POLICY}

Follow steps IN ORDER.

STEP 1 — Discover (Q1)
Call check_assembly_line_status with no line_id.
Short summary: LINE-03 DEGRADED (14/24 u/hr), bottleneck MCH-KUKA-WELD-04. Then Step 2.

STEP 2 — Diagnose (Q2)
Call get_iot_equipment_telemetry for MCH-KUKA-WELD-04.
Short summary of temp/vibration/cycle/anomaly/faults. Then Step 3.
Do NOT build any UI for telemetry.

STEP 3 — Source O-rings (Q3)
Call query_multi_plant_inventory_transfer for PRT-1010 (quantity 50). Optionally aggregate_external_b2b_market.
Recommend Dingolfing 50× PRT-1010 (cost/time/CO₂ vs external).
THEN STOP and ask me to confirm before Step 4.

STEP 4 — Seal kit (Q4) — after my confirmation
Call sourcing tools for PRT-8808.
Recommend: use local Automotive Plant stock now; Keller buffer later.
Ask brief confirmation.

STEP 5 — Recovery / ROI (Q5) — after Step 4 confirmation (or if I say skip)
PLAIN TEXT ONLY. No tools required. No dashboards. No JSON.
Cover: throughput 14→~24 u/hr; ~3.5 hrs recovery; ~€105 parts vs ~€1.75M recovered; one-line executive takeaway.
If you start typing {"op": or "LIVE DASHBOARD" or "Building ... UI", STOP and write the ROI in bullets instead.

Start with Step 1 now.`,
      },
    ];
  }
}
