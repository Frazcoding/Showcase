# UniBoat-Powertrain-Cooling

Monaco Energy Class electric hydrofoiling catamaran: foil hydrodynamics, battery/inverter loss modelling, and pumped two-phase $R1233zd(E)$ cooling loop.

## Overview

- **Annual & Race Simulation:** [`annual_sim.py`](annual_sim.py) models powertrain thermal dynamics and race-day transient cooling performance.
- **Procedural 3D Model:** [`create_uniboat_asset.py`](create_uniboat_asset.py) and [`export_uniboat_asset.py`](export_uniboat_asset.py) build and export the Blender 5.2 model (`uniboat_cooling.glb`).
- **Interactive Digital Twin:** [`viewer.html`](viewer.html) and [`uniboat_scene.js`](uniboat_scene.js) render the hydrofoil catamaran and cooling loop via `viewer_core`.
- **Dimensions & Parameters:** Documented in [`docs/MODEL_DIMENSIONS.md`](docs/MODEL_DIMENSIONS.md).

