// Tuning for the open world. Drawing happens in a fixed 1280x720 viewport;
// the camera follows the player across a much larger deterministic tile world.
export const TILE = 32;
export const VIEW = { width: 1280, height: 720 };
export const WORLD = { tilesX: 96, tilesY: 64 }; // 3072 x 2048 px world
export const STEP = 1 / 60;

export const PLAYER = {
  radius: 10,
  speedFoot: 260,
  speedVehicle: 520,
};

export const CRYSTALS_NEEDED = 5;
export const CRYSTAL_RADIUS = 8;

export const LANDMARKS = [
  { name: "Spire", color: "#e5534b", kind: "tower" },
  { name: "Basin", color: "#4fc3f7", kind: "lake" },
  { name: "Camp", color: "#f2c94c", kind: "tent" },
  { name: "Ruins", color: "#b388ff", kind: "arch" },
  { name: "Beacon", color: "#00ff88", kind: "goal" },
];

export const PALETTE = {
  grass: "#6fb06b",
  grassAlt: "#5e9a5a",
  dirt: "#a67c52",
  water: "#5b8dbd",
  forest: "#2d5a27",
  road: "#8a8a8a",
  sky: "#1b1f2a",
  ui: "#eef1f5",
  muted: "#8b93a3",
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
