// Verdant Vale — state: one object holding the whole game, plus the pure helpers
// that move it between days and keep the economy honest. No drawing here.

import { CROPS, SEASONS, START_COINS, START_SEEDS, QUEST_TARGETS, cropById } from './config.js';

/** A tiny seeded RNG so screenshot scenes replay exactly. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function emptyBed() {
  return { tilled: false, crop: null, progress: 0, moisture: 0, pop: 0 };
}

export function createState(seed = 20261202) {
  const rng = mulberry32(seed);
  const state = {
    seed,
    rng,
    seasonIndex: 0,
    day: 1, // 1..7 inside the season
    coins: START_COINS,
    coinsEarned: 0,
    score: 0,
    level: 1,
    seeds: { ...START_SEEDS },
    selectedSeed: 'radish',
    harvest: {},
    tool: 'water',
    beds: Array.from({ length: 24 }, () => emptyBed()),
    weather: 'sunny',
    prices: {},
    quest: null,
    questDoneToday: false,
    message: 'Welcome to Verdant Vale! Till a bed, plant a seed, water it.',
    floaters: [],
    particles: [],
    banner: null,
    summary: null,
    helpOpen: false,
    shopOpen: true,
    muted: false,
    daysPlayed: 0,
    harvestedTotal: 0,
    hoverBed: -1,
  };
  for (const crop of CROPS) state.prices[crop.id] = crop.sellPrice;
  state.quest = rollQuest(state);
  return state;
}

export function seasonOf(state) {
  return SEASONS[state.seasonIndex];
}

export function dayOfYear(state) {
  return state.seasonIndex * 7 + state.day;
}

export function daysLeftInSeason(state) {
  return SEASONS[state.seasonIndex].days - state.day;
}

/** Pick tomorrow's weather from the season's weights. */
export function rollWeather(state) {
  const weights = seasonOf(state).weather;
  const keys = Object.keys(weights);
  let roll = state.rng();
  for (const key of keys) {
    roll -= weights[key];
    if (roll <= 0) return key;
  }
  return keys[0];
}

/** Market prices drift a little each morning. */
export function driftPrices(state) {
  for (const crop of CROPS) {
    const factor = 0.8 + state.rng() * 0.45;
    state.prices[crop.id] = Math.max(2, Math.round(crop.sellPrice * factor));
  }
}

export function rollQuest(state) {
  const crop = CROPS[Math.floor(state.rng() * CROPS.length)];
  const target = QUEST_TARGETS[Math.floor(state.rng() * QUEST_TARGETS.length)];
  return {
    crop: crop.id,
    cropName: crop.name,
    target,
    progress: 0,
    reward: 12 + target * 4,
    done: false,
  };
}

/** Coins earned also feed score and garden level. */
export function addCoins(state, amount, reason) {
  state.coins += amount;
  if (amount > 0) {
    state.coinsEarned += amount;
    state.score += amount;
    const nextLevel = 1 + Math.floor(state.score / 120);
    if (nextLevel > state.level) {
      state.level = nextLevel;
      state.message = `Garden level ${nextLevel}! The vale blooms brighter.`;
    }
  }
  if (reason) state.message = reason;
}

export function sellPriceOf(state, cropId) {
  const crop = cropById(cropId);
  let price = state.prices[cropId] ?? crop.sellPrice;
  if (crop.season === seasonOf(state).name) price = Math.round(price * crop.bonus);
  return price;
}

export function addHarvest(state, cropId, count) {
  state.harvest[cropId] = (state.harvest[cropId] ?? 0) + count;
  state.harvestedTotal += count;
  if (state.quest && !state.quest.done && state.quest.crop === cropId) {
    state.quest.progress += count;
    if (state.quest.progress >= state.quest.target) {
      state.quest.done = true;
      addCoins(state, state.quest.reward, `Quest done! Harvested ${state.quest.target} ${state.quest.cropName} — +${state.quest.reward} coins.`);
    }
  }
}

export function basketValue(state) {
  let total = 0;
  for (const [id, count] of Object.entries(state.harvest)) total += sellPriceOf(state, id) * count;
  return total;
}

export function sellAll(state) {
  const value = basketValue(state);
  if (value <= 0) {
    state.message = 'Your basket is empty — harvest something first.';
    return 0;
  }
  state.harvest = {};
  addCoins(state, value, `Sold the harvest at market for +${value} coins!`);
  return value;
}

export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (!crop) return false;
  if (state.coins < crop.seedPrice) {
    state.message = `Not enough coins for ${crop.name} seeds (${crop.seedPrice} coins).`;
    return false;
  }
  state.coins -= crop.seedPrice;
  state.seeds[cropId] = (state.seeds[cropId] ?? 0) + 1;
  state.selectedSeed = cropId;
  state.tool = 'seed';
  state.message = `Bought 1 ${crop.name} seed for ${crop.seedPrice} coins.`;
  return true;
}
