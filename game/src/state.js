// Sunpatch Garden — game state: beds, plots, seasons, coins and the day cycle.
// One job: hold the garden and apply the player's actions to it.

import {
  BED_COLS, BED_ROWS, CROP_ORDER, CROPS, DAYS_PER_SEASON, GROW_MOISTURE_MIN,
  MOISTURE_DECAY, SEASONS, START_COINS, START_SEEDS, WATER_AMOUNT, WEATHER,
} from './config.js';

export function createGameState() {
  const plots = [];
  for (let bed = 0; bed < BED_COLS * BED_ROWS; bed++) {
    for (let i = 0; i < 12; i++) {
      plots.push({ bed, slot: i, tilled: false, crop: null, growth: 0, moisture: 0, weed: false });
    }
  }
  const state = {
    plots,
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    harvest: Object.fromEntries(CROP_ORDER.map((id) => [id, 0])),
    seasonIndex: 0,
    day: 1,
    weather: 'sunny',
    weatherByDay: { 1: 'sunny' },
    selectedTool: 'can',
    selectedSeed: 'cloudbean',
    log: ['Welcome to Sunpatch Garden! Till a plot, plant a seed, water it.'],
    muted: false,
    dayCount: 1,
    harvestedTotal: 0,
    earnedTotal: 0,
  };
  return state;
}

export function seasonOf(state) {
  return SEASONS[state.seasonIndex];
}

export function featuredCropOf(state) {
  return CROPS[seasonOf(state).featured];
}

export function sellPriceOf(state, cropId) {
  const crop = CROPS[cropId];
  return cropId === seasonOf(state).featured ? crop.sellPrice * 2 : crop.sellPrice;
}

export function stageOf(plot) {
  if (!plot.crop) return -1;
  const crop = CROPS[plot.crop];
  const p = Math.min(1, plot.growth / crop.daysToGrow);
  if (p >= 1) return 4;
  if (p >= 0.75) return 3;
  if (p >= 0.45) return 2;
  if (p >= 0.15) return 1;
  return 0;
}

export function isMature(plot) {
  return plot.crop !== null && stageOf(plot) === 4;
}

export function addLog(state, message) {
  state.log.unshift(message);
  if (state.log.length > 5) state.log.length = 5;
}

export function tillPlot(state, plot) {
  if (plot.crop) return 'That plot already has a crop growing.';
  if (plot.tilled) return 'Already tilled and ready to plant.';
  plot.tilled = true;
  plot.moisture = Math.max(plot.moisture, 15);
  addLog(state, 'Tilled a fresh plot. Plant a seed in it!');
  return null;
}

export function plantSeed(state, plot) {
  const seedId = state.selectedSeed;
  if (!plot.tilled) return 'Till the plot with the hoe first (press 1).';
  if (plot.crop) return 'Something is already growing here.';
  if ((state.seeds[seedId] ?? 0) <= 0) return `No ${CROPS[seedId].name} seeds left — buy more below.`;
  state.seeds[seedId] -= 1;
  plot.crop = seedId;
  plot.growth = 0;
  plot.moisture = Math.max(plot.moisture, 20);
  addLog(state, `Planted a ${CROPS[seedId].name} seed. Water it!`);
  return null;
}

export function waterPlot(state, plot) {
  if (!plot.tilled && !plot.crop) return 'Till the plot first so it can hold water.';
  plot.moisture = Math.min(100, plot.moisture + WATER_AMOUNT);
  if (plot.crop) addLog(state, `Watered the ${CROPS[plot.crop].name}.`);
  return null;
}

export function harvestPlot(state, plot) {
  if (!isMature(plot)) return 'Nothing ripe here yet — wait for the glow.';
  const cropId = plot.crop;
  state.harvest[cropId] += 1;
  state.harvestedTotal += 1;
  plot.crop = null;
  plot.growth = 0;
  plot.tilled = true;
  plot.moisture = Math.max(0, plot.moisture - 20);
  addLog(state, `Harvested a ${CROPS[cropId].name}! Sell it from the basket.`);
  return null;
}

export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (state.coins < crop.seedCost) return `Not enough coins for ${crop.name} seeds (${crop.seedCost}c).`;
  state.coins -= crop.seedCost;
  state.seeds[cropId] = (state.seeds[cropId] ?? 0) + 1;
  addLog(state, `Bought a ${crop.name} seed for ${crop.seedCost} coins.`);
  return null;
}

export function sellHarvest(state) {
  let total = 0;
  let count = 0;
  for (const id of CROP_ORDER) {
    const n = state.harvest[id];
    if (n > 0) {
      total += n * sellPriceOf(state, id);
      count += n;
      state.harvest[id] = 0;
    }
  }
  if (count === 0) return 'Your harvest basket is empty.';
  state.coins += total;
  state.earnedTotal += total;
  addLog(state, `Sold ${count} harvest for ${total} coins!`);
  return null;
}

export function rollWeather() {
  const total = Object.values(WEATHER).reduce((s, w) => s + w.weight, 0);
  let r = Math.random() * total;
  for (const w of Object.values(WEATHER)) {
    r -= w.weight;
    if (r <= 0) return w.id;
  }
  return 'sunny';
}

export function endDay(state) {
  // Crops grow only on days they stayed moist; rain waters everything.
  let grew = 0;
  let ripened = 0;
  for (const plot of state.plots) {
    if (plot.crop && plot.moisture >= GROW_MOISTURE_MIN) {
      const before = stageOf(plot);
      plot.growth += 1;
      grew += 1;
      if (before < 4 && stageOf(plot) === 4) ripened += 1;
    }
    plot.moisture = Math.max(0, plot.moisture - MOISTURE_DECAY);
    if (Math.random() < 0.06 && plot.tilled && !plot.crop && !plot.weed) plot.weed = true;
  }
  state.day += 1;
  state.dayCount += 1;
  if (state.day > DAYS_PER_SEASON) {
    state.day = 1;
    state.seasonIndex = (state.seasonIndex + 1) % SEASONS.length;
    state.weatherByDay = {};
    addLog(state, `A new season begins: ${seasonOf(state).name}! ${seasonOf(state).blurb}`);
  }
  state.weather = rollWeather();
  state.weatherByDay[state.day] = state.weather;
  if (state.weather === 'rain') {
    for (const plot of state.plots) plot.moisture = 100;
    addLog(state, 'Rain fell overnight — every plot is soaked.');
  }
  const bits = [];
  if (grew > 0) bits.push(`${grew} crop${grew > 1 ? 's' : ''} grew`);
  if (ripened > 0) bits.push(`${ripened} ripened`);
  addLog(state, `Day ${state.day} of ${seasonOf(state).name} — ${WEATHER[state.weather].name.toLowerCase()}.${bits.length ? ' ' + bits.join(', ') + '.' : ' The garden slept dry.'}`);
  return null;
}

export function clearWeed(state, plot) {
  if (!plot.weed) return null;
  plot.weed = false;
  addLog(state, 'Pulled a weed. The bed breathes again.');
  return null;
}
