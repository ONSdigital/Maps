import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import { getPalette } from "./map-helpers.js";

function loadConfig(template) {
    const context = vm.createContext({});
    for (const path of ["../lib/colours.js", `../${template}/config.js`]) {
        vm.runInContext(readFileSync(new URL(path, import.meta.url), "utf8"), context, { filename: path });
    }
    context.config.debugInfo = false;
    return {
        config: context.config,
        colours: vm.runInContext("ONScolours", context)
    };
}

test("dataset switch config loads and selects the migrated palettes by value column", () => {
    const { config, colours } = loadConfig("dataset_switch_choropleth");
    const valueColumns = ["rent", "value"];
    for (const selectedValueColumn of [0, 1, "rent", "value", 0]) {
        const palette = getPalette(config, { valueColumns, selectedValueColumn });
        const isRent = selectedValueColumn === 0 || selectedValueColumn === "rent";
        assert.equal(palette, isRent ? colours.sequential.standard[5] : colours.diverging.alternative[5]);
    }
});

test("time-series config loads and keeps one sequential palette across datasets", () => {
    const { config, colours } = loadConfig("dataset_switch_time_series_choropleth");
    for (const datasetIndex of [0, 1, 0]) {
        assert.equal(getPalette(config, { datasetIndex }), colours.sequential.standard[5]);
    }
});

test("time-change config loads and switches between point and range palettes", () => {
    const { config, colours } = loadConfig("dataset_switch_time_change_choropleth");
    for (const datasetIndex of [0, 1, 0]) {
        const palette = getPalette(config, { datasetIndex });
        assert.equal(palette, datasetIndex === 0 ? colours.sequential.standard[5] : colours.diverging.standard[5]);
    }
});
