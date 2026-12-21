# CEA Greenhouse Dashboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a private local-first CEA greenhouse decision dashboard that runs the existing Python physics and finance models, with one coherent active scenario, an interactive MEP centre view, KPI targets and gaps, explicit evidence limits, and reproducible derived runs.

**Architecture:** A SvelteKit frontend calls a class-based FastAPI service. Saved scenarios come from a strict, hash-checked exporter; deterministic finance, full physics and Monte Carlo run in separate isolated workers, with SQLite job metadata and immutable strict JSON results. The centre view is an interactive SVG block diagram with a procedural Three.js 20 x 30 m illustrative section, not the absent thesis GLB.

**Tech Stack:** SvelteKit, TypeScript, Svelte, SVG, Three.js, Apache ECharts, Vitest, Playwright, FastAPI, Pydantic, Uvicorn, existing NumPy/SciPy/linopy model stack, SQLite, uv, pnpm.

**Spec:** `docs/superpowers/specs/2026-12-21-cea-greenhouse-dashboard-design.md`

## Global Constraints

- Repository baseline is `Frazcoding/Showcase` commit `11106149362fe6fdb3a3ef48357d054be2847fd5`. Resolve every scenario by stable identity, never array position.
- Application source goes under `cea-glasshouse-plan/dashboard/`. This plan goes at `docs/superpowers/plans/2026-12-21-cea-greenhouse-dashboard.md`; the approved design goes at `docs/superpowers/specs/2026-12-21-cea-greenhouse-dashboard-design.md`.
- Command working directories are explicit: dashboard/API command blocks start in `cea-glasshouse-plan/dashboard`, frontend blocks start in `cea-glasshouse-plan/dashboard/frontend`, and any block starting at repository root or in `lca` says so.
- Local development binds only to loopback. Public deployment is prohibited. Private authenticated European hosting requires a later provider, cost and deployment approval.
- Saved scenarios are read-only. Derived runs never overwrite them. One active result is shown at a time; comparison is a separate view using explicit run IDs.
- The browser never calculates physics or finance. Do not call `bplan_viable.Study.run_one` for API runs. Do not call the current `bplan_plan.Design.finance()` for finance-only requests because it also runs Monte Carlo.
- Initialise track, weather, grid and cache settings before model imports in every worker. Current modules use import-time global state.
- Input profiles are exactly `cloud-era5-proxy` and `desktop-real-api` for runnable scenarios. `unverified` is permitted only on a view-only saved record. Derived runs inherit the source profile; changing profile requires a physics run. Cross-profile comparisons carry a mixed-profile warning and are not like-for-like verification.
- Strict profile mode must not silently fall back between the Open-Meteo archive and ERA5 S3, or between real grid APIs and the grid proxy. Cache entries must be profile-scoped and carry provenance.
- API responses and exports exclude secrets and raw third-party documents. Secrets stay in environment variables or an approved secret manager.
- Active targets are DSCR >= 1.25 and <= 10 years for both project simple payback, real pre-tax, and equity payback, nominal post-tax, at the selected scenario sale price. There is no active capex cap or area cap. DSCR 1.30 and area <= 5 ha remain superseded history.
- Finance scheme and price mode are explicit. Absolute price and parity undercut are linked representations, not independent contradictory inputs. Finance stress multipliers affect cash-flow lines only, never physics KPIs.
- Monte Carlo runs only on demand with a recorded seed and capped draws. It never runs on a price keystroke or inside a finance-only request.
- API output is strict JSON. Convert Infinity, -Infinity and NaN to null and record an explicit unavailable reason. Never emit raw Python JSON with non-finite values.
- Every result carries run ID, model commit, input hashes, package lock hash, input profile, cache state, LP warm-start state, runtime and warnings. Partial results never update individual KPI cards.
- Source synchronisation is an explicit reviewed operation using SHA-256 manifests. Neither GitHub nor kDrive wins automatically. Hash mismatches block affected scenarios. The exact kDrive mirror path must be verified and recorded before any write.
- No supplier quote may be inferred. Rejected BP20 cost and CO2 documents remain audit-only. The approximately 1p/kg LCOP rerun discrepancy remains open until clean-cache and warm-cache evidence resolves it.
- Existing recorded status is `test_costing` PASS, `test_bp19` PASS, and `test_fast` FAIL with the known ERA5-related `thesis_air` failure. Never report `test_fast` as passing without a new passing run.
- Follow repository guidance: class-based code, minimal high-signal comments, explicit units, pure black chart text, legends below plots, and genuine visual inspection of rendered charts and 3D views.
- Bundle all frontend assets locally. Use a system font stack in the first version. Do not copy the old viewer's Google Fonts or jsDelivr dependencies.
- Pin dependency versions from current documentation and the existing model requirements during implementation. Do not guess versions in code. Commit uv and pnpm lockfiles and do not upgrade existing model dependencies silently.
- Planning choice: finance controls debounce for 400 ms. Physics and Monte Carlo always require explicit submission.
- Every task ends with its targeted checks and a local commit. GitHub pushes and kDrive writes require separate explicit authorization; local commits do not authorize remote writes. Any unexplained golden-master, source-immutability, profile or hash-conflict failure blocks the affected scenario rather than being hidden in the UI.
- Until the required GitHub and kDrive source locations and hashes are verified, saved scenarios remain readable but live derivation is disabled. Disabling remote writes does not disable the read-only source check.
- `energy_options.json` remains excluded unless Fraser explicitly selects it. Any later export uses the same identity, profile, evidence and hash gates; no energy-option scenario is inferred in the initial release.

## Review Focus

1. Non-finite values, missing cash-flow entries and failed `plan.json` to `viable_lit.json` joins must produce null plus a reason or a view-only scenario, never a fabricated KPI. Pinned by Tasks 2, 5, 7, 8, 12 and 17.
2. Silent weather or grid fallback, shared cache files and mixed-profile comparisons must not contaminate or mislabel results. Pinned by Tasks 3, 12, 13 and 14.
3. Finance what-if must not run Monte Carlo, alter physics, mix lender and selected-price bases, or apply senior-debt-only fields to an incompatible scheme. Pinned by Tasks 4, 5, 8, 9 and 17.
4. Import-time globals, shared result files, LP warm starts and worker concurrency must not change saved sources or make runs irreproducible. Pinned by Tasks 3, 4, 8, 12 and 17.
5. The UI must not mix run IDs, turn stale or partial data into apparent current data, or present placeholders and illustrative geometry as supplier, measured or construction evidence. Pinned by Tasks 9, 10, 11, 13, 14, 15, 16 and 18.

## Scope Check

The spec contains several substantial workstreams. If subagent-driven execution is selected, split this master plan at the Delivery Gates into separate sub-plans and reviews rather than assigning all 20 tasks to one undifferentiated branch. The DTOs and Interfaces blocks are the contracts between those sub-plans; a later gate cannot start until its predecessor gate passes.

## File Structure

