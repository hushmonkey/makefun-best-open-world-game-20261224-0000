// Boot and the one loop. ?seed=N fixes the world. ?shot=start|play|landmark|goal
// stages a screenshot scene, paints it twice and sets window.__shotReady.
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { createRenderer } from './render.js';
import { createInput } from './input.js';
import { VIEW, CRYSTALS_NEEDED } from './config.js';

const MAX_FRAME = 0.25;
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number.isInteger(Number.parseInt(params.get('seed') ?? '', 10))
  ? Number.parseInt(params.get('seed'))
  : Date.now() % 1000000;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const input = createInput();

let screen = shot === 'start' ? 'title' : 'play';
let info = { collected: 0, needed: CRYSTALS_NEEDED, won: false, message: world.state.message };
let accumulator = 0;
let last = performance.now();

// Frame the screenshot scenes at interesting places.
if (shot === 'goal') {
  world.state.player.x = world.state.goal.x;
  world.state.player.y = world.state.goal.y - 70;
} else if (shot === 'landmark') {
  const lm = world.state.landmarks[1];
  world.state.player.x = lm.x - 90;
  world.state.player.y = lm.y;
}

function announce(message) { status.textContent = message; }

function step() {
  const dir = input.direction();
  world.state.player.vehicle = input.vehicle();
  world.update(dir, STEP);
  info.collected = world.state.collected;
  info.won = world.state.won;
  info.message = world.state.message;
}

function frame(now) {
  requestAnimationFrame(frame);
  accumulator += Math.min((now - last) / 1000, MAX_FRAME);
  last = now;
  while (accumulator >= STEP) { step(); accumulator -= STEP; }
  renderer.draw(world.state, screen, info);
  announce(info.message);
}

function paintShot() {
  renderer.draw(world.state, screen, info);
}

if (shot) {
  // Screenshot mode: frame the scene and draw it once, synchronously.
  // The canvas then stays on that frame for the screenshot harness.
  renderer.draw(world.state, screen, info);
} else {
  announce("Aether Road. WASD/arrows move, hold V to drive. Collect the crystals, then reach the Beacon.");
  requestAnimationFrame(frame);
}
