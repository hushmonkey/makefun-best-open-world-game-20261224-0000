// Draws the visible slice of the world, the landmarks, crystals and player,
// plus a screen-space HUD and minimap.
import { tileAt } from './world.js';
import { TILE, WORLD, VIEW, PLAYER, CRYSTALS_NEEDED, CRYSTAL_RADIUS, LANDMARKS, PALETTE, FONT } from './config.js';

const TILE_COLORS = {
  grass: PALETTE.grass,
  grassAlt: PALETTE.grassAlt,
  dirt: PALETTE.dirt,
  water: PALETTE.water,
  forest: PALETTE.forest,
  road: PALETTE.road,
};

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  return { draw };

  function draw(state, screen, info) {
    const { player } = state;
    const worldW = WORLD.tilesX * TILE;
    const worldH = WORLD.tilesY * TILE;

    // Camera centered on the player, clamped to the world bounds.
    let cx = player.x - VIEW.width / 2;
    let cy = player.y - VIEW.height / 2;
    cx = Math.min(Math.max(0, cx), worldW - VIEW.width);
    cy = Math.min(Math.max(0, cy), worldH - VIEW.height);

    ctx.save();
    ctx.translate(-cx, -cy);

    // World background.
    ctx.fillStyle = PALETTE.sky;
    ctx.fillRect(0, 0, worldW, worldH);

    // Tiles visible in the viewport.
    const tx0 = Math.floor(cx / TILE) - 1;
    const tx1 = Math.ceil((cx + VIEW.width) / TILE) + 1;
    const ty0 = Math.floor(cy / TILE) - 1;
    const ty1 = Math.ceil((cy + VIEW.height) / TILE) + 1;
    for (let ty = ty0; ty <= ty1; ty++) {
      for (let tx = tx0; tx <= tx1; tx++) {
        if (tx < 0 || ty < 0 || tx >= WORLD.tilesX || ty >= WORLD.tilesY) continue;
        const kind = tileAt(state.seed, tx, ty);
        ctx.fillStyle = TILE_COLORS[kind];
        ctx.fillRect(tx * TILE, ty * TILE, TILE, TILE);
        ctx.strokeStyle = 'rgba(0,0,0,0.05)';
        ctx.strokeRect(tx * TILE, ty * TILE, TILE, TILE);
      }
    }

    // Crystals (the task).
    ctx.fillStyle = '#f2c94c';
    for (const c of state.crystals) {
      if (c.taken) continue;
      ctx.beginPath();
      ctx.moveTo(c.x, c.y - CRYSTAL_RADIUS);
      ctx.lineTo(c.x + CRYSTAL_RADIUS, c.y);
      ctx.lineTo(c.x, c.y + CRYSTAL_RADIUS);
      ctx.lineTo(c.x - CRYSTAL_RADIUS, c.y);
      ctx.closePath();
      ctx.fill();
    }

    // Landmarks (named places across the world).
    for (const lm of state.landmarks) {
      ctx.fillStyle = lm.color;
      if (lm.kind === 'lake') {
        ctx.beginPath(); ctx.arc(lm.x, lm.y, lm.size, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke(); ctx.lineWidth = 1;
      } else if (lm.kind === 'goal') {
        ctx.fillStyle = '#00ff88';
        ctx.beginPath(); ctx.arc(lm.x, lm.y, lm.size, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#000000'; ctx.lineWidth = 2; ctx.stroke(); ctx.lineWidth = 1;
      } else if (lm.kind === 'tower') {
        ctx.fillRect(lm.x - lm.size / 2, lm.y - lm.size, lm.size, lm.size * 1.7);
        ctx.fillRect(lm.x - lm.size / 4, lm.y - lm.size * 1.7, lm.size / 2, lm.size / 2);
      } else if (lm.kind === 'tent') {
        ctx.beginPath();
        ctx.moveTo(lm.x, lm.y - lm.size);
        ctx.lineTo(lm.x - lm.size, lm.y + lm.size / 2);
        ctx.lineTo(lm.x + lm.size, lm.y + lm.size / 2);
        ctx.closePath(); ctx.fill();
      } else {
        ctx.beginPath(); ctx.arc(lm.x, lm.y, lm.size, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = PALETTE.ui;
      ctx.font = '13px ' + FONT;
      ctx.textAlign = 'center';
      ctx.fillText(lm.name, lm.x, lm.y - lm.size - 7);
    }

    // Player.
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.angle);
    ctx.fillStyle = player.vehicle ? '#ffd166' : '#4fc3f7';
    if (player.vehicle) ctx.fillRect(-14, -10, 28, 20);
    else {
      ctx.beginPath(); ctx.arc(0, 0, PLAYER.radius, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#000000'; ctx.lineWidth = 2; ctx.stroke(); ctx.lineWidth = 1;
    }
    ctx.fillStyle = '#000000';
    ctx.beginPath(); ctx.moveTo(0, -PLAYER.radius - 4); ctx.lineTo(4, 4); ctx.lineTo(-4, 4); ctx.closePath(); ctx.fill();
    ctx.restore();

    ctx.restore(); // back to screen space

    // Title screen overlay.
    if (screen === 'title') {
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillRect(0, 0, VIEW.width, VIEW.height);
      ctx.fillStyle = '#00ff88';
      ctx.font = 'bold 56px ' + FONT;
      ctx.textAlign = 'center';
      ctx.fillText('AETHER ROAD', VIEW.width / 2, VIEW.height / 2 - 40);
      ctx.fillStyle = PALETTE.ui;
      ctx.font = '20px ' + FONT;
      ctx.fillText('Collect the crystals, then reach the Beacon', VIEW.width / 2, VIEW.height / 2 + 10);
      ctx.font = '15px ' + FONT;
      ctx.fillStyle = PALETTE.muted;
      ctx.fillText('WASD/arrows move  •  Hold V to drive', VIEW.width / 2, VIEW.height / 2 + 42);
      return;
    }

    // HUD overlay.
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = PALETTE.ui;
    ctx.font = '16px ' + FONT;
    ctx.textAlign = 'left';
    ctx.fillText(info.message, 18, 34);
    ctx.fillText(`Crystals ${state.collected}/${CRYSTALS_NEEDED}  ${state.collected >= CRYSTALS_NEEDED ? '» GO TO THE BEACON' : ''}`, 18, 58);
    ctx.fillText(`WASD/arrows move  •  Hold V to drive`, 18, VIEW.height - 26);

    // Minimap.
    const mw = 160, mh = 108, mx = VIEW.width - mw - 16, my = VIEW.height - mh - 16;
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(mx, my, mw, mh);
    ctx.strokeStyle = PALETTE.ui;
    ctx.strokeRect(mx, my, mw, mh);
    const sx = mw / worldW;
    const sy = mh / worldH;
    for (const lm of state.landmarks) {
      ctx.fillStyle = lm.color;
      ctx.fillRect(mx + lm.x * sx, my + lm.y * sy, 2, 2);
    }
    for (const c of state.crystals) {
      if (!c.taken) {
        ctx.fillStyle = '#f2c94c';
        ctx.fillRect(mx + c.x * sx, my + c.y * sy, 2, 2);
      }
    }
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(mx + player.x * sx - 1, my + player.y * sy - 1, 3, 3);
    ctx.textAlign = 'center';
    ctx.fillText('world', mx + mw / 2, my + mh + 13);

    if (state.won) {
      ctx.fillStyle = 'rgba(0,0,0,0.8)';
      ctx.fillRect(0, 0, VIEW.width, VIEW.height);
      ctx.fillStyle = '#00ff88';
      ctx.font = 'bold 42px ' + FONT;
      ctx.textAlign = 'center';
      ctx.fillText('BEACON REACHED', VIEW.width / 2, VIEW.height / 2);
    }
  }
}
