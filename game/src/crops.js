// Verdant Vale — crops: how each crop looks at each of its 5 growth stages.
// One job: the plant art. Every plant is drawn from the same helper shapes so a
// crop stays recognisable from seed to ripe.

import { cropById } from './config.js';
import { stageOf } from './garden.js';

export const STAGE_NAMES = ['Seed', 'Sprout', 'Leafy', 'Budding', 'Ripe'];

/** Draw one crop inside bed rect (x, y, w, h) at growth progress 0..1. */
export function drawCrop(ctx, cropId, progress, x, y, w, h, time) {
  const crop = cropById(cropId);
  if (!crop) return;
  const stage = stageOf(progress);
  const cx = x + w / 2;
  const groundY = y + h - 26;
  const sway = Math.sin(time / 700 + x) * 2;
  const glow = stage === 4 ? 0.55 + 0.35 * Math.sin(time / 300) : 0;

  if (glow > 0) {
    ctx.save();
    ctx.globalAlpha = glow * 0.5;
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath();
    ctx.arc(cx, groundY - 34, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (stage === 0) {
    // a seed: two small dots tucked in the soil
    ctx.fillStyle = '#5d4636';
    ctx.beginPath(); ctx.ellipse(cx - 6, groundY - 4, 5, 3.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 7, groundY - 3, 4, 3, 0, 0, Math.PI * 2); ctx.fill();
    return;
  }

  // stem grows with the stage
  const stemH = [0, 16, 30, 42, 46][stage];
  const leafSize = [0, 7, 12, 15, 16][stage];
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, groundY);
  ctx.quadraticCurveTo(cx + sway, groundY - stemH * 0.6, cx + sway, groundY - stemH);
  ctx.stroke();

  // leaves
  if (stage >= 1) {
    ctx.fillStyle = crop.leaf;
    leaf(cx - leafSize * 0.7, groundY - stemH * 0.55, leafSize, -0.6, ctx);
    leaf(cx + leafSize * 0.7, groundY - stemH * 0.4, leafSize, 0.6, ctx);
  }
  if (stage >= 2) {
    leaf(cx - leafSize * 0.8, groundY - stemH * 0.8, leafSize * 1.1, -0.9, ctx);
    leaf(cx + leafSize * 0.8, groundY - stemH * 0.7, leafSize * 1.1, 0.9, ctx);
  }

  if (stage === 3) {
    // bud: a closed flower
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(cx + sway, groundY - stemH - 6, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.arc(cx + sway - 2, groundY - stemH - 8, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  if (stage === 4) {
    drawFruit(ctx, crop, cx + sway, groundY - stemH, time);
  }
}

function leaf(x, y, size, angle, ctx) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.ellipse(0, 0, size, size * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFruit(ctx, crop, x, y, time) {
  ctx.fillStyle = crop.fruit;
  if (crop.id === 'pumpkin') {
    ctx.beginPath(); ctx.ellipse(x, y - 8, 20, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c85f0e'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x - 7, y - 8, 8, 13, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x + 7, y - 8, 8, 13, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#4a7d33'; ctx.fillRect(x - 2, y - 28, 4, 8);
  } else if (crop.id === 'corn') {
    ctx.beginPath(); ctx.ellipse(x, y - 14, 9, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#e0a800'; ctx.lineWidth = 1.5;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath(); ctx.moveTo(x + i * 5, y - 28); ctx.lineTo(x + i * 5, y); ctx.stroke();
    }
    ctx.fillStyle = '#7cc24a';
    leaf(x - 9, y - 6, 9, -1.1, ctx);
    leaf(x + 9, y - 6, 9, 1.1, ctx);
  } else if (crop.id === 'moonbloom') {
    ctx.fillStyle = '#cfd6ff';
    for (let p = 0; p < 5; p += 1) {
      const a = (p / 5) * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath();
      ctx.ellipse(x + Math.cos(a) * 8, y - 12 + Math.sin(a) * 8, 6, 4, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(x, y - 12, 4, 0, Math.PI * 2); ctx.fill();
  } else if (crop.id === 'carrot') {
    ctx.fillStyle = '#f08a2e';
    ctx.beginPath();
    ctx.moveTo(x - 7, y - 12); ctx.lineTo(x + 7, y - 12); ctx.lineTo(x, y + 8); ctx.closePath(); ctx.fill();
  } else {
    // round fruit: radish, lettuce head, tomato, strawberry
    const r = crop.id === 'radish' ? 9 : crop.id === 'lettuce' ? 13 : 11;
    ctx.beginPath(); ctx.arc(x, y - 8, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath(); ctx.arc(x - r * 0.3, y - 8 - r * 0.35, r * 0.28, 0, Math.PI * 2); ctx.fill();
    if (crop.id === 'strawberry') {
      ctx.fillStyle = '#ffe9a8';
      ctx.fillRect(x - 4, y - 10, 2, 2); ctx.fillRect(x + 2, y - 6, 2, 2); ctx.fillRect(x - 1, y - 14, 2, 2);
    }
  }
  void time;
}
