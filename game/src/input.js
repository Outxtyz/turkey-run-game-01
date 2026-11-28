// Turkey Trot — keyboard and mouse input, edge-triggered so a held key
// never double-fires a jump.
export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  let mouseX = 0;
  let mouseY = 0;
  let mousePressed = false;

  function codeOf(event) {
    return event.code || event.key || '';
  }

  window.addEventListener('keydown', (event) => {
    const code = codeOf(event);
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) {
      event.preventDefault();
    }
    if (!keys.has(code)) pressed.add(code);
    keys.add(code);
  });
  window.addEventListener('keyup', (event) => {
    keys.delete(codeOf(event));
  });
  window.addEventListener('blur', () => {
    keys.clear();
  });

  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = (event.clientX - rect.left) * (canvas.width / rect.width);
    mouseY = (event.clientY - rect.top) * (canvas.height / rect.height);
    mousePressed = true;
    // A click is also a jump, so the game is fully playable by mouse.
    pressed.add('PointerJump');
  });
  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = (event.clientX - rect.left) * (canvas.width / rect.width);
    mouseY = (event.clientY - rect.top) * (canvas.height / rect.height);
  });

  return {
    isDown(code) { return keys.has(code); },
    wasPressed(code) { return pressed.has(code); },
    jumpPressed() {
      return pressed.has('Space') || pressed.has('ArrowUp') || pressed.has('KeyW') || pressed.has('PointerJump');
    },
    slideHeld() {
      return keys.has('ArrowDown') || keys.has('KeyS');
    },
    dashPressed() {
      return pressed.has('ShiftLeft') || pressed.has('ShiftRight') || pressed.has('KeyX');
    },
    restartPressed() {
      return pressed.has('KeyR') || pressed.has('Enter');
    },
    mutePressed() {
      return pressed.has('KeyM');
    },
    takeMouse() {
      const p = mousePressed;
      mousePressed = false;
      return p ? { x: mouseX, y: mouseY } : null;
    },
    // Where the pointer is right now, in canvas pixels.
    mousePos() { return { x: mouseX, y: mouseY }; },
    endFrame() { pressed.clear(); },
  };
}
