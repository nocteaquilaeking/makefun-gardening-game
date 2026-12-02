// Verdant Vale — input: mouse clicks and keyboard, mapped onto tools, beds,
// shop rows and buttons. One job: turn a pointer or a key into a game action.

import { LAYOUT, TOOLS, CROPS, bedAt, cropById } from './config.js';
import { applyTool } from './garden.js';
import { buySeed, sellAll } from './state.js';

function inside(rect, x, y) {
  return x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h;
}

export function toolButtonRect(i) {
  const t = LAYOUT.toolButtons;
  return { x: t.x, y: t.y + i * (t.h + t.gap), w: t.w, h: t.h };
}

export function shopRowRect(i) {
  const s = LAYOUT.shopRows;
  return { x: s.x, y: s.y + i * (s.h + s.gap), w: s.w, h: s.h };
}

export function seedRowRect(i) {
  const s = LAYOUT.seedRows;
  return { x: s.x, y: s.y + i * (s.h + s.gap), w: s.w, h: s.h };
}

/** Handle a click at canvas-logical coordinates. Returns true if it did something. */
export function handleClick(state, px, py, playSound) {
  // night summary dismisses on any click
  if (state.summary) {
    state.summary = null;
    return true;
  }
  if (state.banner && state.banner.dismissable) state.banner = null;

  // End Day button
  if (inside(LAYOUT.endDayButton, px, py)) {
    state.requestEndDay = true;
    return true;
  }
  // Sell All button
  if (inside(LAYOUT.sellButton, px, py)) {
    sellAll(state);
    playSound('coin');
    return true;
  }
  // Help / mute buttons
  if (inside(LAYOUT.helpButton, px, py)) {
    state.helpOpen = !state.helpOpen;
    return true;
  }
  if (inside(LAYOUT.muteButton, px, py)) {
    state.muted = !state.muted;
    state.message = state.muted ? 'Sound off.' : 'Sound on.';
    return true;
  }
  // tool buttons
  for (let i = 0; i < TOOLS.length; i += 1) {
    if (inside(toolButtonRect(i), px, py)) {
      state.tool = TOOLS[i].id;
      playSound('click');
      state.message = `${TOOLS[i].name} selected — ${TOOLS[i].blurb}.`;
      return true;
    }
  }
  // seed pouch rows: pick which seed to plant
  const seedIds = Object.keys(state.seeds);
  for (let i = 0; i < seedIds.length; i += 1) {
    if (inside(seedRowRect(i), px, py)) {
      state.selectedSeed = seedIds[i];
      state.tool = 'seed';
      playSound('click');
      state.message = `${cropById(seedIds[i]).name} seeds selected.`;
      return true;
    }
  }
  // shop rows: buy a seed (and select it)
  for (let i = 0; i < 8; i += 1) {
    if (inside(shopRowRect(i), px, py)) {
      const crop = shopCropAt(i);
      if (crop) {
        if (buySeed(state, crop.id)) playSound('coin');
        return true;
      }
    }
  }
  // garden beds
  const bed = bedAt(px, py);
  if (bed) {
    const before = JSON.stringify(state.beds[bed.index]);
    const acted = applyTool(state, state.tool, bed.index);
    if (acted) {
      const sound = state.tool === 'water' ? 'water' : state.tool === 'harvest' ? 'harvest' : state.tool === 'seed' ? 'plant' : 'till';
      playSound(sound);
      spawnActionParticles(state, bed.index, state.tool);
    }
    void before;
    return true;
  }
  return false;
}

function shopCropAt(i) {
  return CROPS[i] ?? null;
}

function spawnActionParticles(state, bedIndex, tool) {
  const cols = 6;
  const col = bedIndex % cols;
  const row = Math.floor(bedIndex / cols);
  const g = LAYOUT.garden;
  const x = g.x + col * (g.bedW + g.gapX) + g.bedW / 2;
  const y = g.y + row * (g.bedH + g.gapY) + g.bedH / 2;
  const colors = { hoe: ['#8a5a3b', '#a87c4f'], seed: ['#7cc24a', '#a8d94e'], water: ['#5aa8e0', '#9fd4f5'], harvest: ['#ffd23e', '#ffb02e'] };
  const palette = colors[tool] ?? ['#ffffff'];
  for (let i = 0; i < 10; i += 1) {
    state.particles.push({
      x, y,
      vx: (state.rng() - 0.5) * 160,
      vy: -40 - state.rng() * 120,
      life: 0.7 + state.rng() * 0.4,
      maxLife: 1,
      size: 2 + state.rng() * 3,
      color: palette[i % palette.length],
    });
  }
}

/** Handle a key press. Returns true if it did something. */
export function handleKey(state, key, playSound) {
  if (state.summary) {
    state.summary = null;
    return true;
  }
  const lower = key.toLowerCase();
  if (lower === ' ') {
    state.requestEndDay = true;
    return true;
  }
  if (lower === 'h') {
    state.helpOpen = !state.helpOpen;
    return true;
  }
  if (lower === 'm') {
    state.muted = !state.muted;
    return true;
  }
  const tool = TOOLS.find((t) => t.key === key);
  if (tool) {
    state.tool = tool.id;
    playSound('click');
    state.message = `${tool.name} selected — ${tool.blurb}.`;
    return true;
  }
  return false;
}
