// Sunpatch Garden — rendering: draws the beds, crops, calendar, inventories
// and the watering can in hand on one canvas. No images, no network: every
// plant, tool and icon is drawn from shapes.

import {
  BED_COLS, BED_FRAME, BED_ROWS, CANVAS_H, CANVAS_W, CROP_ORDER, CROPS,
  DAYS_PER_SEASON, PLOT_COLS, PLOT_GAP, PLOT_ROWS, PLOT_SIZE, SEASONS,
  TOOLS, WEATHER,
} from './config.js';
import { featuredCropOf, isMature, seasonOf, sellPriceOf, stageOf } from './state.js';

// ---- layout (shared with input.js hit-testing) ----
export const LAYOUT = {
  gardenX: 16, gardenY: 72,
  bedW: PLOT_COLS * PLOT_SIZE + (PLOT_COLS - 1) * PLOT_GAP + BED_FRAME * 2,
  bedH: PLOT_ROWS * PLOT_SIZE + (PLOT_ROWS - 1) * PLOT_GAP + BED_FRAME * 2,
  bedGapX: 14, bedGapY: 14,
  sideX: 884, sideW: 380,
  calY: 72, calH: 186,
  seedsY: 270, seedsH: 216,
  harvestY: 498, harvestH: 206,
  beltY: 522, beltH: 78,
  logY: 612, logH: 92,
  endDayBtn: { x: 1120, y: 10, w: 144, h: 36 },
  muteBtn: { x: 1064, y: 10, w: 44, h: 36 },
  sellBtn: { x: 1120, y: 664, w: 128, h: 30 },
};

export function bedOrigin(bed) {
  const col = bed % BED_COLS;
  const row = Math.floor(bed / BED_COLS);
  return {
    x: LAYOUT.gardenX + col * (LAYOUT.bedW + LAYOUT.bedGapX),
    y: LAYOUT.gardenY + row * (LAYOUT.bedH + LAYOUT.bedGapY),
  };
}

export function plotRect(plot) {
  const o = bedOrigin(plot.bed);
  const pc = plot.slot % PLOT_COLS;
  const pr = Math.floor(plot.slot / PLOT_COLS);
  return {
    x: o.x + BED_FRAME + pc * (PLOT_SIZE + PLOT_GAP),
    y: o.y + BED_FRAME + pr * (PLOT_SIZE + PLOT_GAP),
    w: PLOT_SIZE, h: PLOT_SIZE,
  };
}

export function plotAt(x, y) {
  for (let bed = 0; bed < BED_COLS * BED_ROWS; bed++) {
    const o = bedOrigin(bed);
    if (x < o.x || y < o.y || x > o.x + LAYOUT.bedW || y > o.y + LAYOUT.bedH) continue;
    const px = x - o.x - BED_FRAME;
    const py = y - o.y - BED_FRAME;
    const pc = Math.floor(px / (PLOT_SIZE + PLOT_GAP));
    const pr = Math.floor(py / (PLOT_SIZE + PLOT_GAP));
    if (pc < 0 || pc >= PLOT_COLS || pr < 0 || pr >= PLOT_ROWS) continue;
    const lx = px - pc * (PLOT_SIZE + PLOT_GAP);
    const ly = py - pr * (PLOT_SIZE + PLOT_GAP);
    if (lx > PLOT_SIZE || ly > PLOT_SIZE) continue;
    return { bed, slot: pr * PLOT_COLS + pc };
  }
  return null;
}

export function seedRowAt(x, y) {
  const listY = LAYOUT.seedsY + 34;
  for (let i = 0; i < CROP_ORDER.length; i++) {
    const ry = listY + i * 34;
    if (x >= LAYOUT.sideX + 10 && x <= LAYOUT.sideX + LAYOUT.sideW - 10 && y >= ry && y <= ry + 30) {
      return CROP_ORDER[i];
    }
  }
  return null;
}

export function toolAt(x, y) {
  const tools = ['hoe', 'can', 'hand'];
  for (let i = 0; i < tools.length; i++) {
    const tx = 28 + i * 118;
    if (x >= tx && x <= tx + 108 && y >= LAYOUT.beltY + 6 && y <= LAYOUT.beltY + LAYOUT.beltH - 14) return tools[i];
  }
  return null;
}

// ---- tiny canvas helpers ----
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, weight = 'normal', align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Trebuchet MS, Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function moistureColor(m) {
  if (m >= 60) return '#5a3a22';
  if (m >= 25) return '#7a5230';
  return '#a9805a';
}

