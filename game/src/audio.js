// Derby Warung Kopi — sound effects.
// One clear job: every sound in the game, synthesised with WebAudio, no audio files.

export class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this._cheerNodes = null;
  }

  // Browsers only allow audio after a user gesture: call this from the first input.
  ensure() {
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume();
  }

  _tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  _noise(dur, vol, filterFreq) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter).connect(gain).connect(this.ctx.destination);
    src.start(t0);
  }

  kick() {
    this._noise(0.09, 0.5, 300);
    this._tone(110, 0.1, 'sine', 0.5, 55);
  }
  pass() {
    this._noise(0.06, 0.3, 700);
  }
  whistle(long = false) {
    this._tone(2350, long ? 0.9 : 0.25, 'square', 0.12);
    if (long) setTimeout(() => this._tone(2350, 0.5, 'square', 0.12), 250);
  }
  cheer() {
    // The crowd: a swell of noise plus a rising whistle of joy.
    this._noise(1.4, 0.55, 900);
    this._tone(520, 0.7, 'triangle', 0.1, 880);
  }
  click() {
    this._tone(660, 0.06, 'triangle', 0.15);
  }
}
