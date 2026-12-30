/*
Multi-dataset behaviour:

- If your data.csv contains multiple value columns (excluding id and name columns),
  buttons will appear above the search box to switch between datasets.

- For config options such as:
    - colourPalette
    - breaks
	- breaksNumber
	- breaksRoundTo
	- valueFormat/Prefix/Suffix
	- legendFormat/Prefix/Suffix
	- explainerPlaceholder
	- explainerPlaceholderTextSize
    - explainerPrefix
    - explainerSuffix
    - unavailablePrefix
    - unavailableSuffix
  you can provide either:
    - an array (one value per dataset, in the same order as the columns), or
    - a single value (used for all datasets).

- Palette selection can be controlled by paletteMode, or inferred from colourPalette when paletteMode is omitted:
	- "single":   All datasets use one palette
	- "multiple": Each dataset uses its own palette from colourPalette (array, one per dataset)

- Inferred behaviour when paletteMode is omitted:
	- A flat array of colour strings is treated as a single palette
	- An array of palette entries (palette names or arrays) is treated as per-dataset palettes

- When switching datasets, the map, legend, and overlay's explainer/unavailable text
  will update to reflect the selected dataset's config values.
*/

config = {
	debugInfo: true,
	dataUrl: "data.csv",
	geoUrl: "geog.json", //if null uses default topoJSON otherwise can be a .json file or vector tile service (e.g. 'https://cdn.ons.gov.uk/maptiles/administrative/2021/msoa/v2/boundaries/{z}/{x}/{y}.pbf')
	geoYear: 2025, // only needed for default topoJSON
	geoLayer: "ltla", // source layer within default topoJSON or vector tile source
	geoCountries: ["E", "W", "S", "N"], // which countries to include from default topoJSON - E, W, S, N
	geoIdField: "AREACD", // feature property in geo file that matches id field in data file
	geoNameField: "AREANM", // feature property to use for area name
	dataIdField: "areacd", // column in data file that matches geoIdField in geo file
	dataNameField: "areanm", // column in data file for area name
	takeNameFromGeo: true, // if true, area names are taken from geo file using geoNameField, if false it will use the dataNameField from data file
	mapHeight: "550px",
	paletteMode: "multiple", // optional: if omitted, mode is inferred from colourPalette
	colourPalette: [ONScolours.sequential.alternative[5],ONScolours.diverging.declineToGrowth[5]], // can be preset d3.scheme (same as colourbrewer) palette (e.g. YlGnBu),  or custom array of colours, including those defined in lib/colours.js (e.g. ONScolours.sequential.standard[5])
	colourUnavailable: ONScolours.noData,
	breaks: ["jenks","equal"], // can be "equal", "jenks", or a custom array of breaks - number of values in palette determines number of breaks
	breaksNumber: [5, 5], // only needed if breaks is "equal" or "jenks" and colour palette is not an array (then this number defines how many breaks to calculate) - default is 5
	breaksRoundTo: [null, null], // per dataset or a single interval: 0.1, 1, 10, 1000, 10000, 1000000, etc.; null = no rounding
	valueFormat: ",.0f", // d3 format for values
	valuePrefix: ["£",""],
	valueSuffix: "",
	legendStyle: "keyscale", // "keyscale" (default) or "ranges"
	legendLayout: "horizontal", // "vertical" beside the map or "horizontal" below it
	mobileLegendLayout: "horizontal", // below 600px: "horizontal" below the map or "vertical" beside it
	legendFormat: ",.0f",
	legendPrefix: "£",
	legendSuffix: "",
	explainerAlignment: "right", // left or right
	explainerPlaceholder: ["Mean monthly private rent price","Random value"], // hidden while no area is selected or hovered
	explainerPlaceholderTextSize: ["0.9em", "0.9em"], // font-size for placeholder text per dataset
	explainerPrefix: ["Mean monthly private rent price in</br>", "The made up value in "], //can include HTML
	explainerSuffix: ["", " is"],
	unavailablePrefix: "The value for",
	unavailableSuffix: "is unavailable", //could change to suppressed if purposefully suppressed
	mapBounds: [[-7, 50.2], [1.77, 59]], // Set to "auto" to use GeoJSON/TopoJSON extents (not supported for vector tiles). Ensure maxBounds and minZoom are set so the auto view displays correctly. UK bounds (Shetland cut off a bit): [[-8.62, 48.87], [1.77, 60.84]] England and Wales: [[-6.43, 50], [1.77, 55.81]]
	maxBounds: [[-14, 46], [8, 62]], // restrict panning to these bounds
	minZoom: 4.3,
	maxZoom: 13,
	fillOpacity: 0.8,
	sourceText: "Office for National Statistics",
	accessibleSummary: "Here is the screenreader text describing the chart.",
	scrollZoomGuard: true, // if true, user has to hold shift key to zoom map with scroll
	keyScaleMargin: { top: 10, bottom: 10 },
	elements: { select: 1, nav: 1, legend: 1, titles: 0 },
	chartBuild: {}
};