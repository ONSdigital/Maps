/*
Range change choropleth (preconfigured)

This folder is a starter template that reuses the shared implementation from:
  ../dataset_switch_time_series_choropleth/script.js

Edit this config to point at your own time-series CSV(s) and geography.
*/

config = {
	debugInfo: true,

	// Top-level values act as fallbacks.
	// Each dataset below can override these with its own:
	// - timeSelectionMode: "point" | "range"
	// - selectionBreaksMode: "fixed" | "perSelection"
	// - breaksRoundTo
	// - startTime
	// - startFromTime / startToTime
	// - changeMetric
	// - valueFormat / changeFormat
	timeSelectionMode: "range", // fallback only
	changeMetric: "absolute", // fallback only
	startTime: null,
	startFromTime: null,
	startToTime: null,

	// Mixed example:
	// - Dataset 1 uses point mode (single selected year)
	// - Dataset 2 uses range mode (change from one year to another)
	// Reference the sample datasets from the time-series folder (so we don't duplicate data)
	datasets: [
		{
			label: "Per 1,000 population",
			url: "../dataset_switch_time_series_choropleth/data_over_time_0.csv",
			timeSelectionMode: "point",
			startTime: "2015",
			chart: {
				subTitle: "Single-year view"
			}
		},
		{
			label: "Per 100 sales (% change)",
			url: "../dataset_switch_time_series_choropleth/data_over_time_1.csv",
			timeSelectionMode: "range",
			changeMetric: "absolute",
			startFromTime: "2013",
			startToTime: "2015",
			chart: {
				subTitle: "Percentage change between selected years",
				changeSummary: {
					enabled: true,
					threshold: 0.5,
					noSignificantChangeText: "No significant change",
					increaseText: "Increase",
					decreaseText: "Decrease",
					indicatorStyle: "triangle", // "triangle" | "text" | "none"
					requiredContrast: 4.5,
					neutralColour: ONScolours.grey60
				}
			}
		},
	],
	geoUrl: "../dataset_switch_time_series_choropleth/geog.json",
	geoYear: 2025,
	geoLayer: "ltla",
	geoCountries: ["E", "W", "S", "N"],
	geoIdField: "AREACD",
	geoNameField: "AREANM",
	dataIdField: "areacd",
	dataNameField: "areanm",
	takeNameFromGeo: true,

	mapHeight: "550px",

	colourPalette: [
		ONScolours.sequential.alternative[5],
		ONScolours.diverging.negativeToPositive[5]
	],
	colourUnavailable: ONScolours.noData,
	breaks: ["jenks", "jenks"],
	breaksNumber: [5, 5],
	breaksRoundTo: [null, null], // per dataset or a single interval: 0.1, 1, 10, 1000, 10000, 1000000, etc.; null = no rounding

	// Keep this as "perSelection" if you want each point/range selection to use its own breaks.
	// Use "fixed" if you want one consistent legend across all point years or all valid range combinations.
	// This can also be overridden per dataset.
	selectionBreaksMode: "fixed",

	// Timeline formatting
	timeline: {
		// "auto" uses a continuous track when adjacent points are less than 28px apart.
		// Force either appearance with "pearls" or "continuous" (also supported per dataset).
		// Both appearances still snap to the available time points.
		mode: "auto",
		displayFormat: "%Y",
		screenreaderFormat: "%B %Y",
		parseFormat: null,
		ticktext: {
			tickMethod: "interval",
			// Maximum labels for "total", including forced endpoints.
			// With a limit of 1, a forced final date takes priority over a forced first date.
			tickCount: { sm: 2, md: 2, lg: 6 },
			tickInterval: { unit: "year", step: { sm: 2, md: 2, lg: 2 } },
			addFirstDate: false,
			addFinalDate: true,
		},
		ariaLabel: "Select time period or range",
		keyboardStep: 5
	},

	valueFormat: [",.1f", ",.1f"],
	valuePrefix: ["", ""],
	valueSuffix: ["", ""],
	changeFormat: [null, ",.1f"],
	changePrefix: [null, ""],
	changeSuffix: [null, "%"],
	legendStyle: "keyscale", // "keyscale" (default) or "ranges"; use "ranges" for vertical layouts to keep the timeline full-width
	legendLayout: "horizontal", // "vertical" beside the map or "horizontal" below it
	mobileLegendLayout: "horizontal", // below 600px: "horizontal" below the map or "vertical" beside it
	legendFormat: [",.0f", ",.0f"],
	legendPrefix: ["", ""],
	legendSuffix: ["", "%"],
	changeLegendFormat: [null, ",.0f"],
	changeLegendPrefix: [null, ""],
	changeLegendSuffix: [null, "%"],

	mapBounds: [[-7, 50.2], [1.77, 59]],
	maxBounds: [[-14, 46], [8, 62]],
	minZoom: 4.3,
	maxZoom: 13,
	fillOpacity: 0.8,
	sourceText: "Office for National Statistics",
	accessibleSummary: "Here is the screenreader text describing the chart.",
	scrollZoomGuard: true,
	keyScaleMargin: { left: 20, right: 15, top: 10, bottom: 10 },
	elements: { select: 1, nav: 1, legend: 1, titles: 0 },

	chart: {
		dimensions: {
			pinned: { width: 420, height: 313 },
			hover: { width: 300, height: 250 }
		},
		margin: { top: 24, right: 20, bottom: 30, left: 30 },
		showMeanLine: true,
		meanLegend: {
			label: "UK Average",
			color: ONScolours.grey25
		},
		yTicks: { pinned: 5, hover: 3 },
		lineStyle: "solid",
		solidStroke: ONScolours.oceanBlue,
		showBreaks: false,
	}
};
