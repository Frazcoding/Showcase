# CEA greenhouse dashboard design

Date: 2026-12-21
Status: design and implementation plan approved by Fraser on 2026-12-21
Execution: subagent-driven; GitHub and kDrive writes authorized after path verification
Publication: GitHub main push and merge requested by Fraser on 2026-12-21
Blocker: no executable checkout is available in the current Work environment; no product code has started
Repository baseline: Frazcoding/Showcase commit 11106149362fe6fdb3a3ef48357d054be2847fd5

## 1. Intent

Build a private decision dashboard for Fraser's own CEA greenhouse design and investment decisions. The centre is an interactive MEP block diagram with a toggle to an illustrative 3D section. Surrounding it are scenario controls, what-if inputs, KPI actuals, targets or benchmarks, gaps, downsides and evidence quality.

The dashboard must expose the model and its limitations. It must not turn placeholders, cloud proxies or illustrative geometry into apparent supplier quotes, measured performance or construction documents.

## 2. Decisions made

- Primary user: Fraser, for design and investment decisions, not a public investor site or live operations console.
- Scenarios: a selectable list, not a hard-coded baseline.
- Centre: interactive block diagram plus a 3D toggle with selectable MEP layers.
- 3D scope: an illustrative 20 x 30 m, 600 m2 section, not the whole facility.
- Capex: no capex cap. Show actual values without a pass/fail badge.
- Area: no active area cap. Show actual area without a pass/fail badge.
- Payback price: evaluate both payback targets at the selected scenario sale price, not at the lender or evidence price.
- Payback measures: test both project simple payback, real pre-tax, and equity payback against the 10-year target. Keep their different bases explicit; the shared threshold does not make them equivalent.
- Active finance target: DSCR >= 1.25. Retain DSCR 1.30 and the 5 ha limit as superseded target history, not active constraints.
- Implementation: SvelteKit frontend with a live Python API running the actual physics and finance models.
- Input profiles: support both ERA5 open data with grid proxy and desktop real API inputs, always clearly labelled. A derived run inherits the active scenario profile unless Fraser explicitly changes it.
- Source synchronisation: synchronise GitHub and kDrive explicitly. Neither side may silently overwrite the other.
- Deployment boundary: local only or a private authenticated host. Public deployment is not authorised.
- Many inputs should be interactive what-if controls, including the scenario sale price used for payback.

## 3. Builder-check resolutions

The builder check identified four decisions that only Fraser could settle. His answers are recorded in section 2. It also identified two technical gaps, now closed in this design:

- Integrated finance reruns require the cash-flow entries in `viable_lit.json`, because `plan.json` alone does not contain them.
- Finance scheme and price mode must be explicit so a what-if cannot silently switch lender assumptions or hold contradictory price inputs.

No important builder questions remain open. Detailed libraries, schemas, measured limits and test tolerances are left to the implementation plan.

## 4. Goals, non-goals and anti-goals

### Goals

- Run the existing Python physics, staffing and finance models through a controlled API.
- Show one active saved or derived scenario at a time, with a separate comparison view.
- Show actual, target or benchmark, gap, downside and evidence class for every supported KPI.
- Keep deterministic finance what-if separate from slower physics and Monte Carlo runs.
- Provide an interactive SVG MEP diagram and a procedural Three.js 20 x 30 m section with layer toggles.
- Make every result traceable to a run ID, model commit, input hashes, input profile and cache state.
- Work locally first, with a later private authenticated deployment option.

### Non-goals

- Public marketing or investor deployment.
- Live facility telemetry or control.
- Construction-ready CAD, pipe routing, equipment dimensions or safety design.
- Replacing or reimplementing the Python physics and finance maths in JavaScript.
- Automatic supplier-quote collection or unattended web scraping.
- Multi-user collaboration, comments, sharing or public scenario links in the first version.
- An overall investment recommendation.

### Anti-goals

- A green overall badge based only on the existing `viable: true` finance flag.
- Silent resolution of conflicting targets or input profiles.
- Mixing values from different run IDs in one KPI screen.
- Presenting the 20 x 20 m thesis viewer as the current 8 ha design.
- Presenting rejected BP20 sources as citable evidence.
- Fake live flows, temperatures or equipment sizes in the 3D view.

## 5. Current state and evidence limits