```text
cea-glasshouse-plan/
  simcore/
    __init__.py                         Modify: profile-scoped cache root
    weather.py                          Modify: strict source selection, no silent fallback
    grid.py                             Modify: strict grid source and profile-scoped cache
  lca/
    bplan_plan.py                       Modify: reusable project, deterministic finance, target and risk services
    bplan_finance_risk.py               Modify: explicit draw count and seed
    bplan_viable.py                     Reuse: CapturePoint inside isolated worker only
    bplan_lit_open.py                   Reuse: in-memory LitOpen.case, never its writing run loop
    tests/
      test_dashboard_finance.py          Create: finance and risk golden masters
      test_dashboard_physics.py          Create: isolated adapter and source-immutability checks
  dashboard/
    pyproject.toml                      Create: API, worker and test dependencies
    uv.lock                             Create: locked Python environment
    config/local-limits.json            Create: measured queue, runtime and result limits
    backend/cea_dashboard/
      contracts.py                      Request, result, job, KPI and provenance DTOs
      json_strict.py                    Recursive sanitiser and strict serializer
      input_profiles.py                 Profile enum and source metadata
      scenario_identity.py              Canonical design keys and stable IDs
      scenario_exporter.py              Integrated and lit saved-scenario exporters
      scenario_registry.py              Read-only saved scenario lookup
      target_registry.py                Versioned targets and supersession
      evidence_registry.py              Evidence class, origin and source references
      evaluation.py                     KPI gaps and 21-constraint ledger
      finance_schemes.py                Registered schemes and tranche overrides
      provenance.py                     Hashes, cache keys and run IDs
      workers/
        environment.py                  Pre-import worker environment
        finance_worker.py               Deterministic finance only
        physics_worker.py               CapturePoint and LitOpen adapters
        risk_worker.py                  Seeded Monte Carlo only
      jobs/
        store.py                        SQLite job metadata
        result_store.py                 Immutable strict JSON results
        cache.py                        Content-addressed result cache
        manager.py                      Queue, limits, cancellation and worker pool
      sync/
        manifest.py                     Reviewed hash manifest
        service.py                      Conflict detection and explicit apply gate
        github_gateway.py               GitHub adapter, no implicit writes
        kdrive_gateway.py               kDrive adapter, no implicit writes
      api/
        factory.py                      Class-based application and router assembly
        auth.py                         Loopback local policy and bearer private policy
        scenarios.py                    Saved scenario, target and evidence routes
        runs.py                         Finance, physics and Monte Carlo routes
        jobs.py                         Job status and cancellation routes
        results.py                      Strict result and evaluation routes
    scripts/
      export_scenarios.py               Versioned saved-scenario export
      export_openapi.py                 Frontend type-generation input
      verify_sources.py                 Source hash and immutability checks
      sync_review.py                    Manifest review and explicit apply command
      verify_release.py                 Captured release commands and exit statuses
    data/
      scenarios/                        Generated strict saved-scenario records
      targets/2026-12-21.active.json     Active targets and constraint states
      targets/history.json              Superseded targets, including DSCR 1.30 and 5 ha
      evidence/registry.json            Evidence and rejected-source audit
      input-ranges.json                 Model-sourced physics validation ranges
      sync/                             Reviewed manifests, no secrets or job results
    docs/
      verification-baseline.md          Commands, exit statuses, versions and known failures
      source-register.md                Verified GitHub and kDrive locations
      verification-report.md            Final release evidence
      private-deployment-requirements.md Later gated runbook only
    tests/                              API, exporter, evaluation, job, sync and worker tests
    frontend/
      package.json                      SvelteKit and pinned frontend dependencies
      pnpm-lock.yaml                    Locked frontend environment
      src/
        lib/api/client.ts               Same-origin typed API client
        lib/api/schema.d.ts             Generated from FastAPI OpenAPI
        lib/stores/result-store.ts      Coherent active, pending, stale and pinned state
        lib/stores/selection-store.ts   Shared SVG, KPI and 3D node selection
        lib/mep/layout.ts               SVG nodes, layers and KPI relationships
        lib/mep/layout-3d.ts            Versioned 20 x 30 m illustrative layout
        lib/charts/chart-controller.ts  ECharts lifecycle and visual standard
        lib/three/greenhouse-scene.ts   Procedural geometry and cameras
        lib/three/layer-controller.ts   Selectable MEP layers
        components/                     KPI, ledger, evidence, SVG, 3D and control components
        routes/+page.svelte             Active scenario dashboard
        routes/compare/+page.svelte      Separate explicit-run comparison
      tests/                            Vitest unit and component tests
      e2e/                              Playwright workflows and visual captures
docs/superpowers/
  specs/2026-12-21-cea-greenhouse-dashboard-design.md
  plans/2026-12-21-cea-greenhouse-dashboard.md
```

## Task 1: Establish the reproducible baseline

Files:
- Create: `cea-glasshouse-plan/dashboard/docs/verification-baseline.md`
- Create: `cea-glasshouse-plan/dashboard/docs/source-register.md`
- Create: `docs/superpowers/specs/2026-12-21-cea-greenhouse-dashboard-design.md`
- Create: `docs/superpowers/plans/2026-12-21-cea-greenhouse-dashboard.md`

Interfaces:
- Consumes: approved design and pinned repository commit.
- Produces: verified worktree, locked tool versions, baseline test evidence and read-only source-location record.

- [ ] Step 1: Create an isolated worktree at commit `11106149362fe6fdb3a3ef48357d054be2847fd5` using the `using-git-worktrees` skill. Run `git rev-parse HEAD` and require the exact full hash.
- [ ] Step 2: From `cea-glasshouse-plan/lca`, run the existing checks before editing:

```bash
python tests/test_costing.py
python tests/test_bp19.py
python tests/test_fast.py
```

Record command, exit status and output in `verification-baseline.md`. Expected baseline is PASS, PASS, and the known `thesis_air` FAIL respectively. Do not alter the test to make it pass.

- [ ] Step 3: Record Python, uv, pnpm, Node, Playwright and operating-system versions. Create the dashboard dependency manifests without changing any pin in `lca/requirements.txt`. Run the locked environment's import check and record the result. Record the installed secret-scanning and dependency-audit tools and their exact documented commands for Task 19.
- [ ] Step 4: Read the current `AGENTS.md`, `HANDOFF.md` and `CLOUD_HANDOFF.md`. Record the verified GitHub path and inspect the proposed kDrive Code location read-only. If the exact kDrive path is not verified, mark synchronisation and live derivation disabled; do not guess it.
- [ ] Step 5: Create the approved design and this plan at the documented local spec and plan paths. Commit the preflight evidence separately from product code. Push or mirror them only within the explicit remote-write authorization.

## Task 2: Strict JSON, scenario identity and saved-scenario export

Files:
- Create: `cea-glasshouse-plan/dashboard/backend/cea_dashboard/contracts.py`
- Create: `cea-glasshouse-plan/dashboard/backend/cea_dashboard/input_profiles.py`
- Create: `cea-glasshouse-plan/dashboard/backend/cea_dashboard/json_strict.py`
- Create: `cea-glasshouse-plan/dashboard/backend/cea_dashboard/scenario_identity.py`
- Create: `cea-glasshouse-plan/dashboard/backend/cea_dashboard/scenario_exporter.py`
- Create: `cea-glasshouse-plan/dashboard/backend/cea_dashboard/scenario_registry.py`
- Create: `cea-glasshouse-plan/dashboard/backend/cea_dashboard/provenance.py`
- Create: `cea-glasshouse-plan/dashboard/scripts/export_scenarios.py`
- Create: `cea-glasshouse-plan/dashboard/tests/test_json_strict.py`
- Create: `cea-glasshouse-plan/dashboard/tests/test_scenario_export.py`

Interfaces:
- Produces core DTOs in `contracts.py`: `UnavailableValue`, `SavedScenario`, `ExportBundle`, `ResultRecord` and `Provenance`.
- `InputProfile` has exactly two runnable values, `CLOUD_ERA5_PROXY="cloud-era5-proxy"` and `DESKTOP_REAL_API="desktop-real-api"`. A saved record may instead have `input_profile=None` and `profile_status="unverified"`.
- `StrictJsonSanitizer.sanitize(value: Any) -> tuple[Any, list[UnavailableValue]]` and `StrictJsonSanitizer.dumps(value: Any) -> str`.
- `ScenarioIdentity.design_key(crop: str, design: Mapping[str, Any]) -> str` and `ScenarioIdentity.scenario_id(crop: str, design: Mapping[str, Any]) -> str`.
- `Provenance.build(...) -> Provenance` hashes canonical inputs, model commit, source files and package lock. Saved run ID is `saved_` plus SHA-256 of scenario ID, profile, source hashes and exporter version.
- `ScenarioExporter.export(...) -> ExportBundle` and `ScenarioRegistry.find(crop: str, product: str, ha: float, profile: InputProfile | None = None) -> SavedScenario`. Omitting profile requires exactly one matching variant.
- `SavedScenario` contains stable scenario ID, saved run ID, label, canonical design including crop/product/site, source file, source commit, source JSON path and hashes, physics summary, canonical cash-flow row, monthly harvest share, finance results, source finance scheme and price mode, evidence references, input profile, profile status, verification status, saved/superseded/rejected status and `view_only` reason.
- `ResultRecord` contains run ID, input echo, warnings, monthly series, annual KPIs, cash flows, deterministic finance, optional risk, evidence references, model commit, input and package-lock hashes, input profile, cache state, LP warm-start state, runtime and structured unavailable reasons.
- `SourceRef` contains `document`, `json_pointer_or_row`, `sha256` and optional `url`; KPI `source_refs` use this type.

