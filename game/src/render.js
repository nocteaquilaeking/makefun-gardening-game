// Verdant Vale — render: everything the player sees, drawn in code on one canvas.
// One job: turn state into a picture. No game logic lives here.

import { CROPS, LAYOUT, SEASONS, TOOLS, VIEW, bedRect, cropById } from './config.js';
import { stageOf, stageName } from './garden.js';
import { drawCrop } from './crops.js';
import { basketValue, seasonOf, sellPriceOf } from './state.js';
import { seedRowRect, shopRowRect, toolButtonRect } from './input.js';

const INK = '#2e2a22';
const PANEL = 'rgba(255, 251, 240, 0.92)';
const PANEL_EDGE = '#c9b48a';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PANEL;
  rr(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = PANEL_EDGE;
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function text(ctx, s, x, y, size, color, align = 'left', weight = '600') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

export function draw(state, ctx, time) {
  const season = seasonOf(state);
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawSky(ctx, season, time);
  drawTopBar(state, ctx, season);
  drawLeftPanel(state, ctx, time);
  drawGarden(state, ctx, season, time);
  drawRightPanel(state, ctx);
  drawBottomBar(state, ctx);
  drawWeather(state, ctx, time);
  drawFloaters(state, ctx);
  drawParticles(state, ctx);
  drawCursorTool(state, ctx);
  if (state.banner) drawBanner(state, ctx, time);
  if (state.summary) drawSummary(state, ctx);
  if (state.helpOpen) drawHelp(state, ctx);
}

function drawSky(ctx, season, time) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, season.sky);
  g.addColorStop(1, '#f7f3e6');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // soft sun
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath();
  ctx.arc(1180, 40, 26 + Math.sin(time / 900) * 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  void time;
}

