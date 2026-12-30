// legend.js
// Handles drawing the key scale and indicators for the map legend

export function drawKeyScale({ keyscale, breaks, colour, config, window, state }) {
    keyscale.selectAll('*').remove();

    const rangesStyle = config.legendStyle === 'ranges';
    const defaultLayout = rangesStyle ? 'vertical' : 'horizontal';
    const { legendLayout = defaultLayout } = config;
    if (legendLayout !== 'horizontal' && legendLayout !== 'vertical') {
        console.warn(`[Map Config] legendLayout must be "vertical" or "horizontal". Using "${defaultLayout}". Got:`, legendLayout);
    }
    const { mobileLegendLayout = 'horizontal' } = config;
    if (mobileLegendLayout !== 'horizontal' && mobileLegendLayout !== 'vertical') {
        console.warn('[Map Config] mobileLegendLayout must be "vertical" or "horizontal". Using "horizontal". Got:', mobileLegendLayout);
    }
    const wrapper = keyscale.node().closest('#mapwrapper');
    const mobile = wrapper && wrapper.getBoundingClientRect().width < 600;
    const vertical = mobile
        ? mobileLegendLayout === 'vertical'
        : legendLayout === 'vertical' || (legendLayout !== 'horizontal' && rangesStyle);
    window.d3.select(wrapper).classed('map-with-vertical-legend', vertical);
    if (state && state.map && state.__legendMap !== state.map && typeof window.ResizeObserver === 'function') {
        if (state.__legendResizeObserver) state.__legendResizeObserver.disconnect();
        state.__legendMap = state.map;
        state.__legendResizeObserver = new window.ResizeObserver(() => state.map.resize());
        state.__legendResizeObserver.observe(window.d3.select('#graphic').node());
    }

    const changeDisplayKeyMap = {
        legendFormat: ['changeLegendFormat', 'changeFormat'],
        legendPrefix: ['changeLegendPrefix', 'changePrefix'],
        legendSuffix: ['changeLegendSuffix', 'changeSuffix']
    };

    if (!Array.isArray(breaks) || breaks.length < 2 || breaks.some(d => typeof d !== 'number' || !Number.isFinite(d))) {
        console.error(
            "[Map Config] Legend not drawn: 'breaks' must be an array of finite numbers (e.g. [0, 10, 20]). Got:",
            breaks
        );
        return;
    }

    const keyScaleMarginBase = {
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        ...(config.keyScaleMargin || {})
    };
    const resolveBaseConfigByDataset = (key) => {
        const datasetCfg = (state && typeof state.datasetIndex === 'number' && Array.isArray(config.datasets))
            ? (config.datasets[state.datasetIndex] || config.datasets[0] || null)
            : null;
        if (datasetCfg && Object.prototype.hasOwnProperty.call(datasetCfg, key) && typeof datasetCfg[key] !== 'undefined') {
            return datasetCfg[key];
        }

        const val = config[key];
        if (!Array.isArray(val)) return val;
        if (!state) return val[0];

        const selectedIndex = (() => {
            if (typeof state.selectedValueColumn === 'number') return state.selectedValueColumn;
            if (Array.isArray(state.valueColumns) && state.selectedValueColumn) {
                const idx = state.valueColumns.indexOf(state.selectedValueColumn);
                return idx >= 0 ? idx : 0;
            }
            if (typeof state.datasetIndex === 'number') return state.datasetIndex;
            return 0;
        })();

        if (selectedIndex >= 0 && selectedIndex < val.length) return val[selectedIndex];
        return val[0];
    };

    const resolveConfigByDataset = (key) => {
        if (state && state.displayValueMode === 'change' && changeDisplayKeyMap[key]) {
            for (const changeKey of changeDisplayKeyMap[key]) {
                const changeValue = resolveBaseConfigByDataset(changeKey);
                if (changeValue !== null && typeof changeValue !== 'undefined') return changeValue;
            }
        }
        return resolveBaseConfigByDataset(key);
    };

    const legendFmt = window.d3.format(resolveConfigByDataset('legendFormat') || ',.2f');
    const legendPrefix = resolveConfigByDataset('legendPrefix') || '';
    const legendSuffix = resolveConfigByDataset('legendSuffix') || '';
    const formatLegendValue = value => legendPrefix + legendFmt(value) + legendSuffix;
    const breakRanges = breaks.slice(0, -1).map((min, index) => ({
        min,
        max: breaks[index + 1],
        index,
        isLast: index === breaks.length - 2
    }));

    if (rangesStyle) {
        const list = keyscale.append('div')
            .attr('class', 'legend-ranges')
            .classed('legend-ranges--horizontal', !vertical)
            .attr('role', 'list');
        const rows = list.selectAll('.legend-range')
            .data(breakRanges)
            .enter()
            .append('div')
            .attr('class', 'legend-range')
            .attr('role', 'listitem')
            .attr('tabindex', 0);

        rows.append('span')
            .attr('class', 'legend-range-swatch')
            .style('background-color', d => colour((d.min + d.max) / 2))
            .attr('aria-hidden', 'true');
        const formatRange = d => `${formatLegendValue(d.min)} - ${formatLegendValue(d.max)}`;
        const labels = rows.append('span').attr('class', 'legend-range-label');
        labels.append('span').attr('class', 'legend-range-label-regular').text(formatRange);
        labels.append('span').attr('class', 'legend-range-label-bold').text(formatRange);

        const highlightRange = (event, range) => {
            rows.classed('is-dimmed', d => d !== range);
            if (state && typeof state.onLegendRangeHover === 'function') state.onLegendRangeHover(range);
        };
        const clearRange = () => {
            rows.classed('is-dimmed', false);
            if (state && typeof state.onLegendRangeLeave === 'function') state.onLegendRangeLeave();
        };
        rows.on('mouseenter focus', highlightRange).on('mouseleave blur', clearRange);

        const contains = (range, value) => value !== null && value !== undefined && value !== ''
            && Number.isFinite(+value) && +value >= range.min
            && (range.isLast ? +value <= range.max : +value < range.max);
        window.moveKeyIndicator = value => {
            rows.classed('is-current', d => !state?.selectedAreaCode && contains(d, value));
        };
        window.moveKeyIndicatorSelected = value => {
            rows.classed('is-selected', d => contains(d, value))
                .attr('aria-current', d => contains(d, value) ? 'true' : null);
        };
        if (state && state.rateById) {
            window.moveKeyIndicator(state.rateById[state.hoveredAreaCode]);
            window.moveKeyIndicatorSelected(state.rateById[state.selectedAreaCode]);
        }
        return;
    }

    const tickData = breaks.map((d, i) => ({
        value: d,
        index: i,
        label: formatLegendValue(d),
        x: null
    }));

    if (vertical) {
        drawVerticalKeyScale({ keyscale, breaks, breakRanges, colour, tickData, margin: keyScaleMarginBase, window, state });
        return;
    }

    const width = window.d3.select('#graphic').node().getBoundingClientRect().width || 400;
    const height = 39;
    const getTickAnchor = (index) => {
        if (index === 0) return 'start';
        if (index === tickData.length - 1) return 'end';
        return 'middle';
    };

    const getTickBounds = (tick) => {
        const anchor = getTickAnchor(tick.index);
        if (anchor === 'start') {
            return { left: tick.labelX, right: tick.labelX + tick.width };
        }
        if (anchor === 'end') {
            return { left: tick.labelX - tick.width, right: tick.labelX };
        }
        return { left: tick.labelX - tick.width / 2, right: tick.labelX + tick.width / 2 };
    };

    const x = window.d3.scaleLinear()
        .domain([breaks[0], breaks[breaks.length - 1]])
        .range([0, width]);
    tickData.forEach(d => { d.x = d.labelX = x(d.value); });

    const scaleSvg = keyscale.append('svg')
        .attr('width', width)
        .attr('class', 'keyscale-svg');
    const tempTicks = scaleSvg
        .selectAll('text.keyscale-tick-temp')
        .data(tickData)
        .enter()
        .append('text')
        .attr('class', 'keyscale-tick keyscale-tick-temp')
        .attr('x', d => d.x)
        .attr('y', height + keyScaleMarginBase.top - 2)
        .attr('text-anchor', d => getTickAnchor(d.index))
        .attr('font-size', 13)
        .attr('fill', ONScolours.grey75)
        .style('opacity', 0)
        .text(d => d.label);
    const tickNodes = tempTicks.nodes();
    tickData.forEach((d, i) => {
        const bounds = tickNodes[i].getBBox();
        d.width = bounds.width;
        d.ascent = height + keyScaleMarginBase.top - 2 - bounds.y;
        d.descent = bounds.height - d.ascent;
        const { left, right } = getTickBounds(d);
        if (left < 0) d.labelX -= left;
        else if (right > width) d.labelX -= right - width;
    });
    tempTicks.remove();

    const minTickLabelGap = 6;
    const labelAscent = Math.max(...tickData.map(d => d.ascent));
    const labelDescent = Math.max(...tickData.map(d => d.descent));
    const rowHeight = labelAscent + labelDescent + 4;
    const rowRights = [];
    // Fill the nearest available row, alternating below and above the bar.
    tickData.forEach((d) => {
        const { left, right } = getTickBounds(d);
        let row = rowRights.findIndex(lastRight => left >= lastRight + minTickLabelGap);
        if (row === -1) row = rowRights.length;
        rowRights[row] = right;
        d.row = Math.floor(row / 2);
        d.above = row % 2 === 1;
        d.stagger = row > 0 || d.labelX !== d.x;
    });

    const aboveRows = Math.floor(rowRights.length / 2);
    const belowRows = Math.ceil(rowRights.length / 2);
    const aboveLabelGap = 20; // Leave room for the map-value indicators.
    const keyScaleMargin = {
        ...keyScaleMarginBase,
        top: keyScaleMarginBase.top + (aboveRows ? aboveLabelGap + labelAscent + (aboveRows - 1) * rowHeight : 0),
        bottom: keyScaleMarginBase.bottom + Math.max(0, belowRows - 1) * rowHeight + Math.max(0, labelDescent - 2)
    };
    tickData.forEach(d => {
        d.y = d.above
            ? keyScaleMargin.top - aboveLabelGap - d.row * rowHeight
            : keyScaleMargin.top + height - 2 + d.row * rowHeight;
    });
    scaleSvg.attr('height', height + keyScaleMargin.top + keyScaleMargin.bottom);

    drawBands(scaleSvg, breakRanges, colour, window, state)
        .attr('x', d => x(d.min))
        .attr('y', keyScaleMargin.top)
        .attr('width', d => x(d.max) - x(d.min))
        .attr('height', height - 16);

    if (tickData.some(d => d.stagger)) {
        scaleSvg.selectAll('line.keyscale-tick-leader')
            .data(tickData.filter(d => d.stagger))
            .enter()
            .append('line')
            .attr('class', 'keyscale-tick-leader')
            .attr('x1', d => d.x)
            .attr('x2', d => d.labelX)
            .attr('y1', d => keyScaleMargin.top + (d.above ? 0 : height - 16))
            .attr('y2', d => d.above ? d.y + labelDescent : d.y - labelAscent)
            .attr('stroke', ONScolours.grey75)
            .attr('stroke-width', 1.1)
            .attr('stroke-dasharray', '2,2');
    }

    // Draw the ticks with staggered positions
    scaleSvg.selectAll('text.keyscale-tick')
        .data(tickData)
        .enter()
        .append('text')
        .attr('class', d => 'keyscale-tick' + (d.stagger ? ' keyscale-tick-stagger' : ''))
        .attr('x', d => d.labelX)
        .attr('y', d => d.y)
        .attr('text-anchor', d => getTickAnchor(d.index))
        .attr('font-size', 13)
        .attr('fill', ONScolours.grey75)
        .text(d => d.label);

    addIndicators(scaleSvg, window, val => `translate(${x(val)},${keyScaleMargin.top + height / 2 - 10})`);
    restoreIndicators(window, state);
}