- The more complete integrated model is under [`cea-glasshouse-plan/lca/`](https://github.com/Frazcoding/Showcase/tree/11106149362fe6fdb3a3ef48357d054be2847fd5/cea-glasshouse-plan/lca). [`bplan_viable.py`](https://github.com/Frazcoding/Showcase/blob/11106149362fe6fdb3a3ef48357d054be2847fd5/cea-glasshouse-plan/lca/bplan_viable.py) runs the physics chain; [`bplan_plan.py`](https://github.com/Frazcoding/Showcase/blob/11106149362fe6fdb3a3ef48357d054be2847fd5/cea-glasshouse-plan/lca/bplan_plan.py) adds staffing, lender sizing, finance, Monte Carlo and targets; [`finance.py`](https://github.com/Frazcoding/Showcase/blob/11106149362fe6fdb3a3ef48357d054be2847fd5/cea-glasshouse-plan/lca/finance.py) contains the deterministic nominal post-tax finance model.
- The existing [Evidence dashboard](https://github.com/Frazcoding/Showcase/tree/11106149362fe6fdb3a3ef48357d054be2847fd5/BEng-CEA-Heatpump/dashboard) is local and read-only. Its export does not include the integrated `plan.json`.
- The existing [3D viewer](https://github.com/Frazcoding/Showcase/blob/11106149362fe6fdb3a3ef48357d054be2847fd5/cea-glasshouse-plan/viewer.html) and [asset script](https://github.com/Frazcoding/Showcase/blob/11106149362fe6fdb3a3ef48357d054be2847fd5/cea-glasshouse-plan/create_greenhouse_asset.py) describe a 20 x 20 m Chelmsford tomato/R717 pilot. The [Blender workflow](https://github.com/Frazcoding/Showcase/blob/11106149362fe6fdb3a3ef48357d054be2847fd5/cea-glasshouse-plan/BLENDER_WORKFLOW.md) says roof pitch, crop rows, compressor shapes and pipe routing are illustrative. The referenced GLB is ignored by [`.gitignore`](https://github.com/Frazcoding/Showcase/blob/11106149362fe6fdb3a3ef48357d054be2847fd5/cea-glasshouse-plan/.gitignore) and is absent from the repository.
- [`CONSTRAINTS.md`](https://github.com/Frazcoding/Showcase/blob/11106149362fe6fdb3a3ef48357d054be2847fd5/cea-glasshouse-plan/lca/CONSTRAINTS.md) contains 21 constraints, some derived, some placeholders and some not fully modelled.
- [`HANDOFF.md`](https://github.com/Frazcoding/Showcase/blob/11106149362fe6fdb3a3ef48357d054be2847fd5/cea-glasshouse-plan/lca/HANDOFF.md) records that BP20 component-cost and liquid-CO2 documents are not citable, no supplier quotes have been received, the approximately 1p/kg LCOP rerun discrepancy remains open, and the integrated plan remains grid-backed despite the later zero-grid preference.
- The saved [`plan.json`](https://github.com/Frazcoding/Showcase/blob/11106149362fe6fdb3a3ef48357d054be2847fd5/cea-glasshouse-plan/lca/results/bplan/plan.json) contains Python non-finite numeric output such as Infinity. It is not strict JSON until sanitised.
- No measured facility dataset was found. “Current” in the UI means the active model scenario, never measured operation.

## 6. Approaches considered

| Approach | Benefit | Tradeoff | Decision |
|---|---|---|---|
| Extend the existing Evidence app with custom SVG/Three.js and precomputed tables | Fastest reuse of pages and CSV/DuckDB flow | Complex finance and arbitrary physics what-if remain limited; custom interactivity may fight Evidence | Rejected |
| New SvelteKit app with a verified TypeScript finance kernel and precomputed physics | Fast deterministic finance what-if and static private hosting | Duplicates finance maths and cannot provide arbitrary physics what-if without a backend | Rejected |
| SvelteKit app with a live Python API | Actual physics and finance what-if; one calculation engine | Requires isolated workers, job handling, caching, input credentials and authenticated hosting | Selected by Fraser |

The selected approach is larger because the model adapter and reproducibility work are substantial. The UI must not hide that cost by approximating model results in the browser.

## 7. User experience

```text
Scenario selector | input-profile badge | target-version selector | run status
What-if inputs    | MEP block diagram / 3D section toggle       | KPI actual and target cards
Selected node     | layer controls and illustrative-section note | gap, downside and evidence
Monthly yield and energy charts | constraint ledger | scenario comparison | evidence drawer
```

- One active scenario at a time. Saved scenarios are read-only. A what-if creates a derived run and never overwrites the saved source.
- The comparison table is a separate view and uses explicit run IDs.
- While a newer run is pending or failed, the last complete result remains visible with a stale or error label. Partial results never update individual cards.
- Each KPI card shows: actual value and unit; target or benchmark and its version; signed gap and direction; downside or uncertainty where available; evidence class; source link; run ID.
- Capex and area have no target badges. Project simple payback and equity payback each have a 10-year target at the selected scenario sale price, with their real/pre-tax and nominal/post-tax bases labelled.
- CO2 is split into carbon intensity, enrichment demand and enrichment cost. These are not interchangeable.
- The existing finance `viable` flag is shown only as “model finance flag”, with its definition. A separate constraint ledger shows pass, fail, info, conflicted and not-evaluated states.
- Charts use units on axes, black text and legends below the plot, following the existing project visual standard. Colour is not the only status indicator.

## 8. Scenario, target and evidence registries

### Scenario registry

A versioned exporter creates stable scenario records from `plan.json`, `viable_lit.json`, `lit_open.json`, `finance.json` and, when explicitly selected, `energy_options.json`. Array position is not a scenario ID.

The integrated `plan.json` does not contain the original cash-flow entry needed to rebuild `finance.Project`. The exporter must therefore join each integrated design to its canonical row in `viable_lit.json` by the sorted design key. If that join fails, the scenario is view-only and finance what-if is disabled with an explicit reason.

Each record contains:

- Stable ID generated from crop, product, site and canonical design inputs.
- Label, source file, source commit and source JSON path.
- Canonical design inputs and input profile.
- Physics summary, cash-flow entry, monthly harvest share and finance results.
- Source finance scheme and price mode.
- Evidence references and verification status.
- Saved, superseded or rejected status.

Initial saved scenarios include the integrated 8 ha cucumber pick and the 2.9 ha lit case. The 8 ha acceptance fixture resolves `pick` by crop, product and area, then finds the matching entry in `designs`; at the pinned commit it is `designs[2]`.

Key pinned 8 ha fixture values from [`plan.json`](https://github.com/Frazcoding/Showcase/blob/11106149362fe6fdb3a3ef48357d054be2847fd5/cea-glasshouse-plan/lca/results/bplan/plan.json):

| Field | Value |
|---|---:|
| `physics.Y` | 89.1460895721 kg/m2/yr |
| `physics.kg_yr` | 7,131,687.1729 kg/yr |
| `physics.capex` | £28,751,029.3264 |
| `physics.lcop8` | £1.1115993112/kg |
| `physics.carbon` | 0.4106448874 kgCO2e/kg |
| `physics.month_min_ratio` | 0.3585514046 |
| `price` and `finance.central.price` | £1.4742432679/kg |
| `finance.central.project_payback_real` | 7.0424370170 years |
| `finance.central.equity_payback` | 4.8242156910 years |
| `finance.central.min_dscr` | 1.5199975135 |
| `finance.monte_carlo.p_dscr_below_1.25` | 0.474 |

### Target registry

Targets are versioned separately from model results. Changing a target triggers re-evaluation, not a physics rerun.

Each target records metric, direction, threshold, unit, applies-to scenario class, source, effective date, status and supersession. Status values include active, user-overridden, conflicted, derived, placeholder and retired.

The active target version uses DSCR >= 1.25, no capex cap, no area cap, and 10-year targets for both project simple payback and equity payback at the selected scenario sale price. DSCR 1.30 and area <= 5 ha remain visible as superseded history. The original downside definition and the later lender-case yield stress remain separate entries rather than being merged.

### Evidence registry

Evidence classes are supplier quote, sourced published benchmark, model placeholder or estimate, and rejected or superseded source. A separate origin field records user decision, model output or measured data so a user-selected price is not mislabeled as a supplier quote.

Every KPI links to its input-register rows and exact source document. Rejected BP20 documents appear only in the evidence audit and cannot be selected as benchmarks. Missing supplier quotes display “no supplier quote”, not an inferred supplier number.

### Source synchronisation

The application source is proposed for `cea-glasshouse-plan/dashboard/` in GitHub, with an explicit mirror in the agreed kDrive Code location. The exact kDrive path is checked and recorded during implementation rather than guessed.

Each export or import writes a sync manifest containing the GitHub commit, file SHA-256 hashes, kDrive file IDs and hashes, timestamp, direction and operator. Hash mismatches block the affected scenario and show a conflict state. Neither GitHub nor kDrive wins automatically.

Synchronisation is an explicit reviewed operation, not background bidirectional syncing. Virtual environments, caches, secrets, job results and large regenerable assets are excluded. Before live model runs, the pinned GitHub baseline and the kDrive copies of the required model inputs are hash-checked. The approved design document is added to `docs/superpowers/specs/2026-12-21-cea-greenhouse-dashboard-design.md` and included in the same explicit sync process.

## 9. KPI and constraint coverage

| KPI group | Actuals | Target or comparison | Required caution |
|---|---|---|---|
| Yield and production | kg/m2/yr, kg/yr, monthly harvest | Derived floor and sourced ceiling where available | Model yield is not measured yield |
| Year-round supply | Minimum monthly output ratio, winter share | Versioned monthly-ratio target | 8 ha fixture is below the documented 0.60 floor |
| Carbon | kgCO2e/kg, dose-counted value | Versioned carbon ceiling | System boundary and CO2-dose treatment shown |
| CO2 enrichment | kg/m2/yr, t/yr, £/kg, £/yr | Registered supplier or published benchmark | By-product £0.06/kg is a placeholder; bulk £0.25/kg is a user decision |
| Cost and price | Cash opex £/kg, LCOP8, sale price, margin | Model-derived threshold or registered benchmark | Keep LCOP, cash opex and sale price distinct |
| Payback | Project simple and equity payback at selected price | 10 years for each, with calculation basis shown | Never substitute lender price or treat the measures as equivalent |
| Finance | Capex, area, debt, equity need, IRR, NPV, min DSCR | Active DSCR >= 1.25 and versioned equity hurdle | Capex and area actual only; hurdle placeholders labelled |
| Energy | Heat and electricity kWh/m2/yr, import peak, LED kW | Renewable share and grid preferences where evaluated | Cloud grid proxy is labelled |
| Plant | Heat-pump kWth, store kWh, unmet hours | Heat-security constraints | 48 h failure cover is not evaluated unless the model returns it |
| Water | On-site share, demand and rain capture | On-site water aim | Modelled balance only |
| Risk | Monte Carlo percentiles and breach probabilities | Versioned risk appetite | Placeholder ranges and fixed seed shown |

The constraint ledger covers all 21 documented constraints, including not-evaluated rows. It does not infer a pass from missing data.

## 10. MEP diagram and 3D section

### Interactive block diagram

The SVG diagram represents the active full-facility scenario. Layers are envelope and crop, heating pipework, heat pump and refrigerant, thermal storage, electricity and wind/grid, LEDs, CO2, water and irrigation, controls and packhouse.

Selecting a node highlights its related KPI cards and 3D layer. Node detail shows full-facility actuals, units, evidence and source links. Flow animation is used only for direction, not invented telemetry.

### Procedural 3D section

The 3D view is generated from a versioned layout specification, not from the absent thesis GLB. It shows a 20 x 30 m, 600 m2 representative section with selectable structure, envelope, crop rows, heating pipes, plant room, heat pump, store, electrical/LED, CO2, water and controls layers.

The section is labelled “illustrative, not construction-ready”. Equipment and pipe dimensions are not scaled claims about the 8 ha facility. Full-facility KPIs remain beside the view. Top, front and orbit cameras, keyboard-accessible layer controls and a 2D fallback are required.

Dependencies and fonts are bundled locally. The existing viewer's Google Fonts and jsDelivr dependencies are not copied.

## 11. Architecture

```mermaid
flowchart TD
  user["Fraser"] --> web["SvelteKit frontend"]
  web --> api["Class-based Python API"]
  api --> registry["Scenario, target and evidence registries"]
  api --> jobs["Job manager and content cache"]
  jobs --> finance["Finance worker"]
  jobs --> physics["Isolated physics worker"]
  jobs --> risk["Monte Carlo worker"]
  finance --> models["Existing Python models"]
  physics --> models
  risk --> models
  models --> data["Pinned inputs and saved results"]
  jobs --> store["Run metadata and strict JSON results"]
  api --> store
  web --> store["Results by run ID"]
```

The browser never calculates physics or finance. Every displayed result carries a run ID tied to model code, input data and cache state.

### API resources

| Resource | Purpose |
|---|---|
| `GET /api/v1/scenarios` | List saved scenarios and verification status |
| `GET /api/v1/scenarios/{id}` | Get one canonical saved scenario |
| `GET /api/v1/targets` | List target versions and conflicts |
| `GET /api/v1/evidence` | List evidence and rejected sources |
| `POST /api/v1/runs/finance` | Deterministic finance what-if from an existing physics entry |
| `POST /api/v1/runs/physics` | Full physics, cash-flow, staffing and deterministic finance run |
| `POST /api/v1/runs/monte-carlo` | Separate seeded risk run on an existing integrated entry |
| `GET /api/v1/jobs/{id}` | Queue, running, complete, failed or cancelled state |
| `DELETE /api/v1/jobs/{id}` | Cancel a job that has not started, or request worker termination |
| `GET /api/v1/results/{run_id}` | Strict JSON actuals and provenance |
| `GET /api/v1/results/{run_id}/evaluation` | Target gaps for a selected target version |

### Run behaviour

- Finance controls are debounced and executed in a dedicated worker. Physics and Monte Carlo always use the job queue.
- Price mode is explicit: absolute scenario sale price or parity undercut. The two are linked derived values, not independent inputs that can contradict each other.
- Input profile is explicit: `cloud-era5-proxy` or `desktop-real-api`. A derived run inherits the saved scenario profile unless Fraser changes it. Cross-profile comparisons carry a mixed-profile warning and are never treated as like-for-like verification.
- Finance scheme is explicit. A saved scenario keeps its source scheme; a derived run defaults to that scheme and offers registered alternatives, including the integrated lender-sized senior-debt scheme and the vendor central scheme. Changing scheme creates a new derived run. Lender-sized debt recalculates using the existing `LenderSizing` behaviour at the selected price and lender stress.
- Finance stress multipliers scale cash-flow lines only. They do not change physics KPIs. The UI shows base physics yield alongside any stressed finance yield and labels the distinction.
- The initial allowlist covers scenario sale price, parity undercut, yield/capex/power/CO2/labour stresses, debt rate, tenor, advance, grace and gearing, plus validated physics inputs for site, crop, product, area, glazing, PPFD, hours, DLI, interlighting, pipe density, CO2 route, wind route, turbine count, PPA price, grid mode and heat source.
- Unknown fields, arbitrary paths, shell commands and out-of-range values are rejected. Ranges come from the model and are recorded in the API schema.
- A physics run passes its new cash-flow entry through staffing and deterministic finance before publication. Finance KPIs never remain silently based on the old physics.
- Monte Carlo does not run on every price keystroke. It runs on demand with a recorded seed and capped draw count.
- The UI keeps one coherent result set per run ID and labels it stale while a replacement is pending.

### Model adapter requirements

- Do not call `Study.run_one` for API runs because it reads and writes shared `viable_lit.json`.
- Use a class-based adapter around `CapturePoint` or `Y.Point`, construct the integrated row in memory, then call the existing staffing and finance classes.
- Refactor `bplan_plan.Design` into reusable in-memory services for project construction, deterministic finance, targets and risk. Do not call its current `finance()` method for a finance-only request because that method also runs Monte Carlo. The refactor must preserve the existing calculations rather than duplicate them in the API.
- Initialise track, weather and grid settings before model imports in each isolated worker. The current modules use import-time global state.
- Use per-job cache directories or locked content-addressed caches. Record clean-cache versus warm-cache state and LP warm-start use.
- Set worker count from measured memory. The existing sweep code reports approximately 1.5 GB per LP and defaults to one worker.
- Apply queue, runtime and result-size limits. Measure actual runtimes before fixing production timeouts.
- Convert Infinity, -Infinity and NaN to JSON null and add an `unavailable` reason. Never send raw Python JSON to the browser.

### Cache and result record

The cache key hashes canonical request inputs, model commit, input-file hashes, package lock hash, input profile and cache mode. SQLite stores job metadata; immutable result files store strict JSON.

Each result includes the input echo, warnings, monthly series, annual KPIs, cash flows, deterministic finance, evidence references, model and data hashes, runtime, cache state and run ID. Secrets and raw third-party documents are never returned.

## 12. Verification and acceptance

### Model and API

- Run the existing targeted tests and record each command and exit status. `test_costing` and `test_bp19` are recorded PASS; `test_fast` has a known ERA5-related `thesis_air` failure and must not be reported as passing.
- Add golden-master tests for the pinned 8 ha integrated fixture and 2.9 ha lit fixture. Resolve scenarios by stable identity, not array index.
- Maintain separate verification evidence for `cloud-era5-proxy` and `desktop-real-api`. Never use one profile's reference values to certify the other.
- Deterministic finance reruns must match saved values within tolerances recorded before frontend connection. Any unexplained discrepancy blocks the affected KPI.
- Run clean-cache and warm-cache comparisons for the open approximately 1p/kg LCOP discrepancy. Do not claim it is fixed without evidence.
- Test strict JSON sanitisation, input validation, authentication, queue limits, cancellation, cache hits, stale-result handling and worker isolation.
- Verify that API runs do not modify saved source result files.
- Test sync-manifest hash mismatches, excluded files and conflict blocking for both GitHub-to-kDrive and kDrive-to-GitHub operations.

### Frontend and 3D

- Run the Svelte/TypeScript typecheck, unit tests and production build.
- Test KPI gap direction, target-version changes, unavailable values, scenario selection, finance what-if, physics jobs, Monte Carlo and failure recovery.
- Use Playwright for end-to-end scenario selection, run submission, stale labels, 2D/3D toggle, every layer toggle, keyboard operation and narrow-screen layout.
- Visually inspect top, front and orbit 3D views and chart screenshots for clipping, legibility, units and legends below plots.
- Test the no-WebGL fallback and confirm that no external CDN or font request occurs.

### Release gate

A verification report records commit, input hashes, commands, exit statuses, known failures and unverified KPIs. Local release requires the targeted checks to pass or Fraser to accept a specifically listed failure. Private deployment additionally requires authentication, secret scanning, dependency review, HTTPS, backup and restore checks. No public deployment.

## 13. Deployment

Local development binds only to loopback. Saved scenarios can be served without running physics, but live endpoints report unavailable until the required Python dependencies and input profile are verified.

The first implementation target is local. A later private host must be in Europe where practical, consistent with the saved [De-Americanis preference](knowledge://knowledge/de-americanis/KNOWLEDGE.md), and must place both frontend and API behind authenticated access. Provider selection and cost are a separate deployment decision after local verification; no provider is assumed here.

Secrets stay in environment variables or a secret manager, never in the frontend, scenario registry, logs or chat. Remote deployment is not authorised by this design alone.

## 14. Delivery order and size

This is a full project with four substantial workstreams: model adapter and jobs, registries and KPI evaluation, interactive 2D/3D frontend, and verification/deployment.

| Phase | Deliverable | Exit condition |
|---|---|---|
| 1 | Local vertical slice: saved 8 ha scenario, finance price what-if, SVG diagram and KPI cards | Golden-fixture and API contract checks pass |
| 2 | Isolated physics jobs, scenario registry, target ledger, evidence drawer and sync manifest | Clean-run provenance, source-file immutability and hash-conflict blocking proven |
| 3 | Procedural 20 x 30 m 3D section, monthly charts and comparison view | Build, end-to-end and visual checks pass |
| 4 | Monte Carlo on demand, risk views and accessibility hardening | Seeded reproducibility and browser checks pass |
| 5 | Private authenticated deployment option | Separate host approval and security verification |

The largest risks are model reproducibility and input provenance, not the KPI cards. The 3D section is deliberately procedural to avoid dependence on missing binary assets.

## 15. Builder calls and matters left to the builder

Proposed calls, open to correction during design approval:

- One active scenario with a separate comparison table.
- Separate carbon intensity, enrichment demand and enrichment cost cards.
- Procedural Three.js geometry rather than a new Blender dependency.
- FastAPI with class-based routers and services, SvelteKit with TypeScript, SVG for the block diagram and Three.js for 3D.
- Application source under `cea-glasshouse-plan/dashboard/`, with explicit hash-checked kDrive synchronisation rather than automatic dual writes.
- SQLite job metadata plus immutable strict JSON results; no custom-scenario database in the first version.
- Derived what-if runs can be pinned for session comparison and exported as JSON, but cannot overwrite saved scenarios.
- Local first; private provider selection deferred until after local verification.

Left to the builder after design approval: exact component and chart libraries, file layout within the approved directory, CSS tokens, detailed request schemas, measured queue limits, cache eviction, test tolerances based on baseline runs, the verified kDrive mirror path, and deployment provider documentation. Versions are pinned from current documentation during implementation rather than guessed here.

## 16. Saved workflow applied

The design follows the saved [engineering workflow](knowledge://knowledge/tools-and-workflows/KNOWLEDGE.md): verify the maths before frontend connection and combine visualisation, time series, variable inputs and KPIs. Repository guidance requires class-based code, minimal comments, explicit units, legends below graphs and visual inspection; see [`AGENTS.md`](https://github.com/Frazcoding/Showcase/blob/11106149362fe6fdb3a3ef48357d054be2847fd5/cea-glasshouse-plan/AGENTS.md).
