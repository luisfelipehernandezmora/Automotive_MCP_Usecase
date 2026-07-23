# BMW Munich Plant Ops

NitroStack MCP demo for plant-floor diagnostics and emergency parts sourcing at the BMW Munich assembly facility.

**Intent:** a short, chat-driven demo (~10 min) — discover a line crisis, inspect machine telemetry, compare sourcing options, then summarize recovery / ROI.

## What it demonstrates

1. **Discover** — assembly line status (LINE-03 degraded)
2. **Diagnose** — IoT telemetry for `MCH-KUKA-WELD-04`
3. **Source** — internal multi-plant transfer vs external B2B quotes (PRT-1010 / PRT-8808)
4. **Review** — recovery timeline and ROI in plain language

Built with [NitroStack](https://nitrostack.ai/) and the [Model Context Protocol](https://modelcontextprotocol.io/).

## Stack (MVP)

| Layer | Contents |
|--------|----------|
| **Tools (4)** | `check_assembly_line_status`, `get_iot_equipment_telemetry`, `query_multi_plant_inventory_transfer`, `aggregate_external_b2b_market` |
| **Widgets (2)** | `plant-dashboard`, `procurement-comparison` |
| **Prompt (1)** | `bmw_munich_shift_demo` — guided Q1→Q5 walkthrough with purchase confirmation pauses |
| **Data** | `fixtures/bmw_munich_mock_database.json` |

**Design rule:** chat calls tools; widgets display results. Widget clicks are local UI only (expand / inspect / approve theater). Avoid in-widget `callTool` on this NitroStudio host — results do not sync back into chat.

## Quick start

```bash
npm install
npm run install:all   # also installs src/widgets deps
npm run dev           # MCP server + widget dev server
```

Open the project in **NitroStudio**, connect, then either:

- Run the prompt **BMW Munich morning shift demo**, or  
- Follow the questions in [`DEMO_SCRIPT.md`](./DEMO_SCRIPT.md)

Typecheck:

```bash
npx tsc --noEmit
```

## Architecture

```
src/
├── app.module.ts
├── modules/
│   ├── app/                 # system://instructions
│   ├── diagnostics/         # line status + telemetry + demo prompt
│   └── procurement/         # multi-plant + B2B sourcing tools
├── widgets/app/
│   ├── plant-dashboard/     # line cards + local telemetry inspect
│   └── procurement-comparison/  # sourcing matrix + local approve
└── fixtures/
    └── bmw_munich_mock_database.json
```

## Tools

### Diagnostics

#### `check_assembly_line_status`
Live status for one or all lines. Renders **plant-dashboard**.

| Param | Required | Description |
|--------|----------|-------------|
| `line_id` | no | `LINE-01` … `LINE-04`. Omit for all lines. |

#### `get_iot_equipment_telemetry`
Sensor / health snapshot for a machine (chat summary; no dedicated widget).

| Param | Required | Description |
|--------|----------|-------------|
| `machine_id` | yes | e.g. `MCH-KUKA-WELD-04` |

### Procurement

Both tools return a full sourcing matrix (internal transfers + external quotes when available) and render **procurement-comparison**.

#### `query_multi_plant_inventory_transfer`
| Param | Required | Description |
|--------|----------|-------------|
| `part_id` | yes | e.g. `PRT-1010` |
| `quantity` | no | Desired quantity |
| `source_plant` | no | Preferred plant |

#### `aggregate_external_b2b_market`
| Param | Required | Description |
|--------|----------|-------------|
| `part_id` | yes | e.g. `PRT-1010` |

## Widgets

### Plant dashboard
Four line cards (LINE-03 auto-selected when degraded). Click a line to expand; **Inspect bottleneck** shows embedded telemetry locally.

### Procurement comparison
Internal transfer vs external suppliers. Select an option and **Approve selection** for an in-widget confirmation (demo theater — no server order tool).

## Prompt

**`bmw_munich_shift_demo`** — single guided flow:

1. All lines → LINE-03 crisis  
2. Weld telemetry  
3. PRT-1010 sourcing → **pause for your confirmation**  
4. PRT-8808 constraints → brief confirmation  
5. Recovery / ROI in **plain text only** (no generative UI JSON)

## Demo script

Full talking points and expected numbers: [`DEMO_SCRIPT.md`](./DEMO_SCRIPT.md) (also under `.nitrostudio/`).

Manual questions:

1. Show me the status of all assembly lines  
2. What's wrong with the weld machine on LINE-03? Get me the telemetry for MCH-KUKA-WELD-04  
3. I need 50 units of PRT-1010 (O-Ring Seal). What are my sourcing options?  
4. What about the Hydraulic Seal Kit (PRT-8808)? Can we get it fast?  
5. If we fix MCH-KUKA-WELD-04 with the O-ring seals from Dingolfing, what's the expected recovery?

## Fixture data

`fixtures/bmw_munich_mock_database.json` includes:

- `ASSEMBLY_LINE_STATUS` — 4 lines  
- `MACHINE_HEALTH` / `IOT_TELEMETRY` — weld/stamp/paint equipment  
- `INVENTORY` / `MULTI_PLANT_INVENTORY` / `EXTERNAL_MARKET` — parts & suppliers  
- `EMERGENCY_PARTS` — line-keyed spares (available for future use)

## Scripts

| Script | Purpose |
|--------|---------|
| `npm run dev` | Dev MCP + widgets |
| `npm run build` | Production build |
| `npm start` | Build then start |
| `npm run install:all` | Install root + widgets packages |

## Notes for NitroStudio

- Prefer MCP tools + NitroStack widgets. Do not emit `{"op":"add","path":"/root"...}` Card/UI patches — that is host generative UI, not this app’s widgets.  
- After code changes, restart the MCP connection so tools/prompts reload.

## License

See [LICENSE](./LICENSE).

---

**Built with [NitroStack](https://nitrostack.ai/) · Demo target: BMW Munich plant ops**