- [ ] Step 1: Write failing sanitiser tests for nested Infinity, -Infinity, NaN, NumPy scalar/array values and an unsupported object. Require null at the original JSON pointer, an `UnavailableValue` reason, `allow_nan=False`, and rejection of unknown objects.
- [ ] Step 2: Run `uv run pytest tests/test_json_strict.py -v` and require FAIL because the sanitiser does not exist.
- [ ] Step 3: Implement the core DTOs in `contracts.py` against the interfaces above.
- [ ] Step 4: Implement `StrictJsonSanitizer`. Handle dataclasses, mappings, sequences, NumPy values and arrays recursively; replace every non-finite float with None and append `{pointer, code, reason}`. Serialise with `json.dumps(..., allow_nan=False)`.
- [ ] Step 5: Run the sanitiser tests and require PASS.
- [ ] Step 6: Write failing identity and export tests. Canonicalise numbers semantically so `500` and `500.0`, and `8` and `8.0`, join correctly while booleans remain booleans. Parse and verify each source `viable_lit.json` key against its canonical design. The canonical `design` object includes product and site. Scenario ID is `sc_` plus the full SHA-256 of canonical `{crop, design}` bytes, so later profile verification does not change it.
- [ ] Step 7: Implement `Provenance.build` and the read-only `ScenarioRegistry` lookup against the interfaces above, using fake saved records in tests.
- [ ] Step 8: Run `uv run pytest tests/test_scenario_export.py -v` and require FAIL because scenario identity and export are not implemented.
- [ ] Step 9: Implement `ScenarioIdentity` and the integrated exporter. Resolve `plan["pick"]` by crop, product and area, require exactly one matching design, recompute the sorted canonical design key, and join the canonical cash-flow entry from `viable_lit.json`. Map `inputs="cloud"` to `cloud-era5-proxy` only when the source manifest also records the grid proxy; otherwise mark the profile unverified. A missing, duplicate or inconsistent join sets `view_only=true`, disables derivation and records the reason.
- [ ] Step 10: Implement the lit exporter for `lit_open.json` and its explicit `finance.json` cases. Identify the 2.9 ha lead by `ha=2.9`, `ppfd=150`, `turbines=2`, `inter_frac=0.4`, `product="cucumber"`, not index 2. Because this file has no row-level input profile, set `input_profile=None`, `profile_status="unverified"` and view-only until source evidence establishes a runnable profile and an explicit active sale-price case. Profile verification adds a variant under the same scenario ID.
- [ ] Step 11: Add the pinned 8 ha golden test. Resolve the pick by identity and assert `Y=89.14608957206715`, `kg_yr=7131687.17289706`, `capex=28751029.326392423`, `lcop8=1.111599311209893`, `carbon=0.41064488742075`, `month_min_ratio=0.3585514045687564`, `price=1.474243267904009`, `project_payback_real=7.042437016989075`, `equity_payback=4.8242156909575895`, `min_dscr=1.5199975134721528`, and `p_dscr_below_1.25=0.474`, using `rel_tol=1e-9` and `abs_tol=1e-9`.
- [ ] Step 12: Add the pinned 2.9 ha source-fixture test. Assert `Y=93.03767326614211`, `kg_yr=2698092.527416214`, `capex_total=11453364.594865898`, `carbon=0.37302575289585127`, `carbon_dose_counted=0.8855399494388856`, `parity=1.5549415851407211`, and the explicit `undercut 3%` entry price `1.5082933375864995`. Do not silently select that entry as the active sale-price case.
- [ ] Step 13: Run:

```bash
uv run pytest tests/test_json_strict.py tests/test_scenario_export.py -v
uv run python scripts/export_scenarios.py --check
```

Require PASS and strict output with no non-finite tokens. Commit the core contracts, exporter, provenance and fixtures.

## Task 3: Strict input profiles and cache isolation

Files:
- Modify: `cea-glasshouse-plan/simcore/__init__.py`
- Modify: `cea-glasshouse-plan/simcore/weather.py`
- Modify: `cea-glasshouse-plan/simcore/grid.py`
- Modify: `cea-glasshouse-plan/dashboard/backend/cea_dashboard/input_profiles.py`
- Create: `cea-glasshouse-plan/dashboard/backend/cea_dashboard/workers/environment.py`
- Create: `cea-glasshouse-plan/dashboard/tests/test_input_profiles.py`

Interfaces:
- Consumes: `InputProfile` and source hashes from Task 2.
- Produces `WorkerEnvironment(profile: InputProfile, cache_root: Path, strict: bool = True)`, `WorkerEnvironment.apply() -> None`, `CacheProvenance`, and `InputProfileError`.

- [ ] Step 1: Write failing profile tests proving desktop archive failure raises `InputProfileError` instead of using ERA5 S3, cloud uses only ERA5 S3 plus grid proxy, desktop grid failure is fatal, and neither profile can read the other's cache.
- [ ] Step 2: Run `uv run pytest tests/test_input_profiles.py -v` and require FAIL because strict profile handling does not exist.
- [ ] Step 3: Implement strict source handling in `simcore`. `CEA_CACHE_DIR` selects a worker-specific cache root; existing behaviour remains the default outside the dashboard. In strict mode, weather API failure is fatal for desktop, ERA5 S3 is explicit for cloud, grid proxy is exclusive to cloud, and real grid API failure is fatal for desktop.
- [ ] Step 4: Implement `WorkerEnvironment.apply()` to set profile-specific cache namespaces and `CEA_TRACK=B`, `CEA_RESID_FIXED=0.177`, `CEA_RESID_ANCHOR=wur` before any model import. Add a subprocess test that proves import order.
- [ ] Step 5: Add cache sidecars recording source family, input hash and fetch time. Legacy cache files without sidecars are not valid for live dashboard runs. Return cache provenance with every result.
- [ ] Step 6: Run:

```bash
uv run pytest tests/test_input_profiles.py tests/test_scenario_export.py -v
cd ../lca
uv run --project ../dashboard python tests/test_costing.py
uv run --project ../dashboard python tests/test_bp19.py
```

Require PASS. Commit strict profiles and cache isolation independently of the exporter.

## Task 4: Separate deterministic finance, targets and risk

Files:
- Modify: `cea-glasshouse-plan/lca/bplan_plan.py`
- Modify: `cea-glasshouse-plan/lca/bplan_finance_risk.py`
- Create: `cea-glasshouse-plan/dashboard/backend/cea_dashboard/finance_schemes.py`
- Modify: `cea-glasshouse-plan/dashboard/backend/cea_dashboard/contracts.py`
- Create: `cea-glasshouse-plan/lca/tests/test_dashboard_finance.py`

Interfaces:
- Consumes: `SavedScenario.canonical_row` from Task 2.
- Produces:
  - `LenderSizing(project: F.Project, tranche: F.Tranche = SENIOR, lender_yield: float = LENDER_YIELD)`.
  - `Design.deterministic_finance(price: float | None = None, scheme: F.Scheme | None = None, stress: F.Stress | None = None, senior: F.Tranche = SENIOR) -> dict`.
  - `Design.risk(price: float, scheme: F.Scheme, draws: int = 2000, seed: int = 7) -> dict`.
  - `Design.targets(fin: dict, risk: dict | None = None) -> dict`.
  - `MonteCarlo(project, scheme=CENTRAL, draws: int = 2000, seed: int = 7)`.
  - `FinanceSchemeRegistry.get(scheme_id: str, overrides: Mapping[str, TrancheOverride]) -> F.Scheme`. `F` is the existing `finance.py` module alias; `SENIOR`, `CENTRAL` and `LENDER_YIELD` are the existing defaults.
  - `TrancheOverride` has optional `rate`, `tenor_years`, `advance`, `grace_years` and `gearing` fields, with unknown fields forbidden.

- [ ] Step 1: Write a failing test that monkeypatches `MonteCarlo.run` to raise, calls `Design.deterministic_finance()` on the joined 8 ha row, and requires the saved central values within `rel_tol=1e-9`, `abs_tol=1e-9`.
- [ ] Step 2: Run `uv run --project ../dashboard pytest tests/test_dashboard_finance.py -v` from `lca` and require FAIL because deterministic finance is not yet separate.
- [ ] Step 3: Refactor `Design` into reusable in-memory project construction, deterministic finance, target and risk methods. Preserve `Design.result()` as a compatibility facade that composes deterministic finance, Monte Carlo and targets in the original order. Do not duplicate the equations in dashboard code.
- [ ] Step 4: Refactor `LenderSizing` to use its configured tranche and lender yield instead of global `SENIOR` inside `scheme()`. Preserve the existing 6.5% rate, 15-year tenor, one-year grace, 70% gearing cap, 1.5% fee, capitalised grace and 0.85 lender yield as the registered default.
- [ ] Step 5: Refactor `MonteCarlo` to accept draw count and seed while preserving the existing triangular and uniform ranges and the integrated price scaling. `Design.targets` must accept missing risk and emit an explicit unavailable value for risk-dependent target fields rather than requiring Monte Carlo.
- [ ] Step 6: Implement `FinanceSchemeRegistry` using `dataclasses.replace` on registered `F.Scheme` and `F.Tranche` objects. Validate tranche IDs per scheme. Senior-only IDC and equity-need additions must not be applied silently to vendor or other schemes; unsupported derived fields return null plus a reason.
- [ ] Step 7: Add golden tests for the legacy `Design.result()` 8 ha composition, deterministic finance without Monte Carlo, custom senior terms, vendor central scheme, and the explicit 2.9 ha `finance.json` sponsor cases. Add seeded risk tests requiring identical output for repeated seed 7 and different output for a different seed.
- [ ] Step 8: From `lca`, run:

```bash
uv run --project ../dashboard pytest tests/test_dashboard_finance.py -v
uv run --project ../dashboard python tests/test_costing.py
uv run --project ../dashboard python tests/test_bp19.py
```

Require PASS. Commit the refactor and golden masters.

