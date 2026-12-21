# Vertical Hydroponic Tower Proof of Concept

- Status: Proposed evidence plan; no purchase, build, scale-up or investment approved
- Last edited: 2026-12-21
- Evidence review: 2026-12-21, with the access limitations recorded below
- Owner: Fraser Mclellan
- Repository basis: Frazcoding/Showcase main at commit 11106149362fe6fdb3a3ef48357d054be2847fd5 when drafted

## Conclusion

Vertical towers can increase plant sites per occupied floor area. They do not create land, and a higher plant count does not prove higher saleable yield or contribution margin.

Two different decisions must not be mixed:

1. Existing cucumber case: compare high-wire and modified-umbrella training systems.
2. New leafy-greens case: compare vertical towers with horizontal hydroponics.

A lettuce tower result does not validate cucumber yield, price, capex or the 8 ha investment case. The repository constraints list leafy greens and strawberry as Stage 2 crops only once inputs are sourced. This document does not approve that stage or change any model input. ([CONSTRAINTS.md](CONSTRAINTS.md))

## Evidence and limits

| Source | Captured evidence | Permitted use | Limit and access status |
|---|---|---|---|
| [Oklahoma State Extension, Building a Vertical Hydroponic Tower](https://extension.okstate.edu/fact-sheets/building-a-vertical-hydroponic-tower) | The DIY design holds 28 plants per tower. Two towers fit in a 5 ft x 5 ft space, giving 56 plants. The page specifies food-grade materials, a 45-gallon tank, a 400 gallons/hour pump, a timer, pH/EC and water-level monitoring, cleaning after each crop, splash protection and structural support. | Evidence that a DIY tower can increase plant sites in a small footprint and a checklist of design hazards. | Directly opened on 2026-12-21. Publication date captured earlier as February 2021, HLA-6724. The page's statement that online systems cost around $500 or more is not a current UK quotation. Its plant count is not a saleable-yield result. |
| [Penn State Extension, High-wire vs. Modified-Umbrella Training Systems for Hydroponic Cucumbers](https://extension.psu.edu/high-wire-vs-modified-umbrella-training-systems-for-hydroponic-cucumbers) | In three 2019 seasons with Socrates Beit Alpha cucumber, a 7 ft top wire and about 4 stems/11 ft², modified-umbrella produced 30.5 marketable cucumbers per plant versus 16.6 for high-wire. Marketable weight was 17.2 versus 10.8 lb/plant in spring and 24.7 versus 11.0 lb/plant in summer. Fall differences were not significant. High-wire gave more consistent weekly harvests. | Evidence that training system affects yield and harvest distribution, and that vertical production is not automatically superior. | Directly opened on 2026-12-21. Update date captured earlier as 15 October 2024. Results are specific to that cultivar, climate, plant population and training regime. They are not an expected effect size for this project. Greater density can reduce individual fruit weight even when area yield rises. |
| [Pennisi et al., Vertical farming: productivity, environmental impact, and resource use. A review](https://link.springer.com/article/10.1007/s13593-025-01055-w) | Earlier captured figures were 60 to 105 kg fresh weight/m²/year for vertical-farm lettuce on a cultivated-surface basis and energy-use efficiency of 0.08 to 0.13 kg fresh weight/kWh. The review also warns about cultivated-area versus occupied-land definitions, assumed gaps between cycles, high energy use and economic viability. | Context for why floor area, cultivated area, energy boundary and cycle gaps must be reported separately. | Agronomy for Sustainable Development, volume 45, article 57, published 23 September 2025. The numerical ranges were read earlier in this conversation, but a repeat open on 2026-12-21 returned no readable content. Bibliographic details were confirmed from search results. Treat the ranges as previously captured evidence, not freshly re-verified evidence. |
| [Touliatos, Dodd and McAinsh, 2016, DOI 10.1002/fes3.83](https://onlinelibrary.wiley.com/doi/10.1002/fes3.83) | Search snippets reported 13.8 times more lettuce per occupied floor area for vertical columns than horizontal hydroponics, greater mean head fresh weight in the horizontal system, and a yield and light gradient from top to base. The experiment used indoor artificial lighting. | No numerical design basis. It identifies a hypothesis to test, not a multiplier to apply. | Search-result evidence only. Wiley and PMC blocked automated reading and PubMed had a network failure during the earlier check. The full text was not read. Do not quote the 13.8 multiplier as verified. ([PMC record](https://pmc.ncbi.nlm.nih.gov/articles/PMC5001193/), [PubMed record](https://pubmed.ncbi.nlm.nih.gov/27635244/)) |

### Derived arithmetic, not new experimental evidence

| Quantity | Calculation | Result | Evidence status |
|---|---|---:|---|
| Side length | 5 ft x 0.3048 m/ft | 1.524 m | Unit conversion |
| Occupied footprint in the Oklahoma State example | 1.524 m x 1.524 m | 2.322576 m² | Arithmetic from the cited example |
| Plant-site density in that example | 56 / 2.322576 | 24.1 plants/m², rounded | Arithmetic only; not measured commercial density or yield |
| Energy intensity implied by the review range | 1 / 0.13 to 1 / 0.08 | 7.7 to 12.5 kWh/kg | Inference from previously captured figures; the review system boundary and the pilot meter boundary must be confirmed |

## Proposed pilot design

Common assumptions are an existing powered, frost-free space and Fraser's labour. Both are unverified. Every sample size, duration and budget below is a proposed design choice, not a sourced fact.

| Track | Decision supported | Proposed design per cycle | Cycles | Status |
|---|---|---|---:|---|
| A: cucumber training | Whether high-wire or modified-umbrella merits further development for the existing CEA case | 24 high-wire plants and 24 modified-umbrella plants, with the same cultivar, spacing and root zone | 3 | Proposed; no statistical power calculation |
| B: lettuce towers | Whether a separate leafy-greens proposition merits further development | Two 28-site towers and a 56-plant horizontal control | 3 | Proposed; demonstration scale, no statistical power calculation |

Replanting between cycles is assumed for planning, but the crop calendar and cycle length are not yet defined.

### Track A controls and measurements

- Keep cultivar, spacing, root zone, climate, irrigation and lighting consistent unless one is an authorised experimental factor.
- Randomise or block plant positions and record row, position and cycle effects.
- Do not add LEDs, heat pumps or CO2 enrichment unless each is separately authorised and metered as an experimental factor.
- Record marketable fruit number and weight per plant and per occupied floor m², individual fruit weight, grade, waste and harvest distribution by week.
- Record trellis materials and labour, because training-system cost includes more than crop yield.

### Track B controls and measurements

- Use the same lettuce cultivar and nutrient protocol in both systems.
- Measure daily light integral at the horizontal canopy and at tower top, middle and bottom. Record photoperiod, fixture power and natural light where relevant.
- Report saleable output per plant, per cultivated m² and per occupied floor m². Define whether occupied floor area includes aisles, access and service clearance before starting.
- Record top, middle and bottom head weight and grade separately.
- Treat two towers and three cycles as a demonstration. Tower position, cycle and system effects may be confounded; do not claim statistical significance or commercial proof from this design alone.
- If artificial light is required, include its capital cost and metered energy in the test.

### Common measurement protocol

- Area boundary: equipment footprint, occupied floor area including access and services, and cultivated surface area must be separate fields.
- Saleable output: buyer grade, fruit or head weight, waste, shelf life where relevant, and actual accepted volume.
- Energy boundary: pumps only versus pumps plus lights, heating, cooling, dehumidification and controls. Meter each applicable circuit.
- Labour boundary: setup, planting, trellising, harvesting, packing, cleaning, maintenance and downtime. Distinguish paid hours, worked hours and unpaid opportunity cost.
- Water and nutrients: input volume, discharge volume, pH, EC, water quality, nutrient use and cleaning chemicals.
- Reliability: pump and power downtime, alarms, failures, backup operation and crop loss.
- Commercial terms: buyer specification, price, volume, collection, payment terms and rejected produce.
- Analysis: fix the metric definitions, replication, success threshold and analysis method before seeing results.

Contribution margin means sales revenue minus crop inputs, packaging, labour, energy, water, cleaning, waste disposal and other variable costs. It is not profit after capex. Scaling also requires an approved capex, payback and funding case.

## Decision gate

The earlier proposal needed one correction: beating the control is not enough if both treatments lose money.

The proposed heuristic is to proceed only when all of the following hold:

1. The treatment beats the control on contribution margin per occupied floor m² after labour and energy in at least two of three cycles.
2. The treatment has positive absolute contribution margin, not merely a smaller loss than the control.
3. A buyer accepts the grade, price and volume.
4. A minimum commercially meaningful improvement and a capex or payback hurdle were fixed before the results were seen.

Achieving two successful cycles out of three is a proposed screening heuristic, not a validated statistical rule or proof of commercial viability. If both treatments are loss-making, stop or redesign even when one wins the comparison.

```mermaid
flowchart TD
  A["Choose the decision to test"] --> B{"Existing cucumber case?"}
  B -->|Yes| C["High-wire versus modified umbrella"]
  B -->|No: leafy greens| D["Towers versus horizontal control"]
  C --> E["Meter saleable output and variable costs"]
  D --> E
  E --> F{"Positive margin and beats control?"}
  F -->|No| G["Stop or redesign"]
  F -->|Yes| H["Repeat against pre-set scale hurdles"]
  H --> I{"Approved capex and buyer case?"}
  I -->|No| G
  I -->|Yes| J["Consider a larger authorised trial"]
```

Select the track from the decision it must support. No track passes on plant count or cultivated-area yield alone.

## Budget and authorisation

The proposed hard cash cap is £5,000 including metering and three cycles. This is a spending limit, not a cost estimate or supplier quotation. It assumes existing powered, frost-free space and Fraser's labour, both unverified.

No current supplier price has been verified for towers, tanks, pumps, timers, sensors, meters, trellis, lighting, heating, cooling, dehumidification, nutrients, packaging, cleaning, installation, maintenance or replacement parts. Energy, water, labour, insurance, waste disposal and buyer logistics costs are also unquoted.

If quotations exceed the cap, reduce the scope rather than remove the control, replication or metering. This document authorises no spending or construction.

## Assumptions without verified project-specific sources

| ID | Variable | Current treatment | Evidence required before reliance |
|---|---|---|---|
| A1 | Site and utilities | Existing powered, frost-free space is assumed | Site inspection; power, water, drainage, structural, electrical and safety capacity |
| A2 | Labour availability and cost | Fraser's labour is assumed available; unpaid labour is not zero cost | Time log, paid-versus-worked-hour definition, labour rate and opportunity cost |
| A3 | Crop, cultivar and calendar | Cucumber and lettuce tracks are proposed; cultivar, cycle length, turns per year and seasonality are unknown | Selected cultivar, dated crop calendar and buyer or grower protocol |
| A4 | Sample size and replication | 24 plants per cucumber treatment, two towers plus 56 control plants, and three cycles are proposed | Effect size, variance, power or precision analysis, and a design that separates position and cycle effects |
| A5 | Area denominator | Floor m² and cultivated m² are not yet defined for the pilot | Measured equipment footprint, access and service area, cultivated area and a fixed reporting rule |
| A6 | Light and climate | Light gradient, daily light integral, photoperiod, temperature, humidity and CO2 are unknown | Calibrated measurements and a defined control regime for each track |
| A7 | Water and nutrient protocol | pH, EC, water quality, nutrient dose, discharge and cleaning chemistry are unknown | Crop-specific protocol, water analysis and input/output logs |
| A8 | Saleable yield and quality | Saleable kg, fruit or head weight, grade, uniformity, waste and shelf life are unknown | Trial measurements against a named buyer specification |
| A9 | Labour requirement | Minutes per plant and per kg for planting, trellising, harvesting, packing, cleaning and maintenance are unknown | Time study by activity and system |
| A10 | Energy use and tariff | kWh/kg, meter boundary and electricity tariff are unknown | Circuit-level metering, tariff evidence and a stated system boundary |
| A11 | Reliability | Pump downtime, failure rate, backup power, alarms and crop loss are unknown | Reliability log, backup design and failure-response protocol |
| A12 | Capex | Tower, tank, pump, timer, sensor, meter, trellis, lighting and environmental-control costs are unquoted | Dated itemised quotations with installation, lead time, warranty, exclusions and replacement parts |
| A13 | Other operating costs | Nutrients, water, packaging, cleaning, waste, maintenance, insurance and logistics are unquoted | Invoices, tariffs, supplier terms and buyer logistics terms |
| A14 | Price and market | Buyer acceptance, grade, price, volume, collection and payment terms are unknown | Written buyer terms or a documented sales trial |
| A15 | Budget | £5,000 is a proposed cap only | Quotations and a scoped bill of quantities showing what the cap actually buys |
| A16 | Success threshold | Two of three cycles and the required margin improvement are proposed heuristics | Pre-registered commercial threshold, statistical rationale and approved capex or payback hurdle |
| A17 | Transfer of external results | Oklahoma State density, Penn State treatment effects and the review ranges are not site-specific | Local trial data and explicit comparison of cultivar, climate, density, light and system boundaries |
| A18 | Food-safe and structural design | Food-grade materials, loaded-weight support, splash control, cleaning access and electrical safety are not yet engineered | Design review, material evidence, loaded-weight calculation and safety sign-off |

## Wider 8 ha model boundary

No new evidence was obtained for the wider model's site, scale, price, yield, capex, CO2 supply, power, water, labour, debt, consents or funding terms. Those variables remain governed by the repository's [input register](data/input_register.csv), [constraints](CONSTRAINTS.md) and [handoff](HANDOFF.md). This document does not verify them, replace them or justify changing the saved model outputs.

## Required actions before spending

1. Select and record which track, if either, is authorised.
2. Measure the site and fix the area, energy, labour and saleable-output boundaries.
3. Obtain itemised supplier quotations and a named buyer specification.
4. Pre-register the protocol, replication, analysis and commercial success threshold.
5. Complete structural, electrical, food-safety and water-safety checks.
6. Run the authorised trial, then add dated results and source links to the input register before any scale decision.

Decision required before spending: approve, revise or reject a track. This document approves neither.
