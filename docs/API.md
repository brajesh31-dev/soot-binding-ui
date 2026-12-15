# Component API

- `soot-signature`: `value` is the last committed fold: pages, sheet (1 is outermost), face, outside and inside page arrays. `soot-fold` emits a fresh copy. `impose(count,sheet)` returns pairs or null, with no binding creep correction.
- `soot-spine`: `value` contains pages, single-leaf caliper in µm and combined cover allowance in mm. `soot-spine-change` adds block and spine in mm. The standalone exports `calculate`; the umbrella calls it `calculateSpine`.
- `soot-sheets`: `value` contains desired copies, yieldPerSheet, spares and trim loss as a percent. `soot-sheets-change` includes sheets, empty placement slots and offcutSheets (equivalent area). The umbrella exports `calculateSheets`.

Events bubble and compose. Numeric inputs allow editing to an incomplete state; no valid-result event is emitted until inputs validate. Paper trim input is percent area and does not reduce physical placement capacity; enter an already-proven yield. State is in memory.
