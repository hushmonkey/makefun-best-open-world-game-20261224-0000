// Deterministic open world: a tilemap larger than the screen, a player that can
// walk or drive, scattered landmarks and crystals, and one beacon goal.
import { createRandom } from './random.js';
import { TILE, WORLD, PLAYER, CRYSTALS_NEEDED, CRYSTAL_RADIUS, LANDMARKS } from './config.js';

function tileAt(seed, tx, ty) {
  const r = createRandom((seed * 1000003 + tx * 97 + ty * 31 + 17) | 0);
  const v = r.next();
  if (v < 0.05) return 'water';
  if (v < 0.13) return 'forest';
  if (v < 0.20) return 'dirt';
  return 'grass';
}
export { tileAt };

export function createWorld(seed) {
  const player = { x: TILE * 3 + 20, y: TILE * 3 + 20, angle: 0, vehicle: false };
  const r = createRandom(seed);
  const landmarks = [];
  for (let i = 0; i < LANDMARKS.length; i++) {
    const lm = { ...LANDMARKS[i] };
    lm.x = TILE * (4 + r.int(WORLD.tilesX - 8)) + TILE / 2;
    lm.y = TILE * (4 + r.int(WORLD.tilesY - 8)) + TILE / 2;
    lm.size = lm.kind === 'goal' ? 26 : 20;
    landmarks.push(lm);
  }
  const goal = landmarks[landmarks.length - 1]; // Beacon
  const crystals = [];
  for (let i = 0; i < CRYSTALS_NEEDED; i++) {
    crystals.push({
      x: TILE * (2 + r.int(WORLD.tilesX - 4)) + TILE / 2,
      y: TILE * (2 + r.int(WORLD.tilesY - 4)) + TILE / 2,
      taken: false,
    });
  }
  const state = {
    seed, player, landmarks, crystals, goal,
    collected: 0, won: false,
    message: "Collect the crystals, then reach the Beacon.",
  };
  return { state, update, reset };

  function reset() {
    state.collected = 0;
    state.won = false;
    for (const c of state.crystals) c.taken = false;
    state.player.x = TILE * 3 + 20;
    state.player.y = TILE * 3 + 20;
    state.player.vehicle = false;
    state.message = "Collect the crystals, then reach the Beacon.";
  }

  function update(input, dt) {
    const p = state.player;
    p.vehicle = input.vehicle();
    const spd = p.vehicle ? PLAYER.speedVehicle : PLAYER.speedFoot;
    let mx = input.x, my = input.y;
    const len = Math.hypot(mx, my);
    if (len > 0) {
      mx /= len; my /= len;
      p.angle = Math.atan2(my, mx);
    }
    p.x += mx * spd * dt;
    p.y += my * spd * dt;
    const maxX = WORLD.tilesX * TILE - PLAYER.radius;
    const maxY = WORLD.tilesY * TILE - PLAYER.radius;
    p.x = Math.min(Math.max(PLAYER.radius, p.x), maxX);
    p.y = Math.min(Math.max(PLAYER.radius, p.y), maxY);
    for (const c of state.crystals) {
      if (!c.taken && Math.hypot(p.x - c.x, p.y - c.y) < PLAYER.radius + CRYSTAL_RADIUS) {
        c.taken = true;
        state.collected += 1;
      }
    }
    if (!state.won && state.collected >= CRYSTALS_NEEDED && Math.hypot(p.x - state.goal.x, p.y - state.goal.y) < PLAYER.radius + state.goal.size) {
      state.won = true;
      state.message = "Beacon reached — the way home is open.";
    } else if (state.collected >= CRYSTALS_NEEDED && !state.won) {
      state.message = "Crystals collected. Find the Beacon.";
    }
  }
}