function weatherIcon(ctx, weather, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  if (weather === 'sunny') {
    ctx.fillStyle = '#ffb02e';
    ctx.beginPath(); ctx.arc(0, 0, size * 0.45, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffb02e'; ctx.lineWidth = 2.5;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * size * 0.6, Math.sin(a) * size * 0.6);
      ctx.lineTo(Math.cos(a) * size * 0.85, Math.sin(a) * size * 0.85);
      ctx.stroke();
    }
  } else if (weather === 'cloudy' || weather === 'rainy' || weather === 'snowy') {
    ctx.fillStyle = weather === 'rainy' ? '#8fa8bf' : '#e8e8e8';
    ctx.beginPath();
    ctx.arc(-size * 0.3, size * 0.1, size * 0.35, 0, Math.PI * 2);
    ctx.arc(size * 0.2, -size * 0.1, size * 0.45, 0, Math.PI * 2);
    ctx.arc(size * 0.35, size * 0.15, size * 0.3, 0, Math.PI * 2);
    ctx.fill();
    if (weather === 'rainy') {
      ctx.strokeStyle = '#5aa8e0'; ctx.lineWidth = 2;
      for (let i = -1; i <= 1; i += 1) {
        ctx.beginPath(); ctx.moveTo(i * size * 0.3, size * 0.4); ctx.lineTo(i * size * 0.3 - 3, size * 0.7); ctx.stroke();
      }
    }
    if (weather === 'snowy') {
      ctx.fillStyle = '#ffffff';
      for (let i = -1; i <= 1; i += 1) { ctx.beginPath(); ctx.arc(i * size * 0.35, size * 0.55, 2.5, 0, Math.PI * 2); ctx.fill(); }
    }
  } else if (weather === 'windy') {
    ctx.strokeStyle = '#7a9a6a'; ctx.lineWidth = 2.5;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-size * 0.5, (i - 1) * size * 0.35);
      ctx.quadraticCurveTo(0, (i - 1) * size * 0.35 - 6, size * 0.5, (i - 1) * size * 0.35);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawTopBar(state, ctx, season) {
  ctx.fillStyle = 'rgba(46, 42, 34, 0.88)';
  ctx.fillRect(0, 0, VIEW.width, LAYOUT.topBar.h);
  // title
  ctx.fillStyle = '#7cc24a';
  ctx.beginPath(); ctx.ellipse(28, 30, 12, 7, -0.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(28, 44, 12, 7, 0.6, 0, Math.PI * 2); ctx.fill();
  text(ctx, 'VERDANT VALE', 48, 28, 24, '#fff8e7', 'left', '800');
  text(ctx, 'Seasons of the Seedkeeper', 48, 52, 12, '#d8c9a3');
  // season calendar — always on screen
  const calX = 400;
  panel(ctx, calX, 8, 480, 56);
  text(ctx, season.name, calX + 18, 26, 19, INK, 'left', '800');
  text(ctx, `Day ${state.day} of 7`, calX + 18, 50, 13, '#6a5c42');
  weatherIcon(ctx, state.weather, calX + 190, 30, 22);
  text(ctx, { sunny: 'Sunny', cloudy: 'Cloudy', rainy: 'Rainy', windy: 'Windy', snowy: 'Snowy' }[state.weather] ?? state.weather, calX + 212, 30, 14, INK);
  const left = 7 - state.day;
  text(ctx, left === 0 ? 'Last day of the season!' : `${left} day${left === 1 ? '' : 's'} left in ${season.name}`, calX + 212, 52, 12, '#6a5c42');
  // season progress dots
  for (let i = 0; i < 7; i += 1) {
    ctx.fillStyle = i < state.day ? season.accent : '#ddd2b8';
    ctx.beginPath(); ctx.arc(calX + 400 + i * 11, 30, 4.5, 0, Math.PI * 2); ctx.fill();
  }
  // coins + score + level
  text(ctx, `🪙 ${state.coins} coins`, 920, 28, 20, '#ffd23e', 'left', '800');
  text(ctx, `Score ${state.score}   ·   Garden Lv ${state.level}`, 920, 52, 13, '#fff8e7');
  void SEASONS;
}

function drawLeftPanel(state, ctx, time) {
  panel(ctx, LAYOUT.leftPanel.x + 4, LAYOUT.leftPanel.y + 8, LAYOUT.leftPanel.w - 8, 300);
  text(ctx, 'TOOLS  (keys 1–4)', 16, 96, 13, '#6a5c42', 'left', '800');
  TOOLS.forEach((tool, i) => {
    const r = toolButtonRect(i);
    const selected = state.tool === tool.id;
    ctx.fillStyle = selected ? '#ffe9a8' : '#fffdf6';
    rr(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#e2701d' : PANEL_EDGE;
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    drawToolIcon(ctx, tool.id, r.x + 30, r.y + r.h / 2, 20, time, selected);
    text(ctx, tool.name, r.x + 58, r.y + 20, 15, INK, 'left', '800');
    text(ctx, `[${tool.key}] ${tool.blurb}`, r.x + 58, r.y + 40, 11, '#6a5c42');
  });
  // seed pouch
  panel(ctx, 4, 392, 196, 204);
  text(ctx, 'SEED POUCH', 16, 412, 13, '#6a5c42', 'left', '800');
  const ids = Object.keys(state.seeds);
  ids.forEach((id, i) => {
    const r = seedRowRect(i);
    const crop = cropById(id);
    const selected = state.selectedSeed === id && state.tool === 'seed';
    if (selected) { ctx.fillStyle = '#ffe9a8'; rr(ctx, r.x, r.y, r.w, r.h, 6); ctx.fill(); }
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(r.x + 12, r.y + r.h / 2, 6, 0, Math.PI * 2); ctx.fill();
    text(ctx, crop.name, r.x + 26, r.y + r.h / 2, 13, INK);
    text(ctx, `× ${state.seeds[id]}`, r.x + r.w - 8, r.y + r.h / 2, 13, INK, 'right', '800');
  });
  if (ids.length === 0) text(ctx, 'No seeds — visit the shop!', 16, 440, 12, '#8a6a4a');
  // daily quest
  panel(ctx, 4, 604, 196, 108);
  text(ctx, 'DAILY QUEST', 16, 624, 13, '#6a5c42', 'left', '800');
  const q = state.quest;
  if (q) {
    text(ctx, q.done ? '✓ Done!' : `Harvest ${q.target} ${q.cropName}`, 16, 648, 14, q.done ? '#3f9e4d' : INK, 'left', '800');
    const pct = Math.min(1, q.progress / q.target);
    ctx.fillStyle = '#e8dfc8';
    rr(ctx, 16, 664, 172, 10, 5); ctx.fill();
    ctx.fillStyle = '#7cc24a';
    rr(ctx, 16, 664, 172 * pct, 10, 5); ctx.fill();
    text(ctx, `${Math.min(q.progress, q.target)} / ${q.target}  ·  reward ${q.reward} coins`, 16, 694, 12, '#6a5c42');
  }
  void time;
}

export function drawToolIcon(ctx, tool, x, y, size, time, selected) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 20;
  ctx.scale(s, s);
  if (tool === 'hoe') {
    ctx.strokeStyle = '#8a5a3b'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-8, 10); ctx.lineTo(8, -6); ctx.stroke();
    ctx.fillStyle = '#b8c4cc';
    ctx.beginPath(); ctx.moveTo(8, -6); ctx.lineTo(14, -12); ctx.lineTo(6, -14); ctx.closePath(); ctx.fill();
  } else if (tool === 'seed') {
    ctx.fillStyle = '#8a5a3b';
    ctx.beginPath(); ctx.ellipse(0, 2, 7, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7cc24a';
    ctx.beginPath(); ctx.ellipse(-3, -9, 5, 3, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(4, -9, 5, 3, 0.5, 0, Math.PI * 2); ctx.fill();
  } else if (tool === 'water') {
    // watering can, tilted when selected (in hand)
    ctx.rotate(selected ? -0.35 : 0);
    ctx.fillStyle = '#5aa8e0';
    ctx.beginPath(); ctx.moveTo(-10, -4); ctx.lineTo(6, -4); ctx.lineTo(10, 8); ctx.lineTo(-6, 8); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5aa8e0'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(6, -2); ctx.lineTo(14, -8); ctx.stroke();
    ctx.fillStyle = '#9fd4f5';
    ctx.beginPath(); ctx.arc(15, -9, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3f7fb0'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(-12, 0, 5, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
    if (selected) {
      ctx.fillStyle = '#5aa8e0';
      for (let i = 0; i < 3; i += 1) {
        const dy = ((time / 120 + i * 7) % 14);
        ctx.beginPath(); ctx.arc(16 + i * 2, -2 + dy, 1.8, 0, Math.PI * 2); ctx.fill();
      }
    }
  } else if (tool === 'harvest') {
    ctx.strokeStyle = '#8a5a3b'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-10, -6); ctx.lineTo(10, -6); ctx.lineTo(7, 10); ctx.lineTo(-7, 10); ctx.closePath(); ctx.stroke();
    ctx.fillStyle = '#e23b2e'; ctx.beginPath(); ctx.arc(-4, -8, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd23e'; ctx.beginPath(); ctx.arc(4, -8, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7cc24a'; ctx.beginPath(); ctx.arc(0, -4, 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawGarden(state, ctx, season, time) {
  // grass field behind the beds
  ctx.fillStyle = season.grass;
  rr(ctx, LAYOUT.garden.x - 8, LAYOUT.garden.y - 8, 6 * 122 + 16, 4 * 148 + 16, 14);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  for (let i = 0; i < 40; i += 1) {
    const gx = LAYOUT.garden.x + ((i * 97) % 760);
    const gy = LAYOUT.garden.y + ((i * 53) % 580);
    ctx.beginPath(); ctx.arc(gx, gy, 2, 0, Math.PI * 2); ctx.fill();
  }
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 6; col += 1) {
      const index = row * 6 + col;
      drawBed(state, ctx, index, bedRect(col, row), season, time);
    }
  }
}

function drawBed(state, ctx, index, r, season, time) {
  const bed = state.beds[index];
  const hover = state.hoverBed === index;
  ctx.save();
  if (hover) {
    ctx.fillStyle = 'rgba(255, 233, 168, 0.85)';
    rr(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 10);
    ctx.fill();
  }
  // soil
  ctx.fillStyle = bed.tilled ? season.soil : '#9c8a6a';
  rr(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  ctx.strokeStyle = bed.tilled ? '#5d4636' : '#7a6a52';
  ctx.lineWidth = 2;
  ctx.stroke();
  if (!bed.tilled) {
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath(); ctx.arc(r.x + 18 + i * 20, r.y + r.h - 18, 4, 0, Math.PI * 2); ctx.fill();
    }
    text(ctx, 'untilled', r.x + r.w / 2, r.y + 22, 11, 'rgba(255,255,255,0.75)', 'center');
  } else {
    // tilled furrows
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 2;
    for (let i = 1; i <= 3; i += 1) {
      ctx.beginPath(); ctx.moveTo(r.x + 8, r.y + (r.h / 4) * i); ctx.lineTo(r.x + r.w - 8, r.y + (r.h / 4) * i); ctx.stroke();
    }
    if (bed.crop) {
      const pop = 1 + (bed.pop ?? 0) * 0.15;
      ctx.save();
      ctx.translate(r.x + r.w / 2, r.y + r.h / 2);
      ctx.scale(pop, pop);
      ctx.translate(-(r.x + r.w / 2), -(r.y + r.h / 2));
      drawCrop(ctx, bed.crop, bed.progress, r.x, r.y, r.w, r.h, time);
      ctx.restore();
      if (stageOf(bed.progress) === 4) {
        text(ctx, 'RIPE!', r.x + r.w / 2, r.y + 20, 12, '#ffd94d', 'center', '800');
      } else {
        text(ctx, stageName(stageOf(bed.progress)), r.x + r.w / 2, r.y + 20, 11, 'rgba(255,255,255,0.85)', 'center');
      }
    }
  }
  // moisture meter
  const mx = r.x + 8, mw = r.w - 16;
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  rr(ctx, mx, r.y + r.h - 12, mw, 6, 3); ctx.fill();
  ctx.fillStyle = bed.moisture > 50 ? '#5aa8e0' : bed.moisture > 20 ? '#e8c33a' : '#e2701d';
  if (bed.moisture > 0) { rr(ctx, mx, r.y + r.h - 12, mw * (bed.moisture / 100), 6, 3); ctx.fill(); }
  if (bed.moisture <= 0 && bed.crop && stageOf(bed.progress) < 4) {
    text(ctx, 'DRY — water me!', r.x + r.w / 2, r.y + r.h - 24, 10, '#ffe9a8', 'center', '800');
  }
  ctx.restore();
}

function drawRightPanel(state, ctx) {
  panel(ctx, LAYOUT.rightPanel.x, LAYOUT.rightPanel.y + 8, LAYOUT.rightPanel.w - 8, 560);
  text(ctx, 'SEED SHOP', 1000, 96, 13, '#6a5c42', 'left', '800');
  CROPS.forEach((crop, i) => {
    const r = shopRowRect(i);
    const owned = state.seeds[crop.id] ?? 0;
    const afford = state.coins >= crop.seedPrice;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(124,184,92,0.12)' : 'rgba(255,255,255,0.5)';
    rr(ctx, r.x, r.y, r.w, r.h, 6); ctx.fill();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(r.x + 12, r.y + r.h / 2, 6, 0, Math.PI * 2); ctx.fill();
    text(ctx, crop.name, r.x + 26, r.y + r.h / 2 - 6, 13, INK, 'left', '800');
    text(ctx, `${crop.days}d · ${crop.blurb}`, r.x + 26, r.y + r.h / 2 + 9, 10, '#6a5c42');
    text(ctx, `${crop.seedPrice}c`, r.x + r.w - 46, r.y + r.h / 2, 13, afford ? '#3f7a2e' : '#c0392b', 'right', '800');
    text(ctx, owned > 0 ? `×${owned}` : '', r.x + r.w - 8, r.y + r.h / 2, 12, '#6a5c42', 'right');
  });
  // harvest basket
  text(ctx, 'HARVEST BASKET', 1000, 428, 13, '#6a5c42', 'left', '800');
  const ids = Object.keys(state.harvest);
  let y = 448;
  if (ids.length === 0) {
    text(ctx, 'Empty basket — harvest ripe crops!', 1000, y + 8, 12, '#8a6a4a');
  }
  ids.forEach((id) => {
    const crop = cropById(id);
    const count = state.harvest[id];
    const price = sellPriceOf(state, id);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(1012, y + 10, 6, 0, Math.PI * 2); ctx.fill();
    text(ctx, crop.name, 1026, y + 10, 13, INK);
    text(ctx, `× ${count} · ${price}c`, 1208, y + 10, 12, '#6a5c42', 'right');
    text(ctx, `${price * count}c`, 1264, y + 10, 13, INK, 'right', '800');
    y += 24;
  });
  text(ctx, `Basket value: ${basketValue(state)} coins`, 1000, 620, 14, INK, 'left', '800');
  // Sell All button
  const s = LAYOUT.sellButton;
  ctx.fillStyle = basketValue(state) > 0 ? '#e2701d' : '#b8a888';
  rr(ctx, s.x, s.y, s.w, s.h, 8); ctx.fill();
  text(ctx, 'SELL ALL HARVEST', s.x + s.w / 2, s.y + s.h / 2, 15, '#fff8e7', 'center', '800');
}

function drawBottomBar(state, ctx) {
  ctx.fillStyle = 'rgba(46, 42, 34, 0.88)';
  ctx.fillRect(0, 720, VIEW.width, 80);
  text(ctx, state.message, 480, 748, 14, '#fff8e7', 'left');
  text(ctx, 'Click a bed to use the selected tool  ·  1–4 tools  ·  Space = End Day  ·  H = help', 480, 774, 12, '#d8c9a3');
  // help + mute
  for (const [rect, label] of [[LAYOUT.helpButton, 'HELP [H]'], [LAYOUT.muteButton, state.muted ? 'SOUND OFF' : 'SOUND ON']]) {
    ctx.fillStyle = '#fff8e7';
    rr(ctx, rect.x, rect.y, rect.w, rect.h, 8); ctx.fill();
    text(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2, 13, INK, 'center', '800');
  }
  // End Day button
  const b = LAYOUT.endDayButton;
  ctx.fillStyle = '#3f9e4d';
  rr(ctx, b.x, b.y, b.w, b.h, 10); ctx.fill();
  ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, 'END DAY  →', b.x + b.w / 2, b.y + 20, 17, '#fff8e7', 'center', '800');
  text(ctx, '[Space]', b.x + b.w / 2, b.y + 42, 11, '#d8f0c8', 'center');
}

function drawWeather(state, ctx, time) {
  if (state.weather === 'rainy') {
    ctx.strokeStyle = 'rgba(90,168,224,0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 60; i += 1) {
      const x = ((i * 173 + time * 0.35) % 1300) - 10;
      const y = ((i * 89 + time * 0.9) % 820) - 20;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 14); ctx.stroke();
    }
  } else if (state.weather === 'snowy') {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 50; i += 1) {
      const x = ((i * 211 + time * 0.05) % 1300) - 10;
      const y = ((i * 127 + time * 0.12) % 820) - 20;
      ctx.beginPath(); ctx.arc(x, y, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  } else if (state.weather === 'windy') {
    ctx.fillStyle = 'rgba(124,184,92,0.7)';
    for (let i = 0; i < 12; i += 1) {
      const x = ((i * 311 + time * 0.5) % 1400) - 60;
      const y = 120 + ((i * 67) % 560);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(0.6 + Math.sin(time / 500 + i) * 0.3);
      ctx.beginPath(); ctx.ellipse(0, 0, 7, 3.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }
}

function drawFloaters(state, ctx) {
  ctx.save();
  for (const f of state.floaters) {
    const g = LAYOUT.garden;
    const col = f.bed % 6;
    const row = Math.floor(f.bed / 6);
    const x = g.x + col * (g.bedW + g.gapX) + g.bedW / 2;
    const rise = (1 - f.life / (f.maxLife ?? 1)) * 46;
    const y = g.y + row * (g.bedH + g.gapY) + 30 - rise;
    ctx.globalAlpha = Math.max(0, Math.min(1, f.life));
    text(ctx, f.text, x, y, 16, '#ffd23e', 'center', '800');
  }
  ctx.restore();
}

function drawParticles(state, ctx) {
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawCursorTool(state, ctx) {
  if (state.tool !== 'water') return;
  const mx = state.mouseX ?? -100;
  const my = state.mouseY ?? -100;
  if (mx < 0) return;
  drawToolIcon(ctx, 'water', mx + 14, my - 6, 26, 0, true);
}

function drawBanner(state, ctx, time) {
  const b = state.banner;
  if (!b) return;
  const alpha = Math.min(1, b.age < 0.3 ? b.age / 0.3 : b.age > 2.2 ? Math.max(0, (2.8 - b.age) / 0.6) : 1);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(46, 42, 34, 0.85)';
  ctx.fillRect(0, 300, VIEW.width, 110);
  ctx.fillStyle = '#ffd23e';
  ctx.fillRect(0, 300, VIEW.width, 4);
  ctx.fillRect(0, 406, VIEW.width, 4);
  text(ctx, b.title, VIEW.width / 2, 340, 34, '#fff8e7', 'center', '800');
  text(ctx, b.sub, VIEW.width / 2, 378, 16, '#ffd23e', 'center');
  ctx.restore();
  void time;
}

function drawSummary(state, ctx) {
  const s = state.summary;
  ctx.fillStyle = 'rgba(20, 18, 14, 0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 340, 150, 600, 420);
  text(ctx, '🌙  Night falls on the Vale', 640, 190, 24, INK, 'center', '800');
  text(ctx, `${s.season} — Day ${s.day} complete`, 640, 224, 15, '#6a5c42', 'center');
  let y = 268;
  for (const line of s.lines) {
    text(ctx, line, 640, y, 16, INK, 'center');
    y += 30;
  }
  text(ctx, `Tomorrow: ${s.forecast}`, 640, y + 12, 15, '#3f7a2e', 'center', '800');
  text(ctx, 'Click anywhere to wake up', 640, 520, 14, '#6a5c42', 'center');
}

function drawHelp(state, ctx) {
  ctx.fillStyle = 'rgba(20, 18, 14, 0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 340, 120, 600, 520);
  text(ctx, 'How to play Verdant Vale', 640, 160, 24, INK, 'center', '800');
  const lines = [
    '1  Hoe — till a bed so it can hold seeds.',
    '2  Seeds — plant the seed you picked from your pouch.',
    '3  Watering Can — water a bed; wet soil grows crops.',
    '4  Harvest — pick crops when they glow RIPE.',
    '',
    'Crops grow overnight — but only on wet soil.',
    'Dry beds stall. Rain waters for free.',
    'Pumpkins pay double in Autumn, Moonbloom in Winter.',
    'Strawberries regrow after you pick them.',
    'Sell your harvest at market — prices drift daily.',
    'Finish the daily quest for bonus coins.',
    '',
    'Keys: 1–4 tools · Space End Day · H help · M mute',
    'Click anywhere to close this help.',
  ];
  let y = 200;
  for (const line of lines) {
    text(ctx, line, 380, y, 15, INK, 'left');
    y += 28;
  }
  void state;
}
