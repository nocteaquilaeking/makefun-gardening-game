// Verdant Vale — garden: the 6x4 beds, soil moisture, and the four tool actions.
// One job: what happens when a tool meets a bed. Nothing here draws or listens.

import { WATER_AMOUNT, MOISTURE_MAX, cropById } from './config.js';
import { addHarvest, sellPriceOf } from './state.js';

/** Growth stage 0..4 from progress 0..1: seed, sprout, leafy, budding, ripe. */
export function stageOf(progress) {
  if (progress >= 1) return 4;
  return Math.min(3, Math.floor(progress * 4));
}

export function stageName(stage) {
  return ['Seed', 'Sprout', 'Leafy', 'Budding', 'Ripe'][stage] ?? 'Seed';
}

/** How fast a crop grows today: dry soil stalls it, Winter slows all but Moonbloom. */
export function growthRate(state, crop) {
  let rate = 1;
  if (state.weather === 'snowy') rate *= 0.5;
  if (crop.id === 'moonbloom' && state.weather === 'snowy') rate = 1.2;
  return rate;
}

export function canGrowHere(state, crop) {
  // Moonbloom only thrives in Winter; other crops slow down in Winter.
  if (crop.id === 'moonbloom') return true;
  return true;
}

export function tillBed(state, index) {
  const bed = state.beds[index];
  if (bed.tilled) {
    state.message = 'That bed is already tilled.';
    return false;
  }
  bed.tilled = true;
  bed.moisture = Math.max(bed.moisture, 20);
  bed.pop = 1;
  state.message = 'Bed tilled — ready for seeds.';
  return true;
}

export function plantSeed(state, index) {
  const bed = state.beds[index];
  const crop = cropById(state.selectedSeed);
  if (!crop) return false;
  if (!bed.tilled) {
    state.message = 'Till the bed with the Hoe first.';
    return false;
  }
  if (bed.crop) {
    state.message = 'Something already grows here.';
    return false;
  }
  if ((state.seeds[crop.id] ?? 0) <= 0) {
    state.message = `No ${crop.name} seeds left — buy some in the Seed Shop.`;
    return false;
  }
  state.seeds[crop.id] -= 1;
  bed.crop = crop.id;
  bed.progress = 0;
  bed.pop = 1;
  state.message = `Planted ${crop.name}. Water it so it grows!`;
  return true;
}

export function waterBed(state, index) {
  const bed = state.beds[index];
  if (!bed.tilled) {
    state.message = 'Nothing to water — till the bed first.';
    return false;
  }
  const before = bed.moisture;
  bed.moisture = Math.min(MOISTURE_MAX, bed.moisture + WATER_AMOUNT);
  bed.pop = 0.6;
  if (state.weather === 'rainy' && before > 70) {
    state.message = 'The rain already soaked this bed — careful not to overwater!';
  } else {
    state.message = bed.crop ? `Watered the ${cropById(bed.crop).name}.` : 'Watered the soil.';
  }
  return true;
}

export function harvestBed(state, index) {
  const bed = state.beds[index];
  if (!bed.crop) {
    state.message = 'Nothing grows here yet.';
    return null;
  }
  const crop = cropById(bed.crop);
  if (stageOf(bed.progress) < 4) {
    state.message = `${crop.name} is ${stageName(stageOf(bed.progress))} — not ripe yet.`;
    return null;
  }
  const price = sellPriceOf(state, crop.id);
  addHarvest(state, crop.id, 1);
  bed.pop = 1;
  const floater = { bed: index, text: `+${price} coins`, life: 1, maxLife: 1 };
  state.floaters.push(floater);
  state.message = `Harvested ${crop.name}! Worth ${price} coins at market.`;
  if (crop.regrows) {
    bed.progress = 0.6; // strawberries keep fruiting
    state.message = `Harvested ${crop.name}! It will regrow — worth ${price} coins.`;
  } else {
    bed.crop = null;
    bed.progress = 0;
  }
  return { crop: crop.id, price };
}

/** Apply one tool to one bed; returns true when the action did something. */
export function applyTool(state, tool, index) {
  if (tool === 'hoe') return tillBed(state, index);
  if (tool === 'seed') return plantSeed(state, index);
  if (tool === 'water') return waterBed(state, index);
  if (tool === 'harvest') return harvestBed(state, index) !== null;
  return false;
}

/** End-of-day garden step: moisture moves with the weather, crops grow on wet soil. */
export function advanceGarden(state, weather) {
  const dry = { sunny: 35, cloudy: 20, rainy: -50, windy: 25, snowy: -10 }[weather] ?? 25;
  let grown = 0;
  let stalled = 0;
  for (const bed of state.beds) {
    bed.moisture = Math.max(0, Math.min(MOISTURE_MAX, bed.moisture - dry));
    if (!bed.crop) continue;
    const crop = cropById(bed.crop);
    if (bed.moisture <= 0) { stalled += 1; continue; }
    const rate = growthRate(state, crop);
    const before = stageOf(bed.progress);
    bed.progress = Math.min(1, bed.progress + (rate / crop.days));
    if (stageOf(bed.progress) > before) grown += 1;
  }
  return { grown, stalled };
}
