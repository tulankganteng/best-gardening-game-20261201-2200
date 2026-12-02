// Sunpatch Garden — boot and game loop: sets up the canvas, applies a
// ?shot= staging preset for screenshots, then renders every frame.

import { CANVAS_H, CANVAS_W } from './config.js';
import { attachInput } from './input.js';
import { drawGame } from './render.js';
import { applyShot } from './shots.js';
import { createGameState } from './state.js';

const canvas = document.getElementById('garden');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;
const ctx = canvas.getContext('2d');

const state = createGameState();
const ui = {
  mouse: { x: CANVAS_W / 2, y: 300 },
  mouseInside: false,
  mouseDown: false,
  hoverPlot: null,
  flashPlot: null,
  flashUntil: 0,
  shotPouring: false,
};

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) applyShot(state, ui, shot);

attachInput(canvas, state, ui);

function frame(t) {
  drawGame(ctx, state, ui, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
