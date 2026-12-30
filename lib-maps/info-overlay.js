import { clearAreaSelection, getConfigValue, setSearchText, updateKeyInfo } from './map-helpers.js';

export function setupInfoOverlay(state, config) {
    if (config.showKeyInfo === false || (typeof config.showKeyInfo !== 'boolean' && config.keyInfo === false)) return;
    const overlay = document.getElementById('map-info-overlay');
    const stage = document.getElementById('mapstage');
    const close = document.getElementById('map-info-close');
    let tooltip = stage.querySelector('.map-info-tooltip');
    if (!tooltip) {
        tooltip = document.createElement('div');
        tooltip.className = 'map-info-overlay map-info-tooltip';
        tooltip.setAttribute('role', 'tooltip');
        tooltip.hidden = true;
        tooltip.append(document.createElement('strong'), document.createElement('span'));
        stage.appendChild(tooltip);
    }
    state.infoOverlay = true;

    function setMode(mode) {
        overlay.hidden = mode === 'hidden';
        overlay.classList.toggle('is-hover', mode === 'hover');
        overlay.classList.toggle('is-pinned', mode === 'pinned');
        close.hidden = mode !== 'pinned';
        if (mode !== 'hover') {
            overlay.style.left = '';
            overlay.style.top = '';
            overlay.style.bottom = '';
        }
    }

    state.onKeyInfoUpdated = (value, areaName) => {
        tooltip.hidden = true;
        setMode(state.selectedAreaCode ? 'pinned' : (state.hoveredAreaCode || areaName ? 'hover' : 'hidden'));
    };
    state.onAreaSelected = ({ code }) => {
        tooltip.hidden = true;
        if (!code && overlay.contains(document.activeElement)) close.blur();
        setMode(code ? 'pinned' : 'hidden');
    };

    close.onclick = () => {
        setSearchText('');
        clearAreaSelection(state, config.geoLayer);
        state.hoveredAreaCode = null;
        state.selectedAreaCode = null;
        state.selectedAreaName = null;
        updateKeyInfo(undefined, undefined, state);
    };

    state.onAreaHovered = ({ code, areaName, value, event }) => {
        tooltip.hidden = true;
        if (state.selectedAreaCode) {
            if (code === state.selectedAreaCode) return;
            const name = document.createElement('strong');
            name.textContent = areaName;
            const hasValue = value !== null && value !== undefined && value !== '' && Number.isFinite(+value);
            if (hasValue) {
                const label = (getConfigValue('valuePrefix', state) || '')
                    + d3.format(getConfigValue('valueFormat', state) || ',.0f')(value)
                    + (getConfigValue('valueSuffix', state) || '');
                tooltip.replaceChildren(name, document.createTextNode(` ${label}`));
            } else {
                const prefix = getConfigValue('unavailablePrefix', state) || '';
                const suffix = getConfigValue('unavailableSuffix', state) ?? (prefix ? '' : 'Unavailable');
                tooltip.replaceChildren(document.createTextNode(`${prefix} `), name, document.createTextNode(` ${suffix}`));
            }
            tooltip.hidden = false;
            positionNearPointer(tooltip, event);
        } else {
            positionNearPointer(overlay, event);
        }
    };
    state.onAreaHoverLeave = () => { tooltip.hidden = true; };

    function positionNearPointer(boxElement, event) {
        const pointer = event.originalEvent;
        if (!pointer) return;
        const bounds = stage.getBoundingClientRect();
        const box = boxElement.getBoundingClientRect();
        const gutter = 12;
        const x = pointer.clientX - bounds.left;
        const y = pointer.clientY - bounds.top;
        let left = x + 26;
        if (left + box.width > bounds.width - gutter) left = x - 26 - box.width;
        left = Math.max(gutter, Math.min(left, bounds.width - box.width - gutter));
        const top = Math.max(gutter, Math.min(y - 14, bounds.height - box.height - gutter));
        boxElement.style.left = `${Math.round(left)}px`;
        boxElement.style.top = `${Math.round(top)}px`;
        boxElement.style.bottom = 'auto';
    }
}
