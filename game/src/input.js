// Derby Warung Kopi — keyboard and mouse input.
// One clear job: track what the player is pressing and where they clicked.

export class Input {
  constructor(canvas) {
    this.keys = new Set();
    this.mouse = { x: 0, y: 0, clicked: false, clickX: 0, clickY: 0 };
    this._onKeyDown = (e) => {
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
      this.keys.add(k);
      if (k === ' ') this.spacePressed = true;
      if (k === 'x' || k === 'enter') this.shootPressed = true;
      if (k === 'r') this.restartPressed = true;
      if (k === 'm') this.mutePressed = true;
    };
    this._onKeyUp = (e) => this.keys.delete(e.key.toLowerCase());
    this._onMouseMove = (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouse.x = ((e.clientX - r.left) / r.width) * canvas.width;
      this.mouse.y = ((e.clientY - r.top) / r.height) * canvas.height;
    };
    this._onClick = (e) => {
      this._onMouseMove(e);
      this.mouse.clicked = true;
      this.mouse.clickX = this.mouse.x;
      this.mouse.clickY = this.mouse.y;
    };
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    canvas.addEventListener('mousemove', this._onMouseMove);
    canvas.addEventListener('click', this._onClick);
    this.spacePressed = false;
    this.shootPressed = false;
    this.restartPressed = false;
    this.mutePressed = false;
  }

  // Movement vector from WASD or the arrow keys, normalised.
  moveVector() {
    let x = 0;
    let y = 0;
    if (this.keys.has('a') || this.keys.has('arrowleft')) x -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright')) x += 1;
    if (this.keys.has('w') || this.keys.has('arrowup')) y -= 1;
    if (this.keys.has('s') || this.keys.has('arrowdown')) y += 1;
    if (x !== 0 && y !== 0) {
      x *= Math.SQRT1_2;
      y *= Math.SQRT1_2;
    }
    return { x, y };
  }

  get sprinting() {
    return this.keys.has('shift');
  }

  // Edge-triggered actions: each press is consumed once by the game loop.
  consumeSpace() {
    const v = this.spacePressed;
    this.spacePressed = false;
    return v;
  }
  consumeShoot() {
    const v = this.shootPressed;
    this.shootPressed = false;
    return v;
  }
  consumeRestart() {
    const v = this.restartPressed;
    this.restartPressed = false;
    return v;
  }
  consumeMute() {
    const v = this.mutePressed;
    this.mutePressed = false;
    return v;
  }
  consumeClick() {
    const v = this.mouse.clicked;
    this.mouse.clicked = false;
    return v ? { x: this.mouse.clickX, y: this.mouse.clickY } : null;
  }
}
