// Verdant Vale — config: crops, seasons, weather, prices and the screen layout.
// One job: every number the rest of the game reads lives here, so tuning never
// touches game logic.

export const VIEW = { width: 1280, height: 800 };

// --- layout (shared by render.js and input.js, so clicks land where art is) ---
export const LAYOUT = {
  topBar: { x: 0, y: 0, w: 1280, h: 72 },
  leftPanel: { x: 0, y: 72, w: 204, h: 728 },
  rightPanel: { x: 984, y: 72, w: 296, h: 728 },
  garden: { x: 212, y: 92, bedW: 120, bedH: 138, gapX: 8, gapY: 10, cols: 6, rows: 4 },
  endDayButton: { x: 1072, y: 732, w: 192, h: 56 },
  sellButton: { x: 1000, y: 660, w: 264, h: 40 },
  helpButton: { x: 212, y: 732, w: 120, h: 40 },
  muteButton: { x: 344, y: 732, w: 120, h: 40 },
  shopRows: { x: 992, y: 122, w: 280, h: 34, gap: 2 },
  seedRows: { x: 8, y: 424, w: 188, h: 26, gap: 2 },
  toolButtons: { x: 8, y: 100, w: 188, h: 56, gap: 8 },
};

export function bedRect(col, row) {
  const g = LAYOUT.garden;
  return {
    x: g.x + col * (g.bedW + g.gapX),
    y: g.y + row * (g.bedH + g.gapY),
    w: g.bedW,
    h: g.bedH,
  };
}

export function bedAt(px, py) {
  const g = LAYOUT.garden;
  for (let row = 0; row < g.rows; row += 1) {
    for (let col = 0; col < g.cols; col += 1) {
      const r = bedRect(col, row);
      if (px >= r.x && px < r.x + r.w && py >= r.y && py < r.y + r.h) return { col, row, index: row * g.cols + col };
    }
  }
  return null;
}

// --- crops: 8 crops on different schedules and payoffs ---
// days: days of watered growth to ripen. sell: base market price per unit.
// season: the season that pays the bonus multiplier. regrows: harvest leaves a
// budding plant behind instead of clearing the bed.
export const CROPS = [
  { id: 'radish', name: 'Radish', days: 1, seedPrice: 3, sellPrice: 8, leaf: '#3f9e4d', fruit: '#e14b5a', season: 'Spring', bonus: 1.5, regrows: false, blurb: 'Fast and cheap' },
  { id: 'lettuce', name: 'Lettuce', days: 2, seedPrice: 4, sellPrice: 12, leaf: '#7cc24a', fruit: '#a8d94e', season: 'Spring', bonus: 1.5, regrows: false, blurb: 'Crisp leaves' },
  { id: 'carrot', name: 'Carrot', days: 2, seedPrice: 5, sellPrice: 14, leaf: '#4d8f3a', fruit: '#f08a2e', season: 'Summer', bonus: 1.5, regrows: false, blurb: 'Sweet roots' },
  { id: 'tomato', name: 'Tomato', days: 3, seedPrice: 8, sellPrice: 24, leaf: '#3e8f3e', fruit: '#e23b2e', season: 'Summer', bonus: 1.5, regrows: false, blurb: 'Sun-ripened' },
  { id: 'strawberry', name: 'Strawberry', days: 3, seedPrice: 10, sellPrice: 20, leaf: '#4da34d', fruit: '#ff5a7a', season: 'Summer', bonus: 1.5, regrows: true, blurb: 'Regrows after picking' },
  { id: 'corn', name: 'Corn', days: 4, seedPrice: 12, sellPrice: 34, leaf: '#5da83c', fruit: '#ffd23e', season: 'Autumn', bonus: 1.5, regrows: false, blurb: 'Tall golden stalks' },
  { id: 'pumpkin', name: 'Pumpkin', days: 5, seedPrice: 18, sellPrice: 55, leaf: '#4a7d33', fruit: '#f07b1d', season: 'Autumn', bonus: 2, regrows: false, blurb: 'Big Autumn payout' },
  { id: 'moonbloom', name: 'Moonbloom', days: 4, seedPrice: 15, sellPrice: 45, leaf: '#7a6fd0', fruit: '#cfd6ff', season: 'Winter', bonus: 2, regrows: false, blurb: 'Glows in Winter' },
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id) ?? null;
}

// --- seasons: 4 seasons x 7 days = a 28-day year ---
export const SEASONS = [
  { name: 'Spring', days: 7, sky: '#bfe3c0', grass: '#7cb85c', soil: '#8a5a3b', accent: '#ff8fb0', weather: { sunny: 0.45, cloudy: 0.25, rainy: 0.2, windy: 0.1 } },
  { name: 'Summer', days: 7, sky: '#ffe9a8', grass: '#6faf4a', soil: '#7d4f33', accent: '#ffb02e', weather: { sunny: 0.6, cloudy: 0.15, rainy: 0.15, windy: 0.1 } },
  { name: 'Autumn', days: 7, sky: '#f2c98f', grass: '#a8873f', soil: '#6e452c', accent: '#e2701d', weather: { sunny: 0.3, cloudy: 0.3, rainy: 0.25, windy: 0.15 } },
  { name: 'Winter', days: 7, sky: '#dfe9f2', grass: '#8fae9e', soil: '#5d4636', accent: '#8fa8ff', weather: { sunny: 0.25, cloudy: 0.3, rainy: 0.1, windy: 0.2, snowy: 0.15 } },
];

export const WEATHER = {
  sunny: { label: 'Sunny', icon: 'sun', dry: 35, growth: 1 },
  cloudy: { label: 'Cloudy', icon: 'cloud', dry: 20, growth: 1 },
  rainy: { label: 'Rainy', icon: 'rain', dry: -50, growth: 1 },
  windy: { label: 'Windy', icon: 'wind', dry: 25, growth: 1 },
  snowy: { label: 'Snowy', icon: 'snow', dry: -10, growth: 0.5 },
};

// --- tools ---
export const TOOLS = [
  { id: 'hoe', name: 'Hoe', key: '1', blurb: 'Till a bed' },
  { id: 'seed', name: 'Seeds', key: '2', blurb: 'Plant a seed' },
  { id: 'water', name: 'Watering Can', key: '3', blurb: 'Water a bed' },
  { id: 'harvest', name: 'Harvest', key: '4', blurb: 'Pick ripe crops' },
];

export const START_COINS = 40;
export const START_SEEDS = { radish: 3, lettuce: 2, carrot: 1 };
export const WATER_AMOUNT = 60;
export const MOISTURE_MAX = 100;
export const QUEST_TARGETS = [3, 4, 5, 6];