## Task 5: Target, evidence and KPI evaluation registries

Files:
- Create: `cea-glasshouse-plan/dashboard/data/targets/2026-12-21.active.json`
- Create: `cea-glasshouse-plan/dashboard/data/targets/history.json`
- Create: `cea-glasshouse-plan/dashboard/data/evidence/registry.json`
- Create: `cea-glasshouse-plan/dashboard/backend/cea_dashboard/target_registry.py`
- Create: `cea-glasshouse-plan/dashboard/backend/cea_dashboard/evidence_registry.py`
- Create: `cea-glasshouse-plan/dashboard/backend/cea_dashboard/evaluation.py`
- Modify: `cea-glasshouse-plan/dashboard/backend/cea_dashboard/contracts.py`
- Create: `cea-glasshouse-plan/dashboard/tests/test_evaluation.py`

Interfaces:
- Produces `TargetRegistry.get(version: str) -> TargetRecord` and `TargetEvaluator.evaluate(result: ResultRecord, version: str) -> EvaluationRecord`.
- `TargetRecord` contains `metric_id`, `direction`, `threshold`, `unit`, `applies_to`, `source`, `effective_date`, `status` and `superseded_by`. Status values are `active`, `user_overridden`, `conflicted`, `derived`, `placeholder` and `retired`.
- `KpiEvaluation` contains `metric_id`, `actual`, `unit`, `target`, `target_version`, `gap`, `favorable_direction`, `status`, `downside`, `evidence_class`, `origin`, `source_refs`, `run_id` and `unavailable_reason`.
- Gap is always `actual - threshold` in the metric's native unit. `favorable_direction` is `higher` or `lower`; status is `pass`, `fail`, `info`, `conflicted` or `not_evaluated`.

- [ ] Step 1: Write failing tests requiring all 21 `CONSTRAINTS.md` rows exactly once, with active, user-overridden, conflicted, derived, placeholder, retired and not-evaluated states preserved.
- [ ] Step 2: Run `uv run pytest tests/test_evaluation.py -v` and require FAIL because the registries and evaluator do not exist.
- [ ] Step 3: Encode target version `targets-2026-12-21-v1`. Retire the capex and area caps, replace DSCR 1.30 with active DSCR >= 1.25, and retain both as history. Keep the original downside definition and later lender-case yield stress as separate entries.
- [ ] Step 4: Encode separate metric IDs `finance.project_payback_real_pretax` and `finance.equity_payback_nominal_posttax`, each <= 10 years at the result's selected sale price. Record their calculation bases in the target and KPI DTOs.
- [ ] Step 5: Implement `TargetEvaluator`. Changing target version must create a new evaluation for the same run ID without invoking physics or finance.
- [ ] Step 6: Add the 8 ha assertions: DSCR gap `+0.2699975134721528` PASS; project payback gap `-2.957562983010925` years PASS; equity payback gap `-5.1757843090424105` years PASS; monthly ratio gap `-0.2414485954312436` FAIL against 0.60; capex and area `info` with null target and gap; carbon 0.4106448874 evaluated against the registered 1.00 ceiling with its system boundary shown.
- [ ] Step 7: Add tests that null actuals become `not_evaluated`, never PASS; 48 h failure cover is `not_evaluated` unless the model returns it; the Monte Carlo `p_dscr_below_1.25=0.474` remains visible beside central DSCR; and the old `viable` value is labelled only `model finance flag` with its definition.
- [ ] Step 8: Implement evidence classes `supplier_quote`, `published_benchmark`, `model_placeholder_or_estimate`, and `rejected_or_superseded`, with separate origins `user_decision`, `model_output`, and `measured_data`. Missing quotes display `no supplier quote`. Rejected BP20 records are audit-only and cannot be selected as benchmarks.
- [ ] Step 9: Run `uv run pytest tests/test_evaluation.py -v` and require PASS. Commit registries and evaluator.

## Task 6: Explicit GitHub and kDrive synchronisation

Files:
- Create: `cea-glasshouse-plan/dashboard/backend/cea_dashboard/sync/manifest.py`
- Create: `cea-glasshouse-plan/dashboard/backend/cea_dashboard/sync/service.py`
- Create: `cea-glasshouse-plan/dashboard/backend/cea_dashboard/sync/github_gateway.py`
- Create: `cea-glasshouse-plan/dashboard/backend/cea_dashboard/sync/kdrive_gateway.py`
- Create: `cea-glasshouse-plan/dashboard/scripts/sync_review.py`
- Create: `cea-glasshouse-plan/dashboard/tests/test_sync.py`

Interfaces:
- `SyncManifest` records schema version, direction, operator, timestamp, GitHub commit, and per-file path, SHA-256, GitHub SHA, kDrive file ID, kDrive SHA-256 and status.
- `SyncService.plan(direction: SyncDirection, review: SyncReview) -> SyncManifest`.
- `SyncService.apply(manifest: SyncManifest, reviewed_manifest_sha256: str) -> SyncReport`.
- `SourceGate.verify(source_run_id: str) -> SourceStatus` compares the saved expected hashes with current GitHub and required kDrive inputs and returns verified, unavailable or conflicted with the affected source hashes.

- [ ] Step 1: Write failing tests for GitHub-to-kDrive and kDrive-to-GitHub hash mismatches, duplicate paths, excluded files and unreviewed apply attempts.
- [ ] Step 2: Run `uv run pytest tests/test_sync.py -v` and require FAIL because the sync services do not exist.
- [ ] Step 3: Implement manifest creation, `SourceGate` and conflict detection using fake gateways. Exclude virtual environments, caches, secrets, SQLite job metadata, job results and large regenerable assets. A mismatch sets `conflicted` and blocks every affected scenario; neither side overwrites automatically.
- [ ] Step 4: Implement real gateway adapters behind the same interface. Real writes require `--apply` and the exact reviewed manifest hash. No background or bidirectional automatic synchronisation is permitted.
- [ ] Step 5: Add an integration test proving `SourceGate.verify(source_run_id)` detects a source hash mismatch or unavailable required source and a fake submission gate refuses the job. Task 8 wires this gate into `JobManager`.
- [ ] Step 6: Run `uv run pytest tests/test_sync.py -v` and require PASS. Record the verified kDrive path in `source-register.md`; until then keep real kDrive writes disabled. Commit only fake-gateway tests and disabled-by-default adapters.

## Task 7: Class-based read API and strict contracts

Files:
- Modify: `cea-glasshouse-plan/dashboard/backend/cea_dashboard/contracts.py`
- Create: `cea-glasshouse-plan/dashboard/backend/cea_dashboard/api/factory.py`
- Create: `cea-glasshouse-plan/dashboard/backend/cea_dashboard/api/auth.py`
- Create: `cea-glasshouse-plan/dashboard/backend/cea_dashboard/api/scenarios.py`
- Create: `cea-glasshouse-plan/dashboard/backend/cea_dashboard/api/results.py`
- Create: `cea-glasshouse-plan/dashboard/tests/test_read_api.py`

Interfaces:
- Implement `GET /api/v1/scenarios`, `GET /api/v1/scenarios/{id}`, `GET /api/v1/targets`, `GET /api/v1/evidence`, `GET /api/v1/results/{run_id}`, and `GET /api/v1/results/{run_id}/evaluation?target_version=...`.
- Errors use `application/problem+json` with `type`, `title`, `status`, `detail` and `code`.
- Consumes: `Provenance` and saved run IDs from Task 2.
- Produces `ResultRepository(Protocol).get(run_id: str) -> ResultRecord` in `contracts.py`, injected into result routes. Saved results come from `ScenarioRegistry`; Task 8 adds the immutable derived-result repository and composite.

- [ ] Step 1: Write failing contract tests for response schemas, unknown scenario/run/target 404, hash-conflict 409, validation 422, non-finite sanitisation and strict content type. Prove saved GET routes remain available for an unverified view-only scenario while derivation routes later reject it with `source_not_runnable`.
- [ ] Step 2: Run `uv run pytest tests/test_read_api.py -v` and require FAIL because the API routes do not exist.
- [ ] Step 3: Implement the `ResultRepository` protocol and Pydantic DTOs with `extra="forbid"`, explicit units and discriminated unions where fields are mutually exclusive. Assemble class-based routers in `ApiFactory`.
- [ ] Step 4: Implement `AuthPolicy` with `local_loopback` and `private_bearer` modes. Local mode binds only to `127.0.0.1` and rejects forwarded or non-loopback requests. Private mode requires a bearer token and trusted HTTPS proxy configuration; no token is embedded in frontend code.
- [ ] Step 5: Implement saved-scenario, registry, result and evaluation routes from `ScenarioRegistry` and the injected `ResultRepository` protocol, using an in-memory repository in tests. `GET /api/v1/scenarios/{id}` returns all profile variants and their saved run IDs. No route may write a saved scenario or source result file.
- [ ] Step 6: Run `uv run pytest tests/test_read_api.py -v` and require PASS. Capture `openapi.json` with `scripts/export_openapi.py` and commit it with the API tests.

