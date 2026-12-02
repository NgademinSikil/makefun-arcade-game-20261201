// NOVA HARVEST — keyboard + mouse input. One object owns every key
// and pointer the game reads, so the update code never touches the DOM.
export function createInput(canvas) {
  const keys = new Set();
  const input = {
    keys,
    mouseX: 480,
    mouseY: 200,
    firing: false,
    pressedKeys: new Set(),
  };

  const KEY_ALIASES = {
    ArrowUp: 'up',
    KeyW: 'up',
    ArrowDown: 'down',
    KeyS: 'down',
    ArrowLeft: 'left',
    KeyA: 'left',
    ArrowRight: 'right',
    KeyD: 'right',
  };

  function onKeyDown(event) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
    const alias = KEY_ALIASES[event.code];
    if (alias) keys.add(alias);
    if (event.code === 'Space') input.firing = true;
    input.pressedKeys.add(event.code);
  }

  function onKeyUp(event) {
    const alias = KEY_ALIASES[event.code];
    if (alias) keys.delete(alias);
    if (event.code === 'Space') input.firing = false;
  }

  function onMouseMove(event) {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = ((event.clientX - rect.left) / rect.width) * canvas.width;
    input.mouseY = ((event.clientY - rect.top) / rect.height) * canvas.height;
  }

  function onMouseDown(event) {
    if (event.button === 0) input.firing = true;
    onMouseMove(event);
  }

  function onMouseUp(event) {
    if (event.button === 0) input.firing = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mouseup', onMouseUp);
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  // True once for the frame after a key goes down, then cleared by the loop.
  input.consumePress = function consumePress(code) {
    if (input.pressedKeys.has(code)) {
      input.pressedKeys.delete(code);
      return true;
    }
    return false;
  };

  input.endFrame = function endFrame() {
    input.pressedKeys.clear();
  };

  input.moveVector = function moveVector() {
    let x = 0;
    let y = 0;
    if (keys.has('left')) x -= 1;
    if (keys.has('right')) x += 1;
    if (keys.has('up')) y -= 1;
    if (keys.has('down')) y += 1;
    if (x !== 0 && y !== 0) {
      const inv = 1 / Math.sqrt(2);
      x *= inv;
      y *= inv;
    }
    return { x, y };
  };

  return input;
}
