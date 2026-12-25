// Tiny deterministic LCG so every seed yields the same world.
const MUL = 16807;
const MOD = 2147483647;
export function createRandom(seed) {
  let s = ((seed >>> 0) % MOD) || 1;
  return {
    next: () => { s = (s * MUL) % MOD; return s / MOD; },
    int: (n) => Math.floor(((s = (s * MUL) % MOD) / MOD) * n),
  };
}
