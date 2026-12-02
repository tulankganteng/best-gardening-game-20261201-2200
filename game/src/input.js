// Sunpatch Garden — input: mouse clicks and keyboard, mapped onto the garden.
// One job: turn pointer and key events into game actions.

import { CROP_ORDER, CROPS } from './config.js';
import { LAYOUT, plotAt, seedRowAt, toolAt } from './render.js';
import {
  buySeed, clearWeed, endDay, harvestPlot, isMature, plantSeed,
  sellHarvest, tillPlot, waterPlot,
} from './state.js';
import { sfxCoin, sfxError, sfxHarvest, sfxPlant, sfxWater } from './audio.js';

function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function useToolOnPlot(state, plot, ui) {
  let msg = null;
  let sound = null;
  if (plot.weed && state.selectedTool === 'hoe') {
    msg = clearWeed(state, plot);
    sound = sfxPlant;
  } else if (state.selectedTool === 'hoe') {
    msg = tillPlot(state, plot);
    sound = sfxPlant;
  } else if (state.selectedTool === 'can') {
    if (isMature(plot)) {
      msg = harvestPlot(state, plot);
      sound = sfxHarvest;
    } else {
      msg = waterPlot(state, plot);
      sound = sfxWater;
    }
  } else if (isMature(plot)) {
    msg = harvestPlot(state, plot);
    sound = sfxHarvest;
  } else if (!plot.tilled) {
    msg = 'Till this plot with the hoe first (press 1).';
  } else if (plot.crop) {
    msg = 'Still growing — keep it watered and it will ripen.';
  } else {
    msg = plantSeed(state, plot);
    sound = sfxPlant;
  }
  if (msg) {
    state.log.unshift(msg);
    if (state.log.length > 5) state.log.length = 5;
    sfxError(state);
  } else if (sound) {
    sound(state);
  }
  ui.flashPlot = plot;
  ui.flashUntil = performance.now() + 220;
}

export function attachInput(canvas, state, ui) {
  function toGameCoords(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  canvas.addEventListener('pointermove', (e) => {
    const p = toGameCoords(e);
    ui.mouse = p;
    ui.mouseInside = true;
    const hit = plotAt(p.x, p.y);
    ui.hoverPlot = hit ? state.plots[hit.bed * 12 + hit.slot] : null;
  });
  canvas.addEventListener('pointerleave', () => {
    ui.mouseInside = false;
    ui.hoverPlot = null;
  });
  canvas.addEventListener('pointerdown', (e) => {
    const p = toGameCoords(e);
    ui.mouse = p;
    ui.mouseDown = true;
    handleClick(state, ui, p.x, p.y);
  });
  window.addEventListener('pointerup', () => {
    ui.mouseDown = false;
  });

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const k = e.key.toLowerCase();
    if (k === '1') state.selectedTool = 'hoe';
    else if (k === '2') state.selectedTool = 'can';
    else if (k === '3') state.selectedTool = 'hand';
    else if (k >= '4' && k <= '8') {
      const idx = Number(k) - 4;
      if (idx < CROP_ORDER.length) {
        state.selectedSeed = CROP_ORDER[idx];
        state.selectedTool = 'hand';
      }
    } else if (k === ' ' || k === 'enter') {
      e.preventDefault();
      endDay(state);
    } else if (k === 's') {
      const msg = sellHarvest(state);
      if (msg) {
        state.log.unshift(msg);
        sfxError(state);
      } else sfxCoin(state);
    } else if (k === 'm') {
      state.muted = !state.muted;
    }
  });
}

function handleClick(state, ui, x, y) {
  if (inRect(x, y, LAYOUT.endDayBtn)) {
    endDay(state);
    return;
  }
  if (inRect(x, y, LAYOUT.muteBtn)) {
    state.muted = !state.muted;
    return;
  }
  if (inRect(x, y, LAYOUT.sellBtn)) {
    const msg = sellHarvest(state);
    if (msg) {
      state.log.unshift(msg);
      sfxError(state);
    } else sfxCoin(state);
    return;
  }
  const tool = toolAt(x, y);
  if (tool) {
    state.selectedTool = tool;
    return;
  }
  const seedId = seedRowAt(x, y);
  if (seedId) {
    // Clicking the Buy button area buys; clicking the row selects the seed.
    if (x >= LAYOUT.sideX + LAYOUT.sideW - 66) {
      const msg = buySeed(state, seedId);
      if (msg) {
        state.log.unshift(msg);
        sfxError(state);
      } else sfxCoin(state);
    } else {
      state.selectedSeed = seedId;
      state.selectedTool = 'hand';
    }
    return;
  }
  const hit = plotAt(x, y);
  if (hit) {
    const plot = state.plots[hit.bed * 12 + hit.slot];
    useToolOnPlot(state, plot, ui);
  }
}

export { CROPS };
