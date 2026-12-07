// Starfall Survey — keyboard and mouse input, one job: remember what the
// player is holding and where they clicked, nothing else.

export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  let click = null;

  function keyName(event) {
    return event.key.length === 1 ? event.key.toLowerCase() : event.key;
  }

  window.addEventListener('keydown', (event) => {
    const name = keyName(event);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
      event.preventDefault();
    }
    if (!keys.has(name)) pressed.add(name);
    keys.add(name);
  });
  window.addEventListener('keyup', (event) => {
    keys.delete(keyName(event));
  });
  window.addEventListener('blur', () => {
    keys.clear();
  });
  canvas.addEventListener('mousedown', (event) => {
    const rect = canvas.getBoundingClientRect();
    click = {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  });

  return {
    held(name) {
      return keys.has(name);
    },
    // True once per physical press; the game loop drains it each frame.
    wasPressed(name) {
      return pressed.has(name);
    },
    drainPressed() {
      pressed.clear();
    },
    takeClick() {
      const taken = click;
      click = null;
      return taken;
    },
    thrustVector() {
      let x = 0;
      let y = 0;
      if (keys.has('ArrowLeft') || keys.has('a')) x -= 1;
      if (keys.has('ArrowRight') || keys.has('d')) x += 1;
      if (keys.has('ArrowUp') || keys.has('w')) y -= 1;
      if (keys.has('ArrowDown') || keys.has('s')) y += 1;
      if (x !== 0 && y !== 0) {
        const len = Math.hypot(x, y);
        x /= len;
        y /= len;
      }
      return { x, y };
    },
  };
}