// ---- crops: one recognisable silhouette per stage ----
function drawCrop(ctx, crop, stage, cx, cy, t) {
  const s = PLOT_SIZE;
  ctx.save();
  ctx.translate(cx, cy);
  if (stage === 0) {
    // seeds: three dots in the soil
    ctx.fillStyle = crop.fruitColor;
    for (const [dx, dy] of [[-10, 6], [0, 10], [10, 5]]) {
      ctx.beginPath(); ctx.arc(dx, dy, 3.5, 0, Math.PI * 2); ctx.fill();
    }
  } else if (stage === 1) {
    // sprout: two leaves
    ctx.strokeStyle = '#3f8f3a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(0, -2); ctx.stroke();
    ctx.fillStyle = '#6fce62';
    ctx.beginPath(); ctx.ellipse(-8, -4, 9, 5, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(8, -4, 9, 5, 0.6, 0, Math.PI * 2); ctx.fill();
  } else if (stage === 2) {
    // growing bush
    ctx.fillStyle = crop.color;
    ctx.globalAlpha = 0.9;
    ctx.beginPath(); ctx.arc(-10, 2, 11, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(8, -2, 12, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 8, 10, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  } else if (stage === 3) {
    // budding: bush + flower buds
    ctx.fillStyle = crop.color;
    ctx.beginPath(); ctx.arc(-11, 4, 12, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(10, 0, 13, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 10, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = crop.fruitColor;
    for (const [dx, dy] of [[-12, -8], [8, -12], [2, -4]]) {
      ctx.beginPath(); ctx.arc(dx, dy, 4, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    // mature: fruit + glow
    const pulse = 0.5 + 0.5 * Math.sin(t / 450);
    ctx.fillStyle = crop.color;
    ctx.globalAlpha = 0.25 + 0.2 * pulse;
    ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.arc(-11, 4, 12, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(10, 0, 13, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 10, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = crop.fruitColor;
    for (const [dx, dy, r] of [[-12, -6, 6], [10, -10, 6], [2, 2, 6], [-2, -12, 5]]) {
      ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px Trebuchet MS, Verdana, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('✦', 16, -16);
  }
  ctx.restore();
}

function drawWeed(ctx, cx, cy) {
  ctx.strokeStyle = '#4a7a2e'; ctx.lineWidth = 2.5;
  for (const dx of [-8, 0, 8]) {
    ctx.beginPath(); ctx.moveTo(cx + dx, cy + 12);
    ctx.quadraticCurveTo(cx + dx + 3, cy - 2, cx + dx - 2, cy - 10); ctx.stroke();
  }
}

// ---- the watering can, drawn in hand at the cursor ----
export function drawWateringCan(ctx, x, y, scale = 1, pouring = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(-0.12);
  // body
  ctx.fillStyle = '#3f8f4f';
  rr(ctx, -16, -12, 34, 26, 8); ctx.fill();
  ctx.fillStyle = '#357a44';
  rr(ctx, -16, 6, 34, 8, 4); ctx.fill();
  // spout
  ctx.strokeStyle = '#2f6b3c'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(16, -4); ctx.lineTo(34, 8); ctx.stroke();
  ctx.fillStyle = '#2f6b3c';
  ctx.beginPath(); ctx.arc(36, 10, 6, 0, Math.PI * 2); ctx.fill();
  // handle
  ctx.strokeStyle = '#2f6b3c'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-14, -10); ctx.quadraticCurveTo(-30, -18, -26, 2); ctx.stroke();
  // shine
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  rr(ctx, -12, -9, 10, 5, 2); ctx.fill();
  ctx.restore();
  if (pouring) {
    ctx.fillStyle = '#7ec8f0';
    for (let i = 0; i < 5; i++) {
      const dy = ((Date.now() / 12 + i * 14) % 46);
      ctx.globalAlpha = 1 - dy / 52;
      ctx.beginPath(); ctx.arc(x + 34 + (i % 2) * 4, y + 16 + dy, 2.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

// ---- main draw ----
export function drawGame(ctx, state, ui, t) {
  // lawn
  const g = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  g.addColorStop(0, '#79b657');
  g.addColorStop(1, '#5d9a44');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  drawTopbar(ctx, state);
  drawBeds(ctx, state, ui, t);
  drawSidebar(ctx, state, ui);
  drawToolbelt(ctx, state, ui);
  drawLog(ctx, state);
  drawCursor(ctx, state, ui);
}

function drawTopbar(ctx, state) {
  ctx.fillStyle = 'rgba(30, 60, 25, 0.85)';
  ctx.fillRect(0, 0, CANVAS_W, 56);
  text(ctx, '🌻 Sunpatch Garden', 20, 29, 26, '#ffe9a8', 'bold');
  const s = seasonOf(state);
  text(ctx, `${s.name} · Day ${state.day} of ${DAYS_PER_SEASON}  ${WEATHER[state.weather].icon} ${WEATHER[state.weather].name}`, 330, 29, 18, '#eaf7dc');
  text(ctx, `🪙 ${state.coins} coins`, 700, 29, 20, '#ffe9a8', 'bold');
  text(ctx, `Harvested: ${state.harvestedTotal} · Earned: ${state.earnedTotal}c`, 880, 29, 13, '#cfe8b8');
  // mute button
  ctx.fillStyle = '#2c5a26';
  rr(ctx, LAYOUT.muteBtn.x, LAYOUT.muteBtn.y, LAYOUT.muteBtn.w, LAYOUT.muteBtn.h, 8); ctx.fill();
  text(ctx, state.muted ? '🔇' : '🔊', LAYOUT.muteBtn.x + 22, LAYOUT.muteBtn.y + 19, 18, '#fff', 'normal', 'center');
  // end day button
  const b = LAYOUT.endDayBtn;
  ctx.fillStyle = '#e8a13a';
  rr(ctx, b.x, b.y, b.w, b.h, 8); ctx.fill();
  ctx.fillStyle = '#7a4a00';
  rr(ctx, b.x, b.y + b.h - 5, b.w, 5, 4); ctx.fill();
  text(ctx, 'End Day ⏎', b.x + b.w / 2, b.y + 18, 17, '#fff', 'bold', 'center');
}

function drawBeds(ctx, state, ui, t) {
  for (let bed = 0; bed < BED_COLS * BED_ROWS; bed++) {
    const o = bedOrigin(bed);
    ctx.fillStyle = '#8a5a33';
    rr(ctx, o.x, o.y, LAYOUT.bedW, LAYOUT.bedH, 10); ctx.fill();
    ctx.fillStyle = '#6e4525';
    rr(ctx, o.x + 4, o.y + 4, LAYOUT.bedW - 8, LAYOUT.bedH - 8, 8); ctx.fill();
  }
  for (const plot of state.plots) {
    const r = plotRect(plot);
    const hover = ui.hoverPlot === plot;
    ctx.fillStyle = moistureColor(plot.moisture);
    rr(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
    // moisture sheen
    if (plot.moisture >= 60) {
      ctx.fillStyle = 'rgba(90,160,220,0.25)';
      rr(ctx, r.x + 3, r.y + r.h - 14, r.w - 6, 11, 5); ctx.fill();
    }
    if (plot.tilled) {
      ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1.5;
      for (let i = 1; i < 4; i++) {
        ctx.beginPath(); ctx.moveTo(r.x + 6, r.y + i * 14); ctx.lineTo(r.x + r.w - 6, r.y + i * 14); ctx.stroke();
      }
    }
    if (plot.crop) {
      drawCrop(ctx, CROPS[plot.crop], stageOf(plot), r.x + r.w / 2, r.y + r.h / 2 + 2, t);
      if (isMature(plot)) {
        text(ctx, 'RIPE!', r.x + r.w / 2, r.y + 10, 11, '#fff176', 'bold', 'center');
      }
    } else if (plot.weed) {
      drawWeed(ctx, r.x + r.w / 2, r.y + r.h / 2);
    } else if (plot.tilled) {
      text(ctx, '+', r.x + r.w / 2, r.y + r.h / 2, 22, 'rgba(255,255,255,0.35)', 'bold', 'center');
    }
    if (hover) {
      ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 3;
      rr(ctx, r.x - 1, r.y - 1, r.w + 2, r.h + 2, 9); ctx.stroke();
    }
  }
}

function drawSidebar(ctx, state, ui) {
  const x = LAYOUT.sideX;
  const w = LAYOUT.sideW;
  // ---- season calendar ----
  ctx.fillStyle = 'rgba(255,251,235,0.96)';
  rr(ctx, x, LAYOUT.calY, w, LAYOUT.calH, 12); ctx.fill();
  const s = seasonOf(state);
  const feat = featuredCropOf(state);
  text(ctx, `📅 ${s.name} Season`, x + 16, LAYOUT.calY + 22, 19, '#3a5a2a', 'bold');
  text(ctx, `Day ${state.day} / ${DAYS_PER_SEASON}`, x + w - 16, LAYOUT.calY + 22, 15, '#6a7a55', 'normal', 'right');
  // progress bar
  ctx.fillStyle = '#e0d8bd';
  rr(ctx, x + 16, LAYOUT.calY + 40, w - 32, 10, 5); ctx.fill();
  ctx.fillStyle = s.color;
  rr(ctx, x + 16, LAYOUT.calY + 40, (w - 32) * (state.day / DAYS_PER_SEASON), 10, 5); ctx.fill();
  // day cells
  const cellW = (w - 32 - 6 * 6) / 7;
  for (let d = 1; d <= DAYS_PER_SEASON; d++) {
    const cx = x + 16 + (d - 1) * (cellW + 6);
    const cy = LAYOUT.calY + 62;
    const isToday = d === state.day;
    const isPast = d < state.day;
    ctx.fillStyle = isToday ? s.color : isPast ? '#d8e8c8' : '#f0ead2';
    rr(ctx, cx, cy, cellW, 52, 8); ctx.fill();
    if (isToday) {
      ctx.strokeStyle = '#3a5a2a'; ctx.lineWidth = 2.5;
      rr(ctx, cx, cy, cellW, 52, 8); ctx.stroke();
    }
    text(ctx, `D${d}`, cx + cellW / 2, cy + 12, 12, '#3a5a2a', 'bold', 'center');
    const wId = state.weatherByDay[d];
    text(ctx, wId ? WEATHER[wId].icon : '·', cx + cellW / 2, cy + 34, 17, '#3a5a2a', 'normal', 'center');
  }
  text(ctx, `★ Featured: ${feat.name} pays ${feat.sellPrice * 2}c (double!)`, x + 16, LAYOUT.calY + 140, 14, '#8a5a20', 'bold');
  text(ctx, `${s.blurb}  Next: ${SEASONS[(state.seasonIndex + 1) % SEASONS.length].name}`, x + 16, LAYOUT.calY + 164, 13, '#6a7a55');

  // ---- seed inventory ----
  ctx.fillStyle = 'rgba(255,251,235,0.96)';
  rr(ctx, x, LAYOUT.seedsY, w, LAYOUT.seedsH, 12); ctx.fill();
  text(ctx, '🌱 Seed Inventory  (click a row · Buy +1)', x + 16, LAYOUT.seedsY + 20, 15, '#3a5a2a', 'bold');
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const ry = LAYOUT.seedsY + 34 + i * 34;
    const selected = state.selectedSeed === id;
    if (selected) {
      ctx.fillStyle = '#fff3c4';
      rr(ctx, x + 8, ry, w - 16, 30, 8); ctx.fill();
    }
    ctx.fillStyle = crop.color;
    ctx.beginPath(); ctx.arc(x + 26, ry + 15, 8, 0, Math.PI * 2); ctx.fill();
    text(ctx, crop.name, x + 42, ry + 15, 15, '#3a5a2a', selected ? 'bold' : 'normal');
    text(ctx, `${crop.daysToGrow}d · sells ${sellPriceOf(state, id)}c`, x + 170, ry + 15, 13, '#6a7a55');
    text(ctx, `×${state.seeds[id] ?? 0}`, x + 268, ry + 15, 15, '#3a5a2a', 'bold', 'center');
    // buy button
    ctx.fillStyle = '#3f8f4f';
    rr(ctx, x + w - 66, ry + 4, 54, 22, 6); ctx.fill();
    text(ctx, `Buy ${crop.seedCost}c`, x + w - 39, ry + 15, 12, '#fff', 'bold', 'center');
  });

  // ---- harvest inventory ----
  ctx.fillStyle = 'rgba(255,251,235,0.96)';
  rr(ctx, x, LAYOUT.harvestY, w, LAYOUT.harvestH, 12); ctx.fill();
  text(ctx, '🧺 Harvest Basket', x + 16, LAYOUT.harvestY + 20, 15, '#3a5a2a', 'bold');
  let total = 0;
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const n = state.harvest[id] ?? 0;
    const ry = LAYOUT.harvestY + 34 + i * 24;
    ctx.fillStyle = crop.color;
    ctx.beginPath(); ctx.arc(x + 26, ry + 10, 6, 0, Math.PI * 2); ctx.fill();
    text(ctx, crop.name, x + 42, ry + 10, 14, '#3a5a2a');
    text(ctx, n > 0 ? `×${n}  = ${n * sellPriceOf(state, id)}c` : '—', x + 200, ry + 10, 14, n > 0 ? '#3a5a2a' : '#9aa58a', n > 0 ? 'bold' : 'normal');
    total += n * sellPriceOf(state, id);
  });
  text(ctx, `Total value: ${total}c`, x + 16, LAYOUT.harvestY + 168, 15, '#3a5a2a', 'bold');
  const b = LAYOUT.sellBtn;
  ctx.fillStyle = total > 0 ? '#e8a13a' : '#b8b09a';
  rr(ctx, b.x, b.y, b.w, b.h, 8); ctx.fill();
  text(ctx, 'Sell All (S)', b.x + b.w / 2, b.y + 15, 14, '#fff', 'bold', 'center');
}

function drawToolbelt(ctx, state, ui) {
  const y = LAYOUT.beltY;
  ctx.fillStyle = 'rgba(30, 60, 25, 0.55)';
  rr(ctx, 16, y, 850, LAYOUT.beltH, 12); ctx.fill();
  const tools = ['hoe', 'can', 'hand'];
  tools.forEach((id, i) => {
    const t = TOOLS[id];
    const tx = 28 + i * 118;
    const selected = state.selectedTool === id;
    ctx.fillStyle = selected ? '#ffe9a8' : 'rgba(255,251,235,0.85)';
    rr(ctx, tx, y + 6, 108, LAYOUT.beltH - 20, 10); ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#e8a13a'; ctx.lineWidth = 3;
      rr(ctx, tx, y + 6, 108, LAYOUT.beltH - 20, 10); ctx.stroke();
    }
    const label = id === 'can' ? '💧 Watering Can' : id === 'hoe' ? '⛏ Hoe' : '✋ Harvest Hand';
    text(ctx, label, tx + 54, y + 24, 12.5, '#3a5a2a', 'bold', 'center');
    const hint = id === 'can' ? 'key 2 · Water' : id === 'hoe' ? 'key 1 · Till' : 'key 3 · Harvest';
    text(ctx, hint, tx + 54, y + 46, 11, '#6a7a55', 'normal', 'center');
  });
  // selected seed chip
  const crop = CROPS[state.selectedSeed];
  ctx.fillStyle = 'rgba(255,251,235,0.9)';
  rr(ctx, 392, y + 6, 180, LAYOUT.beltH - 20, 10); ctx.fill();
  ctx.fillStyle = crop.color;
  ctx.beginPath(); ctx.arc(412, y + 32, 9, 0, Math.PI * 2); ctx.fill();
  text(ctx, `Planting: ${crop.name}`, 428, y + 24, 14, '#3a5a2a', 'bold');
  text(ctx, `×${state.seeds[state.selectedSeed] ?? 0} seeds · keys 4–8`, 428, y + 46, 11, '#6a7a55');
  text(ctx, 'Click a plot · Space = End Day · S = Sell', 592, y + 36, 12.5, '#eaf7dc');
}

function drawLog(ctx, state) {
  const y = LAYOUT.logY;
  ctx.fillStyle = 'rgba(30, 60, 25, 0.55)';
  rr(ctx, 16, y, 850, LAYOUT.logH, 12); ctx.fill();
  text(ctx, '📜 Garden Log', 30, y + 18, 13, '#ffe9a8', 'bold');
  state.log.slice(0, 3).forEach((line, i) => {
    text(ctx, line, 30, y + 42 + i * 20, 13, '#eaf7dc');
  });
}

function drawCursor(ctx, state, ui) {
  if (!ui.mouseInside) return;
  const { x, y } = ui.mouse;
  if (state.selectedTool === 'can') {
    drawWateringCan(ctx, x, y, 1.1, ui.mouseDown || ui.shotPouring);
  } else if (state.selectedTool === 'hoe') {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(0.5);
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(0, -12); ctx.stroke();
    ctx.fillStyle = '#b8c4cc';
    ctx.beginPath(); ctx.moveTo(-12, -12); ctx.lineTo(12, -12); ctx.lineTo(8, -20); ctx.lineTo(-8, -20); ctx.closePath(); ctx.fill();
    ctx.restore();
  } else {
    ctx.font = '26px Trebuchet MS, Verdana, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('✋', x, y);
  }
}
