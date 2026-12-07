// Starfall Survey — the game loop: screens, input wiring, the fixed-step
// simulation and the frame render. Owns no rules and draws nothing itself.

import { START_FUEL, VIEW } from './config.js';
import { createInput } from './input.js';
import { render, SCREEN_COMPLETE, SCREEN_PLAY, SCREEN_STRANDED, SCREEN_TITLE } from './render.js';
import { createShip, stepShip } from './ship.js';
import { buildWorld } from './world.js';
import { createExpedition, doInteract, doScan, stepExpedition } from './survey.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const params = new URLSearchParams(window.location.search);
const seed = Number.parseInt(params.get('seed') ?? '1', 10) || 1;
const shotName = params.get('shot');

const input = createInput(canvas);
let world = buildWorld(seed);
let ship = createShip(world.station.x, world.station.y - 120);
let expedition = createExpedition(world);
let screen = SCREEN_TITLE;
let navTarget = null;

function resetExpedition() {
  world = buildWorld(seed);
  ship = createShip(world.station.x, world.station.y - 120);
  expedition = createExpedition(world);
  ship.fuel = START_FUEL;
  navTarget = null;
}

if (shotName) {
  const staged = stageShot(shotName, world, ship, expedition);
  screen = staged.screen;
}

function launch() {
  if (screen === SCREEN_TITLE) screen = SCREEN_PLAY;
}

function step(dt) {
  if (screen === SCREEN_TITLE) {
    if (input.wasPressed('Enter') || input.takeClick()) launch();
    stepExpedition(world, ship, expedition, dt);
    return;
  }
  if (screen === SCREEN_COMPLETE || screen === SCREEN_STRANDED) {
    if (input.wasPressed('r') || input.wasPressed('R')) {
      resetExpedition();
      screen = SCREEN_TITLE;
    }
    return;
  }
  const click = input.takeClick();
  if (click) {
    const camX = Math.max(0, Math.min(3600 - VIEW.width, ship.x - VIEW.width / 2));
    const camY = Math.max(0, Math.min(2600 - VIEW.height, ship.y - VIEW.height / 2));
    const worldX = click.x + camX;
    const worldY = click.y + camY;
    let clicked = null;
    for (const planet of world.planets) {
      if (Math.hypot(planet.x - worldX, planet.y - worldY) < planet.radius + 30) clicked = planet;
    }
    navTarget = clicked ? { x: clicked.x, y: clicked.y } : null;
  }
  if (input.wasPressed(' ')) doScan(world, ship, expedition);
  if (input.wasPressed('e') || input.wasPressed('E')) doInteract(world, ship, expedition);
  stepShip(ship, input, dt);
  stepExpedition(world, ship, expedition, dt);
  if (expedition.complete) screen = SCREEN_COMPLETE;
  else if (expedition.stranded) screen = SCREEN_STRANDED;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  step(dt);
  input.drainPressed();
  render(ctx, world, ship, expedition, screen, navTarget);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