## Task 8: Deterministic finance jobs and immutable results

Files:
- Modify: `cea-glasshouse-plan/dashboard/backend/cea_dashboard/contracts.py`
- Create: `cea-glasshouse-plan/dashboard/backend/cea_dashboard/workers/finance_worker.py`
- Create: `cea-glasshouse-plan/dashboard/backend/cea_dashboard/jobs/store.py`
- Create: `cea-glasshouse-plan/dashboard/backend/cea_dashboard/jobs/result_store.py`
- Create: `cea-glasshouse-plan/dashboard/backend/cea_dashboard/jobs/cache.py`
- Create: `cea-glasshouse-plan/dashboard/backend/cea_dashboard/jobs/manager.py`
- Create: `cea-glasshouse-plan/dashboard/config/local-limits.json`
- Create: `cea-glasshouse-plan/dashboard/backend/cea_dashboard/api/runs.py`
- Create: `cea-glasshouse-plan/dashboard/backend/cea_dashboard/api/jobs.py`
- Modify: `cea-glasshouse-plan/dashboard/backend/cea_dashboard/api/factory.py`
- Create: `cea-glasshouse-plan/dashboard/tests/test_finance_jobs.py`

Interfaces:
- `FinanceRunRequest` contains `kind="finance"`, `source_run_id`, optional `price_input`, optional `scheme_id`, `tranche_overrides`, and optional stress fields. Omitted values inherit the source run. `RunRequest` is the discriminated union extended by Tasks 12 and 17.
- `PriceInput` is a discriminated union of `AbsolutePrice(mode="absolute", sale_price_gbp_kg: float)` or `ParityUndercut(mode="parity_undercut", undercut: float)`. Price must be positive. `undercut` is a decimal fraction, so `0.03` means 3%, not 3.0 or 0.0003. The result echo contains both derived representations.
- `FinanceStress` fields are `yield_mult`, `capex_mult`, `power_mult`, `co2_gbp_kg`, and `labour_mult`; None means inherit source.
- `POST /api/v1/runs/finance` returns 202 with `JobRecord`. `GET /api/v1/jobs/{id}` returns queue, running, complete, failed or cancelled state. `DELETE /api/v1/jobs/{id}` cancels queued work or requests worker termination.
- `JobManager.submit(request: RunRequest) -> JobRecord`; `ResultStore.put(result: ResultRecord) -> str`; `CacheKey.build(...) -> str`.
- `ResultStore` implements `ResultRepository` for derived runs. `CompositeResultRepository` resolves saved run IDs through `ScenarioRegistry` first and derived run IDs through `ResultStore`; duplicate IDs are an error.

- [ ] Step 1: Write failing tests for unknown fields, arbitrary paths, shell strings, invalid ranges, incompatible tranche overrides, contradictory price representations, queue saturation, cancellation and oversize results.
- [ ] Step 2: Run `uv run pytest tests/test_finance_jobs.py -v` and require FAIL because the finance worker and job system do not exist.
- [ ] Step 3: Implement request validation and the finance worker using Task 4 services only. Assert in a test that `MonteCarlo.run` is never called and the physics hash is identical to the source run.
- [ ] Step 4: Implement SQLite job transitions and immutable strict JSON result files. Run ID is `run_` plus SHA-256 of the cache key and canonical result payload. A cache hit reuses the immutable run ID and records `cache_hit=true` on the new job.
- [ ] Step 5: Implement the content cache key from canonical request, model commit, input-file hashes, package lock hash, input profile and cache mode. Record clean/warm state and LP warm-start state. Wire Task 6 `SourceGate` into submission, reject unavailable or conflicted sources with `source_not_runnable` or `source_conflicted`, return `dependency_unavailable` with status 503 when the worker import check fails, and default to one worker until memory measurements exist. Saved GET routes remain available.
- [ ] Step 6: Implement queue, runtime and result-size limits from `dashboard/config/local-limits.json`. Tests use queue capacity 1, result limit 1024 bytes and a short timeout. Production values must come from Task 12 measurements, not guesses.
- [ ] Step 7: Add a no-op finance request test that reproduces the saved 8 ha result within Task 4 tolerances, hash all saved source files before and after the job, and prove a Task 6 hash conflict prevents submission.
- [ ] Step 8: Add tests for absolute price versus parity undercut equivalence, source-scheme inheritance, explicit scheme change, lender-sized debt recalculation at the selected price and lender stress, cash-flow-only stress, cache hit, queue limit, cancellation and bearer/loopback auth.
- [ ] Step 9: Implement `CompositeResultRepository` in `ApiFactory` and test saved-plus-derived lookup. Run `uv run pytest tests/test_finance_jobs.py tests/test_read_api.py -v`, regenerate `openapi.json` with `scripts/export_openapi.py`, and require PASS. Commit the job system, finance endpoint and updated API schema.

## Task 9: Local frontend foundation and finance what-if

Files:
- Create: `cea-glasshouse-plan/dashboard/frontend/package.json`
- Create: `cea-glasshouse-plan/dashboard/frontend/pnpm-lock.yaml`
- Create: SvelteKit configuration and source files listed in File Structure
- Create: `cea-glasshouse-plan/dashboard/frontend/src/lib/api/client.ts`
- Create: `cea-glasshouse-plan/dashboard/frontend/src/lib/stores/result-store.ts`
- Create: `cea-glasshouse-plan/dashboard/frontend/src/lib/components/ScenarioControls.svelte`
- Create: `cea-glasshouse-plan/dashboard/frontend/src/lib/components/FinanceControls.svelte`
- Create: `cea-glasshouse-plan/dashboard/frontend/tests/result-store.test.ts`

Interfaces:
- `ApiClient` provides typed scenario, result, evaluation, job, finance-submit and cancellation methods using same-origin `/api/v1`.
- `ResultStore` exposes `activeResult`, `pendingJob`, `stale`, `error`, `pinnedRuns`, `selectScenario(id)`, `submitFinance(request)`, `pinRun(runId)`, and `clearPending()`.

- [ ] Step 1: Scaffold SvelteKit with TypeScript, Vitest, Playwright and `openapi-typescript`. Pin current versions in `pnpm-lock.yaml`; use system fonts and local npm assets only.
- [ ] Step 2: Generate `schema.d.ts` from the Task 7 OpenAPI document, regenerated after Task 8 with `openapi-typescript`. Add a local release check that regenerates and diffs it.
- [ ] Step 3: Write failing store tests: a pending replacement keeps the last complete result visible with `stale=true`; failure keeps it with an error; partial job updates never patch KPI fields; late responses from an older scenario are ignored; pinned derived runs never overwrite saved scenarios.
- [ ] Step 4: From `frontend`, run `pnpm exec vitest run tests/result-store.test.ts` and require FAIL because `ResultStore` is not implemented.
- [ ] Step 5: Implement `ResultStore` and `ApiClient`, then the scenario selector, input-profile badge, target-version selector, run status and finance controls with a 400 ms debounce.
- [ ] Step 6: Implement absolute price and parity undercut as two linked controls derived from one `PriceInput`. Scheme and tranche controls expose only registered compatible fields. Stress controls label base physics yield separately from stressed finance yield.
- [ ] Step 7: Run `pnpm check`, `pnpm test`, and `pnpm build`; require exit 0. Commit the frontend vertical-slice foundation.

## Task 10: KPI cards, evidence and constraints

Files:
- Create: `cea-glasshouse-plan/dashboard/frontend/src/lib/components/KpiCard.svelte`
- Create: `cea-glasshouse-plan/dashboard/frontend/src/lib/components/ConstraintLedger.svelte`
- Create: `cea-glasshouse-plan/dashboard/frontend/src/lib/components/EvidenceDrawer.svelte`
- Create: `cea-glasshouse-plan/dashboard/frontend/tests/kpi.test.ts`

Interfaces:
- Consumes `EvaluationRecord` and `ResultRecord` from Task 7 and active/pending state from Task 9.

- [ ] Step 1: Write failing component tests for actual, unit, target version, signed gap, direction, downside, evidence class, origin, source link and run ID on every supported KPI.
- [ ] Step 2: From `frontend`, run `pnpm exec vitest run tests/kpi.test.ts` and require FAIL because the KPI components do not exist.
- [ ] Step 3: Implement KPI groups from the spec. Split carbon intensity, CO2 enrichment demand and enrichment cost. Keep LCOP, cash opex and sale price distinct. Capex and area have no target badge. Both payback cards show their different bases and selected price.
- [ ] Step 4: Implement the 21-row constraint ledger and evidence drawer. Show pass, fail, info, conflicted and not-evaluated as text as well as colour. Do not add an overall green badge or investment recommendation.
- [ ] Step 5: Add unavailable-value, target-version change, stale-result, missing-quote and rejected-source tests. Run `pnpm check` and `pnpm test` and require exit 0.
- [ ] Step 6: Render the 8 ha page at desktop and narrow-screen sizes, capture screenshots, and visually inspect clipping, legibility, units and gap signs. Record the inspection in `verification-report.md`. Commit after any corrections pass again.