function drawVerticalKeyScale({ keyscale, breaks, breakRanges, colour, tickData, margin, window, state }) {
    const mapHeight = window.d3.select('#graphic').node().getBoundingClientRect().height;
    const height = mapHeight || 204 + margin.top + margin.bottom;
    const top = Math.min(margin.top + 12, height / 2);
    const bottom = Math.max(top, height - margin.bottom - 12);
    const gap = Math.min(18, (bottom - top) / (breaks.length - 1));
    const barX = margin.left + 18;
    const barWidth = 23;
    const barRight = barX + barWidth;
    const labelX = barRight + 10;
    const y = window.d3.scaleLinear()
        .domain([breaks[0], breaks[breaks.length - 1]])
        .range([top, bottom])
        .clamp(true);
    let previousY = top - gap;
    tickData.forEach((tick, i) => {
        tick.y = y(tick.value);
        const latestY = bottom - (tickData.length - 1 - i) * gap;
        tick.labelY = previousY = Math.max(previousY + gap, Math.min(tick.y, latestY));
    });

    const svg = keyscale.append('svg').attr('class', 'keyscale-svg keyscale-svg--vertical');
    drawBands(svg, breakRanges, colour, window, state)
        .attr('x', barX)
        .attr('y', d => y(d.min))
        .attr('width', barWidth)
        .attr('height', d => y(d.max) - y(d.min));
    svg.selectAll('.keyscale-tick-leader')
        .data(tickData)
        .join('line')
        .attr('class', 'keyscale-tick-leader')
        .attr('x1', barRight)
        .attr('x2', labelX - 2)
        .attr('y1', d => d.y)
        .attr('y2', d => d.labelY)
        .attr('stroke', ONScolours.grey75);
    const ticks = svg.selectAll('.keyscale-tick')
        .data(tickData)
        .join('text')
        .attr('class', 'keyscale-tick')
        .attr('x', labelX)
        .attr('y', d => d.labelY)
        .attr('dominant-baseline', 'middle')
        .attr('font-size', 13)
        .attr('fill', ONScolours.grey75)
        .text(d => d.label);
    const width = Math.ceil(labelX + Math.max(...ticks.nodes().map(node => node.getBBox().width)) + margin.right + 2);
    svg.attr('width', width).attr('height', height).attr('viewBox', `0 0 ${width} ${height}`);

    addIndicators(svg, window, val => `translate(${barX},${y(val)}) rotate(-90)`);
    restoreIndicators(window, state);
}

