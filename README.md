# Automotive Plant Ops

A study project that showcases a simple [Model Context Protocol (MCP)](https://modelcontextprotocol.io/) demo for industrial operations — plant diagnostics and emergency parts sourcing — built with [NitroStack](https://nitrostack.ai/).

The scenario is a fictional Automotive Plant assembly morning: a degraded line, IoT telemetry on a weld robot, comparison of internal plant transfers vs external suppliers, then a plain-language recovery summary. The goal is to illustrate how MCP tools and widgets can support industry-style workflows in a chat interface.

Fixture data is simulated for demonstration only.

## Scenario overview

1. **Line status** — four assembly lines (LINE-03 degraded)
2. **Telemetry** — `MCH-KUKA-WELD-04` temperature, vibration, cycle time, anomaly score
3. **Sourcing** — multi-plant transfer vs B2B quotes (PRT-1010 / PRT-8808)
4. **Review** — recovery timeline and cost impact in plain text

## Project scope

| Layer | Contents |
|--------|----------|
| **Tools (4)** | `check_assembly_line_status`, `get_iot_equipment_telemetry`, `query_multi_plant_inventory_transfer`, `aggregate_external_b2b_market` |
| **Widgets (2)** | `plant-dashboard`, `procurement-comparison` |
| **Prompt (1)** | `automotive_plant_shift_demo` — guided Q1→Q5 flow with confirmation pauses |
| **Data** | `fixtures/automotive_plant_mock_database.json` (simulated) |

**Interaction model:** the chat assistant calls MCP tools; NitroStack widgets render structured results. In-widget clicks are local UI only (expand, inspect, confirm). On this NitroStudio host, in-widget `callTool` results are not reliably synced into chat, so the demo keeps tool execution chat-driven.

## Quick start

```bash
npm install
npm run install:all   # includes src/widgets dependencies
npm run dev
```

Connect the project in **NitroStudio**, then run the prompt **Automotive Plant morning shift demo**, or follow [`DEMO_SCRIPT.md`](./DEMO_SCRIPT.md).

```bash
npx tsc --noEmit
```

## Architecture

```
src/
├── app.module.ts
├── modules/
│   ├── app/                 # system instructions
│   ├── diagnostics/         # line status, telemetry, demo prompt
│   └── procurement/         # multi-plant and B2B sourcing tools
├── widgets/app/
│   ├── plant-dashboard/
│   └── procurement-comparison/
└── fixtures/
    └── automotive_plant_mock_database.json
```

## Tools

### Diagnostics

**`check_assembly_line_status`** — status for one line or all lines; renders **plant-dashboard**.  
Optional `line_id`: `LINE-01` … `LINE-04`.

**`get_iot_equipment_telemetry`** — sensor and health summary for a machine.  
Required `machine_id`, e.g. `MCH-KUKA-WELD-04`.

### Procurement

Both tools return a sourcing matrix (internal transfers and external quotes when available) and render **procurement-comparison**.

**`query_multi_plant_inventory_transfer`** — `part_id` (optional `quantity`, `source_plant`).  
**`aggregate_external_b2b_market`** — `part_id`.

## Widgets

**Plant dashboard** — line cards with status and throughput; select a line and inspect bottleneck telemetry locally.  
**Procurement comparison** — internal vs external options; select a source and confirm for an in-widget acknowledgement (demo confirmation, not a live ERP order).

## Prompt

**`automotive_plant_shift_demo`**

1. Assembly line overview → LINE-03 issue  
2. Weld machine telemetry  
3. PRT-1010 sourcing → pause for confirmation  
4. PRT-8808 constraints → brief confirmation  
5. Recovery summary in **plain text** (no generative UI JSON)

## Demo script

Walkthrough and expected values: [`DEMO_SCRIPT.md`](./DEMO_SCRIPT.md).

1. Show me the status of all assembly lines  
2. What's wrong with the weld machine on LINE-03? Get me the telemetry for MCH-KUKA-WELD-04  
3. I need 50 units of PRT-1010 (O-Ring Seal). What are my sourcing options?  
4. What about the Hydraulic Seal Kit (PRT-8808)? Can we get it fast?  
5. If we fix MCH-KUKA-WELD-04 with the O-ring seals from Dingolfing, what's the expected recovery?

## Simulated data

`fixtures/automotive_plant_mock_database.json` includes assembly lines, machine health, IoT telemetry, inventory, multi-plant stock, external market quotes, and emergency parts.

## Scripts

| Script | Purpose |
|--------|---------|
| `npm run dev` | MCP server and widget dev server |
| `npm run build` | Production build |
| `npm start` | Build then start |
| `npm run install:all` | Install root and widget packages |

## NitroStudio notes

Prefer MCP tools and the project widgets. If the model emits `{"op":"add","path":"/root"...}` Card/UI patches, that is host generative UI — restart the MCP connection and continue with tools/widgets. Reload after code changes.

## License

See [LICENSE](./LICENSE).

---

Study project built with [NitroStack](https://nitrostack.ai/) to demonstrate MCP in an industrial-style scenario.