## Task 11: Interactive SVG MEP block diagram and Phase 1 gate

Files:
- Create: `cea-glasshouse-plan/dashboard/frontend/src/lib/mep/layout.ts`
- Create: `cea-glasshouse-plan/dashboard/frontend/src/lib/stores/selection-store.ts`
- Modify: `cea-glasshouse-plan/dashboard/frontend/src/lib/components/KpiCard.svelte`
- Modify: `cea-glasshouse-plan/dashboard/frontend/src/routes/+page.svelte`
- Create: `cea-glasshouse-plan/dashboard/frontend/src/lib/components/MepDiagram.svelte`
- Create: `cea-glasshouse-plan/dashboard/frontend/tests/mep.test.ts`
- Create: `cea-glasshouse-plan/dashboard/frontend/e2e/vertical-slice.spec.ts`

Interfaces:
- `MepLayout` defines node ID, label, layer ID, related metric IDs and direction-only edges.
- `MepDiagram` emits `selectNode(nodeId: string)`; the shared selection store highlights related KPI cards and the corresponding future 3D layer.

- [ ] Step 1: Write failing tests for envelope/crop, heating pipework, heat pump/refrigerant, thermal storage, electricity/wind/grid, LEDs, CO2, water/irrigation, controls and packhouse nodes.
- [ ] Step 2: From `frontend`, run `pnpm exec vitest run tests/mep.test.ts` and require FAIL because the MEP layout and diagram do not exist.
- [ ] Step 3: Implement the data-driven SVG for the active full-facility scenario. Node details show full-facility actuals, units, evidence and sources from the active run, not geometry-derived values.
- [ ] Step 4: Implement the shared selection store and related-KPI highlighting. Add Enter/Space keyboard selection, visible focus, text labels and reduced-motion handling. Flow animation indicates direction only and never invented telemetry.
- [ ] Step 5: Add Playwright coverage for saved 8 ha selection, no-op finance reproduction, absolute-price what-if, stale label, failure recovery, every SVG node and keyboard operation.
- [ ] Step 6: From `dashboard`, run the API tests. From `frontend`, run `pnpm check`, `pnpm test`, `pnpm build` and `pnpm exec playwright test e2e/vertical-slice.spec.ts`. Require exit 0 and visually inspect the captures.
- [ ] Step 7: Record the Phase 1 exit evidence: golden fixture, API contract, finance what-if, SVG and KPI checks pass. Commit the vertical slice.

## Task 12: Isolated physics workers

Files:
- Modify: `cea-glasshouse-plan/dashboard/backend/cea_dashboard/contracts.py`
- Modify: `cea-glasshouse-plan/dashboard/backend/cea_dashboard/workers/environment.py`
- Create: `cea-glasshouse-plan/dashboard/backend/cea_dashboard/workers/physics_worker.py`
- Create: `cea-glasshouse-plan/dashboard/data/input-ranges.json`
- Modify: `cea-glasshouse-plan/dashboard/backend/cea_dashboard/api/runs.py`
- Modify: `cea-glasshouse-plan/dashboard/backend/cea_dashboard/jobs/manager.py`
- Create: `cea-glasshouse-plan/lca/tests/test_dashboard_physics.py`
- Create: `cea-glasshouse-plan/dashboard/tests/test_physics_jobs.py`

Interfaces:
- `PhysicsWorker.run(request: PhysicsRunRequest) -> ResultRecord` uses `CapturePoint` for integrated rows and `LitOpen.case` for lit rows inside a fresh process. It never calls `Study.run_one` or either writing run loop.
- `POST /api/v1/runs/physics` returns 202 with `JobRecord`.
- `PhysicsRunRequest` contains `kind="physics"`, source identity, validated design overrides, explicit `InputProfile`, `PriceInput`, scheme and finance stress. A profile change is allowed only here.
- `PhysicsInputRegistry.schema() -> JSONSchema` records model-sourced ranges and route-specific cross-field rules.

- [ ] Step 1: Write failing tests proving worker environment variables are set before any model import, `bplan_5ha` precedes `site_opt`, and two profiles cannot share cache entries.
- [ ] Step 2: Run `cd ../lca && uv run --project ../dashboard pytest tests/test_dashboard_physics.py -v`, then `cd ../dashboard && uv run pytest tests/test_physics_jobs.py -v`. Require FAIL because the physics adapters and routes do not exist.
- [ ] Step 3: Extend Task 3 `WorkerEnvironment.apply()` with the physics process entry point. Keep all model imports inside the worker after `apply()`.
- [ ] Step 4: Implement the integrated adapter: run `CapturePoint`, compute parity in memory, construct the canonical row, then pass its new cash-flow entry through staffing and deterministic finance before publication. Confine its temporary `cashflow.build` monkey-patch to the fresh worker process and restore it in `finally`. Test that finance input hashes belong to the new physics entry, not the old saved row.
- [ ] Step 5: Implement the lit adapter through `LitOpen.case` without calling `LitOpen.run`. Keep the 2.9 ha saved case view-only until the Task 2 profile and active-price evidence gates and Task 3 strict-profile checks are satisfied.
- [ ] Step 6: Build `input-ranges.json` from model constants and validated routes: sites, crops/products, area, glazing, PPFD, hours, DLI, interlighting, pipe density, CO2 route, wind route, turbine count, PPA price, grid mode and heat source. Include crop-specific `HOURS_MAX`, `PIPES`, `PRODUCTS`, `SITES`, `CAPS`, and registered turbine options. Reject unknown fields, arbitrary paths, shell commands, incompatible CO2/site routes and unregistered turbine/grid combinations.
- [ ] Step 7: Implement per-job or locked content-addressed caches, queue/runtime/result limits, process termination and peak-memory recording. Worker count is `min(configured_limit, floor(available_memory / measured_peak_worker_memory))`, and remains 1 while measurement is absent.
- [ ] Step 8: Run one clean-cache and one warm-cache 8 ha physics run on each actually available profile. Record runtime, peak memory, LP warm-start use, input hashes and all KPI differences. Investigate the open approximately 1p/kg LCOP discrepancy; do not mark it fixed without evidence. Desktop real-API verification requires the real desktop network path and must remain unverified if it cannot be run.
- [ ] Step 9: Set measured local limits from those runs. Add physics cancellation and source-immutability tests. Hash every saved source file before and after all worker tests.
- [ ] Step 10: Run:

```bash
cd ../lca
uv run --project ../dashboard pytest tests/test_dashboard_physics.py -v
uv run --project ../dashboard python tests/test_costing.py
uv run --project ../dashboard python tests/test_bp19.py
cd ../dashboard
uv run pytest tests/test_physics_jobs.py tests/test_finance_jobs.py -v
uv run python scripts/export_openapi.py
```

Require PASS for new checks and report any remaining old failure explicitly. Commit the workers, measurement report and updated API schema.

## Task 13: Physics controls and Phase 2 gate

Files:
- Modify: `cea-glasshouse-plan/dashboard/frontend/src/lib/api/client.ts`
- Modify: `cea-glasshouse-plan/dashboard/frontend/src/lib/stores/result-store.ts`
- Create: `cea-glasshouse-plan/dashboard/frontend/src/lib/components/PhysicsControls.svelte`
- Create: `cea-glasshouse-plan/dashboard/frontend/tests/physics-controls.test.ts`
- Create: `cea-glasshouse-plan/dashboard/frontend/e2e/physics.spec.ts`

Interfaces:
- `ResultStore.submitPhysics(request)` uses the same coherent active/pending/stale state as finance. The request and response types come from the Task 12 schema.

- [ ] Step 1: Regenerate `schema.d.ts` from the Task 12 OpenAPI document and update the typed client.
- [ ] Step 2: Write failing tests for profile inheritance, explicit profile change through physics only, model-sourced validation, job cancellation and stale-result handling in `tests/physics-controls.test.ts`.
- [ ] Step 3: From `frontend`, run `pnpm exec vitest run tests/physics-controls.test.ts` and require FAIL because `submitPhysics` and the controls do not exist.
- [ ] Step 4: Implement `ResultStore.submitPhysics(request)` and the physics controls from that schema. Require explicit submission; never submit automatically while typing.
- [ ] Step 5: Add Playwright tests for finance regression, physics submission, queued/running/complete/failed/cancelled states, stale results, profile inheritance and explicit profile change.
- [ ] Step 6: Run `pnpm check`, `pnpm test`, `pnpm build` and `pnpm exec playwright test e2e/physics.spec.ts`. Require exit 0 and visually inspect the captures.
- [ ] Step 7: Record the Phase 2 exit evidence: clean-run provenance, source immutability, strict profiles and hash-conflict blocking. Commit the physics controls.

