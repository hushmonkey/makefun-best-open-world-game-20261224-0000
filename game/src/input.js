export function createInput() {
  const keys = {};
  window.addEventListener('keydown', (e) => { keys[e.code] = true; });
  window.addEventListener('keyup', (e) => { keys[e.code] = false; });
  return {
    direction() {
      let x = 0, y = 0;
      if (keys['ArrowLeft'] || keys['KeyA']) x -= 1;
      if (keys['ArrowRight'] || keys['KeyD']) x += 1;
      if (keys['ArrowUp'] || keys['KeyW']) y -= 1;
      if (keys['ArrowDown'] || keys['KeyS']) y += 1;
      return { x, y };
    },
    vehicle() { return !!keys['KeyV']; },
  };
}