function restoreIndicators(window, state) {
    if (state && state.rateById) {
        window.moveKeyIndicator(state.rateById[state.hoveredAreaCode]);
        if (state.selectedAreaCode !== state.hoveredAreaCode) {
            window.moveKeyIndicatorSelected(state.rateById[state.selectedAreaCode]);
        }
    }
}

function drawBands(svg, ranges, colour, window, state) {
    const bands = svg.selectAll('rect.keyscale-rect')
        .data(ranges)
        .join('rect')
        .attr('fill', d => colour((d.min + d.max) / 2))
        .attr('class', 'keyscale-rect');
    return bands.on('mouseenter', (event, range) => {
        bands.classed('is-dimmed', d => d !== range).classed('is-hovered', d => d === range);
        if (state && typeof state.onLegendRangeHover === 'function') state.onLegendRangeHover(range);
    }).on('mouseleave', () => {
        bands.classed('is-dimmed', false).classed('is-hovered', false);
        if (state && typeof state.onLegendRangeLeave === 'function') state.onLegendRangeLeave();
    });
}

function addIndicators(svg, window, transform) {
    const addIndicator = (id, opacity) => {
        const indicator = svg.append('polygon')
            .attr('id', id)
            .attr('points', '-9,-14 9,-14 0,0')
            .attr('fill', ONScolours.white)
            .attr('stroke', ONScolours.black)
            .attr('stroke-width', 2.4)
            .attr('stroke-linejoin', 'round')
            .attr('opacity', opacity)
            .style('display', 'none');
        return val => {
            if (val === undefined || val === null || isNaN(val)) {
                indicator.style('display', 'none');
                return;
            }
            indicator.attr('transform', transform(val))
                .raise()
                .style('display', null);
        };
    };
    window.moveKeyIndicator = addIndicator('key-indicator', 1);
    window.moveKeyIndicatorSelected = addIndicator('key-indicator-selected', 0.5);
}
