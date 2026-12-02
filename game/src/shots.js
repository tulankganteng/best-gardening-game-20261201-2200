// Sunpatch Garden — screenshot staging: ?shot=<name> presets the garden into a
// photogenic, deterministic state so the maker's screenshots are real renders
// of the game's own code. Real play never uses these presets.

import { CROPS } from './config.js';

function setPlot(state, bed, slot, patch) {
  const plot = state.plots[bed * 12 + slot];
  Object.assign(plot, { tilled: true, crop: null, growth: 0, moisture: 80, weed: false }, patch);
  return plot;
}

function plantRow(state, bed, crops) {
  // crops: array of [slot, cropId, growth]
  for (const [slot, cropId, growth] of crops) {
    setPlot(state, bed, slot, { crop: cropId, growth, moisture: 80 });
  }
}

function tillRow(state, bed, slots) {
  for (const slot of slots) setPlot(state, bed, slot, { moisture: 40 });
}

export function applyShot(state, ui, name) {
  const base = { mouseInside: true, shotPouring: true };
  if (name === 'cover') {
    // Summer day 4: every growth stage visible, can in hand over a sunberry.
    state.seasonIndex = 1;
    state.day = 4;
    state.weather = 'sunny';
    state.weatherByDay = { 1: 'sunny', 2: 'cloudy', 3: 'rain', 4: 'sunny' };
    state.coins = 128;
    state.seeds = { cloudbean: 4, starlettuce: 3, sunberry: 5, emberoot: 2, moonmelon: 1 };
    state.harvest = { cloudbean: 2, starlettuce: 0, sunberry: 3, emberoot: 0, moonmelon: 0 };
    state.harvestedTotal = 9;
    state.earnedTotal = 41;
    plantRow(state, 0, [[0, 'cloudbean', 2], [1, 'starlettuce', 1], [2, 'sunberry', 1], [5, 'cloudbean', 0]]);
    plantRow(state, 1, [[0, 'sunberry', 2], [1, 'emberoot', 3], [2, 'moonmelon', 4], [6, 'cloudbean', 0]]);
    plantRow(state, 2, [[0, 'moonmelon', 5], [1, 'emberoot', 4], [2, 'starlettuce', 2], [7, 'sunberry', 0]]);
    plantRow(state, 3, [[3, 'sunberry', 3], [4, 'cloudbean', 1], [8, 'emberoot', 2]]);
    plantRow(state, 4, [[0, 'starlettuce', 2], [5, 'moonmelon', 2], [9, 'sunberry', 2]]);
    plantRow(state, 5, [[1, 'emberoot', 4], [6, 'cloudbean', 2], [10, 'starlettuce', 0]]);
    tillRow(state, 5, [2, 3]);
    state.selectedTool = 'can';
    state.selectedSeed = 'sunberry';
    state.log = [
      'Day 4 of Summer — Sunny. 3 crops grew, 1 ripened.',
      'Rain fell overnight — every plot is soaked.',
      'Harvested a Sunberry! Sell it from the basket.',
    ];
    Object.assign(ui, base, { mouse: { x: 400, y: 140 } });
    return true;
  }
  if (name === 'plant') {
    // Spring day 1: fresh beds, first seeds in the soil, can in hand.
    state.seasonIndex = 0;
    state.day = 1;
    state.weather = 'sunny';
    state.weatherByDay = { 1: 'sunny' };
    state.coins = 45;
    state.seeds = { cloudbean: 3, starlettuce: 2, sunberry: 1, emberoot: 0, moonmelon: 0 };
    plantRow(state, 0, [[0, 'cloudbean', 0], [1, 'cloudbean', 0], [2, 'starlettuce', 0]]);
    tillRow(state, 0, [4, 5, 6]);
    tillRow(state, 1, [0, 1, 2, 3]);
    state.selectedTool = 'can';
    state.selectedSeed = 'cloudbean';
    state.log = [
      'Welcome to Sunpatch Garden! Till a plot, plant a seed, water it.',
      'Planted a Cloudbean seed. Water it!',
    ];
    Object.assign(ui, base, { mouse: { x: 60, y: 150 } });
    return true;
  }
  if (name === 'harvest') {
    // Autumn day 6: beds full of ripe crops, basket loaded, can in hand.
    state.seasonIndex = 2;
    state.day = 6;
    state.weather = 'cloudy';
    state.weatherByDay = { 1: 'sunny', 2: 'sunny', 3: 'rain', 4: 'cloudy', 5: 'sunny', 6: 'cloudy' };
    state.coins = 96;
    state.seeds = { cloudbean: 2, starlettuce: 1, sunberry: 2, emberoot: 3, moonmelon: 0 };
    state.harvest = { cloudbean: 1, starlettuce: 2, sunberry: 4, emberoot: 6, moonmelon: 2 };
    state.harvestedTotal = 23;
    state.earnedTotal = 148;
    plantRow(state, 0, [[0, 'emberoot', 4], [1, 'emberoot', 4], [2, 'sunberry', 3], [5, 'cloudbean', 2]]);
    plantRow(state, 1, [[0, 'moonmelon', 5], [1, 'emberoot', 4], [4, 'sunberry', 3]]);
    plantRow(state, 2, [[0, 'sunberry', 3], [1, 'sunberry', 3], [2, 'emberoot', 4], [6, 'cloudbean', 1]]);
    plantRow(state, 3, [[3, 'moonmelon', 4], [7, 'emberoot', 3]]);
    plantRow(state, 4, [[2, 'emberoot', 4], [8, 'sunberry', 2]]);
    plantRow(state, 5, [[0, 'cloudbean', 2], [4, 'starlettuce', 1]]);
    state.selectedTool = 'can';
    state.selectedSeed = 'emberoot';
    state.log = [
      'Day 6 of Autumn — Cloudy. 4 crops grew, 2 ripened.',
      'Harvested an Emberoot! Sell it from the basket.',
      'A new season begins soon: Emberoot pays double now.',
    ];
    Object.assign(ui, base, { mouse: { x: 750, y: 150 } });
    return true;
  }
  if (name === 'season') {
    // Winter day 7: last day of the season, calendar full, moonmelons ripe.
    state.seasonIndex = 3;
    state.day = 7;
    state.weather = 'cloudy';
    state.weatherByDay = { 1: 'sunny', 2: 'cloudy', 3: 'rain', 4: 'sunny', 5: 'cloudy', 6: 'rain', 7: 'cloudy' };
    state.coins = 174;
    state.seeds = { cloudbean: 1, starlettuce: 4, sunberry: 0, emberoot: 1, moonmelon: 2 };
    state.harvest = { cloudbean: 0, starlettuce: 3, sunberry: 1, emberoot: 2, moonmelon: 4 };
    state.harvestedTotal = 31;
    state.earnedTotal = 212;
    plantRow(state, 0, [[0, 'moonmelon', 5], [1, 'moonmelon', 4], [5, 'starlettuce', 2]]);
    plantRow(state, 1, [[2, 'emberoot', 3], [6, 'cloudbean', 1]]);
    plantRow(state, 4, [[2, 'moonmelon', 5], [3, 'moonmelon', 3], [6, 'starlettuce', 2]]);
    plantRow(state, 5, [[0, 'emberoot', 4], [8, 'cloudbean', 0]]);
    state.selectedTool = 'can';
    state.selectedSeed = 'moonmelon';
    state.log = [
      'Day 7 of Winter — Cloudy. The season ends tonight.',
      'Harvested a Moonmelon! Sell it from the basket.',
      'Moonmelons pay double this season — sell before Spring!',
    ];
    Object.assign(ui, base, { mouse: { x: 465, y: 310 } });
    return true;
  }
  return false;
}

export { CROPS };