## Task 14: Explicit-run comparison

Files:
- Create: `cea-glasshouse-plan/dashboard/frontend/src/routes/compare/+page.svelte`
- Create: `cea-glasshouse-plan/dashboard/frontend/src/lib/components/ComparisonTable.svelte`
- Create: `cea-glasshouse-plan/dashboard/frontend/tests/comparison.test.ts`
- Create: `cea-glasshouse-plan/dashboard/frontend/e2e/comparison.spec.ts`

Interfaces:
- Consumes `ResultStore.pinRun(runId)` and pinned runs from Task 9 plus strict results from Tasks 7, 8 and 12.
- `ComparisonTable` accepts an explicit `runIds: string[]`; it never implicitly compares the active screen with an unnamed baseline.

- [ ] Step 1: Write failing tests for explicit run IDs, mixed-profile warnings, model commits, cache states, target versions, pinned-run selection and strict JSON export.
- [ ] Step 2: From `frontend`, run `pnpm exec vitest run tests/comparison.test.ts` and require FAIL because the view does not exist.
- [ ] Step 3: Implement the separate comparison view from pinned run IDs and the result/evaluation APIs. Mixed profiles display `mixed input profiles` and `not like-for-like verification`.
- [ ] Step 4: Implement strict JSON export of pinned derived runs. Add no public scenario link, saved-scenario overwrite or custom-scenario database.
- [ ] Step 5: Add Playwright coverage for pinning, comparison, mixed-profile warnings and export. Run `pnpm check`, `pnpm test`, `pnpm build` and `pnpm exec playwright test e2e/comparison.spec.ts`; require exit 0. Commit the comparison view.

## Task 15: Procedural 20 x 30 m Three.js section

Files:
- Modify: `cea-glasshouse-plan/dashboard/frontend/package.json` and `pnpm-lock.yaml` to add Three.js
- Modify: `cea-glasshouse-plan/dashboard/frontend/src/routes/+page.svelte`
- Create: `cea-glasshouse-plan/dashboard/frontend/src/lib/mep/layout-3d.ts`
- Create: `cea-glasshouse-plan/dashboard/frontend/src/lib/three/greenhouse-scene.ts`
- Create: `cea-glasshouse-plan/dashboard/frontend/src/lib/three/layer-controller.ts`
- Create: `cea-glasshouse-plan/dashboard/frontend/src/lib/components/Greenhouse3D.svelte`
- Create: `cea-glasshouse-plan/dashboard/frontend/src/lib/components/Greenhouse2DFallback.svelte`
- Create: `cea-glasshouse-plan/dashboard/frontend/tests/three.test.ts`
- Create: `cea-glasshouse-plan/dashboard/frontend/e2e/three.spec.ts`

Interfaces:
- `Layout3D.version`, `width_m=20`, `depth_m=30`, `area_m2=600`, `layers`, and `cameras` define the illustrative section.
- `GreenhouseScene.setCamera(camera: "top" | "front" | "orbit")`, `LayerController.setLayer(layerId: string, visible: boolean)`, and `Greenhouse3D` emits the same selected node ID as the SVG.

- [ ] Step 1: Add the pinned Three.js dependency to the local frontend bundle and lockfile.
- [ ] Step 2: Write failing tests for the 600 m2 layout identity, every required layer, all three cameras, the 2D/3D toggle, SVG/3D selection synchronisation and the no-WebGL fallback.
- [ ] Step 3: From `frontend`, run `pnpm exec vitest run tests/three.test.ts` and require FAIL because the 3D layout and scene do not exist.
- [ ] Step 4: Implement procedural structure, envelope, crop rows, heating pipes, plant room, heat pump, store, electrical/LED, CO2, water and controls geometry from `Layout3D`. Do not use Blender or the absent thesis GLB.
- [ ] Step 5: Label the view `illustrative, not construction-ready`. Do not present equipment or pipe dimensions as scaled claims about the 8 ha facility. Keep full-facility KPIs beside the section.
- [ ] Step 6: Add keyboard-accessible layer controls, visible focus, top/front/orbit cameras and a 2D fallback when WebGL is unavailable.
- [ ] Step 7: Add Playwright tests for the 2D/3D toggle, every layer, camera, keyboard operation, narrow-screen layout and fallback. Log all network requests and require no external CDN or font request.
- [ ] Step 8: Capture and genuinely inspect top, front and orbit views for clipping, legibility, layer visibility and misleading geometry. Correct and rerun until the recorded visual check passes. Commit the 3D section and Phase 3 evidence.

## Task 16: Monthly yield and energy charts

Files:
- Modify: `cea-glasshouse-plan/dashboard/frontend/package.json` and `pnpm-lock.yaml` to add ECharts
- Modify: `cea-glasshouse-plan/dashboard/frontend/src/routes/+page.svelte`
- Create: `cea-glasshouse-plan/dashboard/frontend/src/lib/components/MonthlyChart.svelte`
- Create: `cea-glasshouse-plan/dashboard/frontend/src/lib/charts/chart-controller.ts`
- Create: `cea-glasshouse-plan/dashboard/frontend/tests/monthly-chart.test.ts`
- Create: `cea-glasshouse-plan/dashboard/frontend/e2e/monthly-charts.spec.ts`

Interfaces:
- Consumes the active `ResultRecord` monthly series from Task 7 and coherent active/pending state from Task 9.
- `ChartController` owns ECharts initialisation, resizing, disposal and the shared visual options.

- [ ] Step 1: Add the pinned ECharts dependency to the local frontend bundle and lockfile.
- [ ] Step 2: Write failing tests for monthly yield and energy series, explicit units, `#000000` text, legends below plots, unavailable months and run-ID coherence. Use the pinned 8 ha `month_min_ratio=0.3585514045687564` fixture to verify the minimum-month calculation.
- [ ] Step 3: From `frontend`, run `pnpm exec vitest run tests/monthly-chart.test.ts` and require FAIL because the chart controller does not exist.
- [ ] Step 4: Implement `ChartController` with resize and disposal tests.
- [ ] Step 5: Implement `MonthlyChart` and add monthly yield and energy charts to the active dashboard. Never combine series from different run IDs.
- [ ] Step 6: Run `pnpm check`, `pnpm test`, `pnpm build` and `pnpm exec playwright test e2e/monthly-charts.spec.ts`. Require exit 0, capture desktop and narrow-screen views, visually inspect clipping, units and legend placement, correct and rerun. Commit the charts and Phase 3 evidence.

## Task 17: On-demand Monte Carlo worker and API

Files:
- Modify: `cea-glasshouse-plan/dashboard/backend/cea_dashboard/contracts.py`
- Create: `cea-glasshouse-plan/dashboard/backend/cea_dashboard/workers/risk_worker.py`
- Modify: `cea-glasshouse-plan/dashboard/backend/cea_dashboard/api/runs.py`
- Create: `cea-glasshouse-plan/dashboard/tests/test_risk_jobs.py`

Interfaces:
- Consumes the refactored risk service from Task 4, source gate from Task 6 and job/result infrastructure from Task 8.
- `MonteCarloRunRequest` contains `kind="monte-carlo"`, `source_run_id`, `draws` from 1 to 2000 and `seed >= 0`; all project, scheme and price inputs come from that source run.
- `RiskWorker.run(request: MonteCarloRunRequest) -> ResultRecord` initialises the worker environment before model imports and calls only the Task 4 risk service.
- `POST /api/v1/runs/monte-carlo` returns 202 with `JobRecord`. Finance and physics routes never invoke this worker.

- [ ] Step 1: Write failing tests for repeated seed 7, a different seed, draw cap, unknown fields, source inheritance, queue limits, cancellation, strict JSON, source immutability and proof that finance/physics submission never calls Monte Carlo.
- [ ] Step 2: Run `uv run pytest tests/test_risk_jobs.py -v` and require FAIL because the risk worker and route do not exist.
- [ ] Step 3: Implement `RiskWorker` with the Task 3 environment, Task 4 risk service, strict result sanitisation, provenance and the Task 8 immutable result/cache interfaces.
- [ ] Step 4: Implement the on-demand route with Task 6 `SourceGate`, queue/runtime/result limits and cancellation.
- [ ] Step 5: Regenerate `openapi.json` with `scripts/export_openapi.py`.
- [ ] Step 6: Run:

```bash
uv run pytest tests/test_risk_jobs.py tests/test_finance_jobs.py tests/test_physics_jobs.py -v
cd ../lca
uv run --project ../dashboard pytest tests/test_dashboard_finance.py -v
cd ../dashboard
uv run python scripts/export_openapi.py
```

Require PASS for new checks and report any old failure explicitly. Hash all saved source files before and after the tests. Commit the risk worker, route and schema.

