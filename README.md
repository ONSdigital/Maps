# Maps
Data visualisation team map templates.

This is the **NEW (work in progress)** map templates repository. The old repository is https://github.com/ONSdigital/maptemplates.

## Current templates
- [Simple Choropleth](https://potential-robot-9qzqj64.pages.github.io/choropleth/)
- [Dataset switch choropleth](https://potential-robot-9qzqj64.pages.github.io/dataset_switch_choropleth/)
- [Dataset switch time‑series choropleth](https://potential-robot-9qzqj64.pages.github.io/dataset_switch_time_series_choropleth/)

## Getting started
- Open any template folder and edit its `config.js` to match your data and styling needs.
- Replace the CSV/GeoJSON files in the template folder with your own (or use the built in default geographies)
- Preview by serving the folder with a local server.

## Configuration
Each template exposes common options such as:
- Data columns and join keys
- Colour scales and breaks
- Titles, labels, and annotations
- Explainer and legend settings

### Colour palettes

Use `ONScolours.sequential.standard[5]`, `ONScolours.diverging.standard[5]`,
or `ONScolours.diverging.alternative[5]` for five-class palettes. A string such
as `"ONScolours.sequential.standard"` selects the class count using
`breaksNumber`. The standard diverging palette runs from red for lower/negative
values through a light midpoint to blue for higher/positive values.

Palette definitions in `lib/colours.js` are shared with Charts. Keep configs
and examples in sync with library palette names to avoid configuration load
errors.

### Calculated break rounding

Set `breaksRoundTo` to a positive rounding interval for `"jenks"` or `"equal"`
breaks, for example `0.01`, `0.1`, `1`, `10`, `100`, `1000`, `10000`, or
`1000000`. Use `null` (the default), or omit the option, to keep unrounded breaks.

Inner breaks round to the nearest interval. The minimum rounds down and the
maximum rounds up so the legend still covers all data. If rounding would make
breaks identical, a configuration error is reported: use a smaller interval or
fewer classes. Custom break arrays are never rounded.

Dataset-switch templates accept a shared interval or an array such as
`breaksRoundTo: [1, 1000]`; a `null` entry disables rounding for that dataset.
Time-series and time-change templates also accept `breaksRoundTo` inside each
`datasets` entry, overriding the top-level setting. Rounding applies in both
`"fixed"` and `"perSelection"` modes.

This changes the numeric thresholds used by the map, not just their labels.
Keep `legendFormat` consistent with the chosen precision. Intervals use the
data's units: for fractional data displayed as percentages, `0.01` is one
percentage point.

### Legends and timelines

Set `legendStyle: "ranges"` to show a list of colour swatches and their
corresponding ranges instead of the default `"keyscale"`. Range labels use
`legendFormat`, `legendPrefix`, and `legendSuffix`. The lower bound is
inclusive; the upper bound is exclusive except for the final range, which
includes its upper bound. Hover or focus a range to highlight matching areas.
Hovering an area on the map bolds its range label without shifting the legend.
If an area is selected, only its range is bold, even when hovering other areas.

Set `legendLayout: "vertical"` to show an upright keyscale or stacked range
swatches beside the map. The sidebar fits the legend's content, leaving the
remaining width for the map.
Use `"horizontal"` for a keyscale or side-by-side range swatches below the map.
Horizontal range swatches wrap when space is limited. If `legendLayout` is
omitted, keyscales are horizontal and range legends are vertical.
Vertical keyscales match the rendered map height.

Below 600px of map-wrapper width, `mobileLegendLayout` overrides `legendLayout`.
Its default, `"horizontal"`, draws a horizontal legend below the map. Set it
to `"vertical"` to keep the upright keyscale or stacked swatches beside the map,
even on narrow screens. Vertical legends never appear below the map.

In the time-series and time-change templates, use `"ranges"` for vertical
layouts. A vertical keyscale constrains the timeline to the width of the
colour bar.

The simple and dataset-switch choropleths show area values in a compact map
overlay: hovering previews an area, while selecting one pins the information
until the close button or search clear button is used. The existing
`valueFormat`, `valuePrefix`, `valueSuffix`, `explainerPrefix`,
`explainerSuffix`, and unavailable-text settings control its content.
While an area is selected, hovering a different area shows a small tooltip
with its name and formatted value without changing the pinned information.

Keyscale labels are measured using their rendered text widths. Crowded labels
use additional rows above and below the colour bar, with leader lines and
automatically expanded legend spacing.

In the time-series and time-change templates, `timeline.ticktext.tickMethod:
"total"` treats `tickCount.sm`, `tickCount.md`, and `tickCount.lg` as strict
maximum label counts, including `addFirstDate` and `addFinalDate`. If the limit
is one and both endpoints are forced, the final date takes priority. Non-date
headers also use these limits. Interval mode is unchanged, and all time-point
markers remain available regardless of which text labels are shown.

The time-series and time-change templates support `timeline.mode`: `"auto"` (default),
`"pearls"`, or `"continuous"`, including inside a dataset's `timeline` override.
Auto switches to a continuous track when any adjacent time points are less
than 28px apart, and re-evaluates on resize. Both styles snap to the available
dates and retain keyboard navigation. Timelines highlight only the selected
date in single-date mode; the other markers and
track stay neutral. Range mode continues to highlight the selected span.
Switching between range and single-date datasets updates the date pills
immediately, without needing to interact with the timeline.
Timeline thumbs (including focus rings) and active labels stay within the
keyscale's horizontal bounds, including in
wide pym iframes. Carets point to the selected dates. Range labels separate
horizontally, or stack if they cannot fit.


## Repository structure
- `choropleth/` – single‑dataset choropleth template
- `dataset_switch_choropleth/` – choropleth with dataset switcher
- `dataset_switch_time_series_choropleth/` – time‑series + dataset switcher
- `lib-maps/` – assets shared between map templates
- `lib/` - assets shared with both the map and [chart](https://github.com/ONSdigital/Charts) templates

## Technical notes
- [`lib-maps/README-postcode-lookup.md`](lib-maps/README-postcode-lookup.md) – how postcode search works, including autocomplete, postcode-to-point lookup, and point-in-polygon / rendered-feature area matching
- Run `node --test` from the repository root to check break calculations and rounding.
