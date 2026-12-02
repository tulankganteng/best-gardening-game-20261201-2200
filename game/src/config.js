// Sunpatch Garden — tuning data: crops, seasons, tools, weather.
// All names, art and numbers are original to this game.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

export const PLOT_COLS = 4;
export const PLOT_ROWS = 3;
export const BED_COLS = 3;
export const BED_ROWS = 2;
export const PLOT_SIZE = 58;
export const PLOT_GAP = 6;
export const BED_FRAME = 12;

// Crops: each pays off on its own schedule. daysToGrow counts watered days.
export const CROPS = {
  cloudbean: {
    id: 'cloudbean', name: 'Cloudbean', seedCost: 3, sellPrice: 9,
    daysToGrow: 2, color: '#7ec850', fruitColor: '#e8f7d9',
    blurb: 'Quick and thrifty, pops up in two watered days.',
  },
  starlettuce: {
    id: 'starlettuce', name: 'Starlettuce', seedCost: 3, sellPrice: 8,
    daysToGrow: 2, color: '#5ec85e', fruitColor: '#fff3a0',
    blurb: 'Leafy stars; cheap, fast, and cheerful.',
  },
  sunberry: {
    id: 'sunberry', name: 'Sunberry', seedCost: 4, sellPrice: 14,
    daysToGrow: 3, color: '#e8503a', fruitColor: '#ffb03a',
    blurb: 'Sun-warmed berries that glow at dusk.',
  },
  emberoot: {
    id: 'emberoot', name: 'Emberoot', seedCost: 6, sellPrice: 22,
    daysToGrow: 4, color: '#d96a1e', fruitColor: '#ff7a4d',
    blurb: 'A slow ember-orange root with a rich harvest.',
  },
  moonmelon: {
    id: 'moonmelon', name: 'Moonmelon', seedCost: 10, sellPrice: 38,
    daysToGrow: 5, color: '#7a68d8', fruitColor: '#c9b8ff',
    blurb: 'The long game: five days for a moonlit melon.',
  },
};

export const CROP_ORDER = ['cloudbean', 'starlettuce', 'sunberry', 'emberoot', 'moonmelon'];

export const SEASONS = [
  { id: 'spring', name: 'Spring', color: '#8fd694', featured: 'cloudbean',
    blurb: 'Cloudbeans pay double this season.' },
  { id: 'summer', name: 'Summer', color: '#ffcf4d', featured: 'sunberry',
    blurb: 'Sunberries pay double this season.' },
  { id: 'autumn', name: 'Autumn', color: '#e8965a', featured: 'emberoot',
    blurb: 'Emberoot pays double this season.' },
  { id: 'winter', name: 'Winter', color: '#a8c8e8', featured: 'moonmelon',
    blurb: 'Moonmelons pay double this season.' },
];

export const DAYS_PER_SEASON = 7;

export const TOOLS = {
  hoe: { id: 'hoe', name: 'Hoe', key: '1', blurb: 'Till a plot, or clear a withered crop.' },
  can: { id: 'can', name: 'Watering Can', key: '2', blurb: 'Water a plot. Crops only grow on watered days.' },
  hand: { id: 'hand', name: 'Harvest Hand', key: '3', blurb: 'Pick ripe crops into your harvest basket.' },
};

export const START_COINS = 45;
export const START_SEEDS = { cloudbean: 3, starlettuce: 2, sunberry: 1, emberoot: 0, moonmelon: 0 };
export const WATER_AMOUNT = 70;
export const MOISTURE_DECAY = 35;
export const GROW_MOISTURE_MIN = 25;
export const WEATHER = {
  sunny: { id: 'sunny', name: 'Sunny', icon: '☀', weight: 5 },
  cloudy: { id: 'cloudy', name: 'Cloudy', icon: '☁', weight: 3 },
  rain: { id: 'rain', name: 'Rain', icon: '☂', weight: 2 },
};
