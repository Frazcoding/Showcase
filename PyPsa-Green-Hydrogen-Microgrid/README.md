# PyPsa-Green-Hydrogen-Microgrid

An island wind-hydrogen microgrid simulation on the Isle of Lewis: 3 × 6.2 MW wind turbines, PEM electrolyser stack physics, 350 bar real-gas storage, and Ro-Pax ferry bunkering.

## Overview

- **Annual Simulation:** [`annual_sim.py`](annual_sim.py) models hourly dispatch, curtailment, and hydrogen production across full-year weather datasets.
- **Procedural 3D Model:** [`create_hydrogen_asset.py`](create_hydrogen_asset.py) and [`export_hydrogen_asset.py`](export_hydrogen_asset.py) build and export the photoreal Blender 5.2 asset (`hydrogen_microgrid.glb`).
- **Interactive Digital Twin:** [`viewer.html`](viewer.html) and [`hydrogen_scene.js`](hydrogen_scene.js) provide a 3D Three.js telemetry-bound viewer powered by `viewer_core`.
- **Dimensions & Parameters:** Documented in [`docs/MODEL_DIMENSIONS.md`](docs/MODEL_DIMENSIONS.md).

