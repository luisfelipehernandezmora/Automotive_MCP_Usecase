# BMW Munich Plant Ops — Demo Script (MVP)

**Duration:** ~10 minutes  
**Audience:** Plant managers, operations leads, procurement team  
**Goal:** Chat-driven diagnostics + sourcing comparison (4 tools, 2 widgets)

**Host note:** Widgets are display + light local clicks only. Do not rely on in-widget tool calls — this NitroStudio host does not feed those results into chat.

**Clickable prompt (NitroStudio):**
- **BMW Munich morning shift demo** (`bmw_munich_shift_demo`) — walks Q1→Q5 and pauses for purchase confirmation

Demo questions can also be typed manually from the list below. If the assistant prints `{"op":"add"...}` JSON, restart MCP and re-run the prompt; Step 5 must stay **plain text**.

---

## DEMO FLOW: 3 Acts

### ACT 1: DISCOVER THE CRISIS (2 min)
**Scenario:** It's 07:30 AM. You're the shift supervisor. A line is running slow. What's happening?

#### Question 1: "Show me the status of all assembly lines"
**What to watch for:**
- Assistant calls `check_assembly_line_status`
- **plant-dashboard** renders with 4 line cards
- **LINE-03** is **DEGRADED** (auto-selected)
- Optional: click LINE-03 → **Inspect bottleneck** shows embedded telemetry (local UI only)
- Throughput: **14 / 24 units/hr**; bottleneck **MCH-KUKA-WELD-04**; supervisor Thomas Weber

**Why this matters:** LINE-03 is losing ~10 units/hour (~€500k/hour at €50k/vehicle).

---

#### Question 2: "What's wrong with the weld machine on LINE-03? Get me the telemetry for MCH-KUKA-WELD-04"
**What to watch for:**
- Assistant calls `get_iot_equipment_telemetry`
- Temperature **88.5°C**, vibration peak **0.45 mm**, cycle time **4200 ms** (target 3200), anomaly **0.87**
- Faults: hydraulic seal micro-leak, temperature overshoot; wear **78%**; priority **URGENT**

**Why this matters:** O-ring leak → heat → slow cycles → line stall. Needs parts now.

---

### ACT 2: FIND THE PARTS (4 min)
**Scenario:** Maintenance needs O-Ring Seals (PRT-1010) and Hydraulic Seal Kit (PRT-8808).

#### Question 3: "I need 50 units of PRT-1010 (O-Ring Seal). What are my sourcing options?"
**What to watch for:**
- Assistant calls `query_multi_plant_inventory_transfer` and/or `aggregate_external_b2b_market`
- **procurement-comparison** shows internal transfers + external quotes
- Dingolfing: 500 units, €2.00/unit, 2.5 hrs, low CO₂ — **recommended**
- Würth / Keller external are slower and ~7–8× more expensive
- Optional: select Dingolfing → set qty 50 → **Approve selection** (local confirmation only)

---

#### Question 4: "What about the Hydraulic Seal Kit (PRT-8808)? Can we get it fast?"
**What to watch for:**
- Munich stock **3** (threshold 10) — critical low
- No multi-plant transfer options
- Keller external with long lead (~6 days) — too slow for this repair
- Recommendation: use Munich stock now; reorder buffer later

---

### ACT 3: EXECUTE & REVIEW (2 min)

#### Question 5: "If we fix MCH-KUKA-WELD-04 with the O-ring seals from Dingolfing, what's the expected recovery?"
**What to watch for:**
- Assistant synthesizes: throughput 14→24 u/hr; ~3.5 hrs to recover; ~€1.75M vs ~€105 parts cost

---

## QUICK COPY-PASTE QUESTIONS

1. Show me the status of all assembly lines

2. What's wrong with the weld machine on LINE-03? Get me the telemetry for MCH-KUKA-WELD-04

3. I need 50 units of PRT-1010 (O-Ring Seal). What are my sourcing options?

4. What about the Hydraulic Seal Kit (PRT-8808)? Can we get it fast?

5. If we fix MCH-KUKA-WELD-04 with the O-ring seals from Dingolfing, what's the expected recovery?

---

## CHECKLIST

Before:
- [ ] MCP / widgets running (`npm run dev`)
- [ ] Mock fixture loaded
- [ ] Only plant-dashboard + procurement-comparison widgets present

During:
- [ ] Q1: LINE-03 red
- [ ] Q2: telemetry numbers match
- [ ] Q3: Dingolfing recommended
- [ ] Q4: constraints clear
- [ ] Q5: ROI clear
- [ ] No “please paste the tool result” loops

---

**End of Demo Script**