## Task 18: Risk views, accessibility and Phase 4 hardening

Files:
- Modify: `cea-glasshouse-plan/dashboard/frontend/package.json` and `pnpm-lock.yaml` to add axe Playwright checks
- Modify: `cea-glasshouse-plan/dashboard/frontend/src/lib/api/client.ts`
- Modify: `cea-glasshouse-plan/dashboard/frontend/src/lib/stores/result-store.ts`
- Create: `cea-glasshouse-plan/dashboard/frontend/src/lib/components/RiskControls.svelte`
- Create: `cea-glasshouse-plan/dashboard/frontend/tests/risk.test.ts`
- Create: `cea-glasshouse-plan/dashboard/frontend/e2e/risk.spec.ts`
- Create: `cea-glasshouse-plan/dashboard/frontend/src/lib/components/RiskPanel.svelte`
- Modify: KPI, ledger, SVG, 3D and comparison components as required by tests
- Create: `cea-glasshouse-plan/dashboard/frontend/e2e/accessibility.spec.ts`

Interfaces:
- `ResultStore.submitMonteCarlo(request)` uses the same coherent active/pending/stale state as finance and physics.
- `RiskPanel` consumes only the risk object belonging to the active run ID and displays seed, draw count, ranges and placeholder status.

- [ ] Step 1: Add the pinned axe Playwright dependency to the frontend lockfile.
- [ ] Step 2: Write failing tests for P10/P50/P90 labels, breach probabilities, fixed seed, capped draws, placeholder ranges, unavailable risk values and explicit-only Monte Carlo submission.
- [ ] Step 3: From `frontend`, run `pnpm exec vitest run tests/risk.test.ts` and require FAIL because the risk controls and panel do not exist.
- [ ] Step 4: Regenerate `schema.d.ts` from the Task 17 OpenAPI document and update the typed client.
- [ ] Step 5: Implement `ResultStore.submitMonteCarlo(request)` and risk controls with seed and draw count. Never submit automatically while typing.
- [ ] Step 6: Implement `RiskPanel` and risk views without merging Monte Carlo downside with the separate deterministic downside or lender-case yield stress.
- [ ] Step 7: Audit keyboard order, focus visibility, accessible names, text-versus-colour status, reduced motion, narrow screens and the 2D fallback across every view.
- [ ] Step 8: Add Playwright coverage for on-demand Monte Carlo, seed/draw echo, job states and active-run risk coherence. Run axe accessibility checks, all unit tests and all end-to-end specs. Require exit 0 or record each specific unresolved failure for Fraser's explicit release decision.
- [ ] Step 9: Visually inspect risk charts and the complete dashboard at desktop and narrow-screen sizes. Record Phase 4 evidence and commit.

## Task 19: Full verification and local release gate

Files:
- Modify: `cea-glasshouse-plan/dashboard/docs/verification-report.md`
- Create: `cea-glasshouse-plan/dashboard/scripts/verify_release.py`

Interfaces:
- `ReleaseVerification.run() -> VerificationReport` runs or records every required command, exit status, commit, input hash, known failure and unverified KPI. It cannot mark a check PASS without captured output.

- [ ] Step 1: From a clean worktree at the release commit, run from repository root:

```bash
cd cea-glasshouse-plan/lca
uv run --project ../dashboard python tests/test_costing.py
uv run --project ../dashboard python tests/test_bp19.py
uv run --project ../dashboard python tests/test_fast.py
uv run --project ../dashboard pytest tests/test_dashboard_finance.py tests/test_dashboard_physics.py -v
cd ../dashboard
uv sync --frozen
uv run pytest
uv run python scripts/export_scenarios.py --check
uv run python scripts/verify_sources.py --check
cd frontend
pnpm install --frozen-lockfile
pnpm check
pnpm test
pnpm build
pnpm exec playwright test
```

- [ ] Step 2: Require every new check to pass. Report the old `test_fast` result exactly. Local release requires all targeted checks to pass or Fraser's explicit acceptance of each listed failure; never convert a known failure to PASS in the report.
- [ ] Step 3: Run clean-cache and warm-cache comparisons for both actually available profiles. List any profile not run as unverified. Confirm the approximately 1p/kg LCOP issue is resolved by evidence or remains an explicit release blocker for affected KPIs.
- [ ] Step 4: Run the exact secret-scanning and dependency-audit commands recorded in Task 1, then run the local loopback/non-loopback access check. Capture each exit status. Confirm no secrets, raw third-party documents, virtual environments, caches or job results enter Git or kDrive manifests.
- [ ] Step 5: Inspect final chart, SVG, 3D, comparison and narrow-screen captures. Record commands, exit statuses, commit, hashes, known failures and unverified KPIs in `verification-report.md`.
- [ ] Step 6: Commit the report. Local release is complete only when the report and Fraser's release decision agree. No remote deployment is part of this task.

## Task 20: Later private-hosting gate, documentation only

Files:
- Create: `cea-glasshouse-plan/dashboard/docs/private-deployment-requirements.md`

Interfaces:
- Consumes: accepted local verification report.
- Produces: requirements for a separate provider, cost, security and deployment decision. No infrastructure is created by this task.

- [ ] Step 1: Confirm separate written authorization exists before starting. Otherwise stop with the document marked blocked.
- [ ] Step 2: Document private bearer authentication, HTTPS, European provider requirements, secret handling, dependency review, backup and restore, logging and rollback. Do not select a provider or assume a price without fresh research and approval.
- [ ] Step 3: Add private-mode auth, secret-scan and restore tests to the release checklist. Public deployment remains prohibited.
- [ ] Step 4: Commit documentation only after Fraser approves the content. Deployment requires a new explicit implementation authorization.

## Delivery Gates

| Gate | Required evidence | Tasks |
|---|---|---|
| Preflight | Exact commit, locked tools, baseline failures recorded, source locations verified read-only | 1 |
| Phase 1 vertical slice | Saved 8 ha scenario, deterministic price what-if, SVG and KPI cards; golden and browser checks pass | 2 to 11 |
| Phase 2 model jobs | Isolated physics, scenario registry, target ledger, evidence drawer and sync manifest; clean-run provenance, source immutability and hash-conflict blocking proven | 3, 5, 6, 12, 13 |
| Phase 3 visualisation | Explicit-run comparison, procedural 600 m2 section and monthly charts; build, end-to-end and visual checks pass | 14 to 16 |
| Phase 4 risk and access | On-demand seeded Monte Carlo, risk views, keyboard and accessibility checks | 17, 18 |
| Local release | Full command report, known failures and unverified KPIs explicitly accepted or blocking | 19 |
| Private hosting | Separate provider, cost, security and deployment approval | 20 |

## Pinned Evidence

- [Integrated plan model](https://github.com/Frazcoding/Showcase/blob/11106149362fe6fdb3a3ef48357d054be2847fd5/cea-glasshouse-plan/lca/bplan_plan.py)
- [Physics capture and shared-file behaviour](https://github.com/Frazcoding/Showcase/blob/11106149362fe6fdb3a3ef48357d054be2847fd5/cea-glasshouse-plan/lca/bplan_viable.py)
- [Deterministic finance model](https://github.com/Frazcoding/Showcase/blob/11106149362fe6fdb3a3ef48357d054be2847fd5/cea-glasshouse-plan/lca/finance.py)
- [Monte Carlo model](https://github.com/Frazcoding/Showcase/blob/11106149362fe6fdb3a3ef48357d054be2847fd5/cea-glasshouse-plan/lca/bplan_finance_risk.py)
- [Integrated saved results](https://github.com/Frazcoding/Showcase/blob/11106149362fe6fdb3a3ef48357d054be2847fd5/cea-glasshouse-plan/lca/results/bplan/plan.json)
- [Canonical cash-flow rows](https://github.com/Frazcoding/Showcase/blob/11106149362fe6fdb3a3ef48357d054be2847fd5/cea-glasshouse-plan/lca/results/bplan/viable_lit.json)
- [Lit saved results](https://github.com/Frazcoding/Showcase/blob/11106149362fe6fdb3a3ef48357d054be2847fd5/cea-glasshouse-plan/lca/results/bplan/lit_open.json)
- [Constraints](https://github.com/Frazcoding/Showcase/blob/11106149362fe6fdb3a3ef48357d054be2847fd5/cea-glasshouse-plan/lca/CONSTRAINTS.md)
- [Handoff and open verification limits](https://github.com/Frazcoding/Showcase/blob/11106149362fe6fdb3a3ef48357d054be2847fd5/cea-glasshouse-plan/lca/HANDOFF.md)
- [Cloud input and cache guidance](https://github.com/Frazcoding/Showcase/blob/11106149362fe6fdb3a3ef48357d054be2847fd5/cea-glasshouse-plan/lca/CLOUD_HANDOFF.md)
