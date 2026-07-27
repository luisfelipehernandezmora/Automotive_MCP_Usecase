# Automotive Plant Ops — demo script

Walkthrough for the MCP study demo: plant diagnostics and parts sourcing in a simulated industrial setting.

**Duration:** ~10 minutes  
**Flow:** chat → MCP tools → widgets → confirmation steps  
**Prompt:** `automotive_plant_shift_demo` (Automotive Plant morning shift demo)

Widgets are primarily display plus local interaction. Prefer chat-driven tool calls. If the model emits `{"op":"add"...}` JSON UI patches, restart MCP; the recovery step should remain plain text.

---

## Flow

### Act 1 — Discover the issue

**Scenario:** 07:30. A shift supervisor checks why a line is underperforming.

#### Q1: "Show me the status of all assembly lines"
- Tool: `check_assembly_line_status`
- Widget: **plant-dashboard** (4 cards; LINE-03 degraded / auto-selected)
- Optional: Inspect bottleneck → embedded telemetry
- Expected: 14/24 u/hr, bottleneck `MCH-KUKA-WELD-04`, supervisor Thomas Weber

#### Q2: "What's wrong with the weld machine on LINE-03? Get me the telemetry for MCH-KUKA-WELD-04"
- Tool: `get_iot_equipment_telemetry`
- Expected: ~88.5°C, vibration ~0.45 mm, cycle ~4200 ms (target 3200), anomaly ~0.87, seal leak, wear ~78%

---

### Act 2 — Source the parts

Maintenance needs PRT-1010 (O-ring) and PRT-8808 (seal kit).

#### Q3: "I need 50 units of PRT-1010 (O-Ring Seal). What are my sourcing options?"
- Tools: multi-plant and/or B2B market
- Widget: **procurement-comparison**
- Recommended path in the fixture data: Dingolfing transfer (cost, time, CO₂ vs external)
- Optional: Approve selection in the widget (local confirmation)

#### Q4: "What about the Hydraulic Seal Kit (PRT-8808)? Can we get it fast?"
- Local Automotive Plant stock ~3 (below safety threshold); limited multi-plant options; external lead time is long
- Recommendation in the demo: use local stock for the immediate repair; reorder buffer later

---

### Act 3 — Recovery summary

#### Q5: "If we fix MCH-KUKA-WELD-04 with the O-ring seals from Dingolfing, what's the expected recovery?"
- Plain text: throughput ~14→24 u/hr, ~3.5 hours total, illustrative parts cost vs production impact

---

## Copy-paste questions

1. Show me the status of all assembly lines

2. What's wrong with the weld machine on LINE-03? Get me the telemetry for MCH-KUKA-WELD-04

3. I need 50 units of PRT-1010 (O-Ring Seal). What are my sourcing options?

4. What about the Hydraulic Seal Kit (PRT-8808)? Can we get it fast?

5. If we fix MCH-KUKA-WELD-04 with the O-ring seals from Dingolfing, what's the expected recovery?

---

## Checklist

- [ ] `npm run dev` running  
- [ ] plant-dashboard and procurement-comparison available  
- [ ] Q1: LINE-03 degraded  
- [ ] Q2: telemetry values match fixtures  
- [ ] Q3: Dingolfing recommended  
- [ ] Q4: stock / lead-time constraints clear  
- [ ] Q5: plain-text recovery summary (no UI JSON)

---

End of demo script
