let ctx = null;

export const audioSupported = () => !!(window.AudioContext || window.webkitAudioContext);

export function getCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC({ latencyHint: 'interactive' });
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

const WAVE_GAIN = { sine: 1, triangle: 0.9, square: 0.32, sawtooth: 0.36 };
const level = (v, w) => Math.pow(Math.max(0, Math.min(1, v)), 2) * (WAVE_GAIN[w] || 1) * 0.9;
const LAG = 60;

export class MorsePlayer {
  constructor() {
    this.events = [];
    this.total = 0;
    this.opts = {};
    this.cb = {};
    this.status = 'idle';
    this.timer = 0;
    this.loopTimer = 0;
    this.osc = null;
    this.gain = null;
    this.t0 = 0;
    this.base = 0;
    this.idx = 0;
    this.cur = -1;
    this.pausedAt = 0;
    this.lag = 0;
  }

  load(events, total, opts = {}, cb = {}) {
    this.stop(true);
    this.events = events;
    this.total = total;
    this.opts = opts;
    this.cb = cb;
    this.pausedAt = 0;
  }

  _set(s) { this.status = s; if (this.cb.onState) this.cb.onState(s); }

  play() {
    if (!this.events.length || this.status === 'playing') return;
    this._start(this.status === 'paused' ? this.pausedAt : 0);
  }

  _start(fromMs) {
    const ev = this.events;
    let i = 0;
    while (i < ev.length - 1 && ev[i].at + ev[i].ms <= fromMs) i++;
    this.base = ev[i] ? ev[i].at : 0;
    this.idx = i;
    this.cur = -1;
    this.lag = this.opts.sound !== false ? LAG : 0;
    this.t0 = performance.now();
    if (this.opts.sound !== false) this._tone(i);
    this._set('playing');
    window.clearInterval(this.timer);
    this.timer = window.setInterval(() => this._tick(), 12);
  }

  _tone(i) {
    const c = getCtx();
    if (!c) return;
    const o = this.opts;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = o.waveform || 'sine';
    osc.frequency.value = o.frequency || 600;
    g.gain.value = 0;
    osc.connect(g);
    g.connect(c.destination);
    const lvl = level(o.volume == null ? 0.7 : o.volume, o.waveform);
    const lead = c.currentTime + LAG / 1000;
    const r = 0.005;
    for (let k = i; k < this.events.length; k++) {
      const e = this.events[k];
      if (!e.on) continue;
      const s = lead + (e.at - this.base) / 1000;
      const d = e.ms / 1000;
      g.gain.setValueAtTime(0, s);
      g.gain.linearRampToValueAtTime(lvl, s + r);
      g.gain.setValueAtTime(lvl, s + d - r);
      g.gain.linearRampToValueAtTime(0, s + d);
    }
    osc.start();
    osc.stop(lead + (this.total - this.base) / 1000 + 0.2);
    this.osc = osc;
    this.gain = g;
  }

  _tick() {
    const el = performance.now() - this.t0 - this.lag + this.base;
    if (el < this.base) return;
    const ev = this.events;
    let i = this.idx;
    while (i < ev.length - 1 && ev[i + 1].at <= el) i++;
    if (i !== this.cur) {
      this.cur = i;
      this.idx = i;
      const e = ev[i];
      if (this.opts.vibrate && e.on && navigator.vibrate) navigator.vibrate(Math.round(e.ms));
      if (this.cb.onTick) this.cb.onTick(e, i);
    }
    if (this.cb.onProgress) this.cb.onProgress(Math.min(1, el / this.total));
    if (el >= this.total) this._end();
  }

  _end() {
    this._cleanup();
    if (this.opts.loop && this.status === 'playing') {
      if (this.cb.onTick) this.cb.onTick(null, -1);
      this.loopTimer = window.setTimeout(() => { if (this.status === 'playing') this._start(0); }, 900);
      return;
    }
    this.status = 'idle';
    this.pausedAt = 0;
    if (this.cb.onEnd) this.cb.onEnd();
  }

  _cleanup() {
    window.clearInterval(this.timer);
    window.clearTimeout(this.loopTimer);
    this.timer = 0;
    try {
      if (this.osc && this.gain && ctx) {
        this.gain.gain.cancelScheduledValues(0);
        this.gain.gain.setValueAtTime(0, ctx.currentTime);
        this.osc.stop();
        this.osc.disconnect();
        this.gain.disconnect();
      }
    } catch (e) { /* node already stopped */ }
    this.osc = null;
    this.gain = null;
    if (navigator.vibrate) navigator.vibrate(0);
  }

  pause() {
    if (this.status !== 'playing') return;
    const el = performance.now() - this.t0 - this.lag + this.base;
    this.pausedAt = Math.max(this.base, el);
    this._cleanup();
    this._set('paused');
  }

  stop(silent = false) {
    this._cleanup();
    this.pausedAt = 0;
    this.status = 'idle';
    if (!silent) {
      if (this.cb.onState) this.cb.onState('idle');
      if (this.cb.onTick) this.cb.onTick(null, -1);
      if (this.cb.onProgress) this.cb.onProgress(0);
    }
  }
}

export class ToneKey {
  constructor() { this.osc = null; this.gain = null; }

  down(o = {}) {
    const c = getCtx();
    if (!c || this.osc) return;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = o.waveform || 'sine';
    osc.frequency.value = o.frequency || 600;
    g.gain.value = 0;
    osc.connect(g);
    g.connect(c.destination);
    osc.start();
    g.gain.linearRampToValueAtTime(level(o.volume == null ? 0.7 : o.volume, o.waveform), c.currentTime + 0.006);
    this.osc = osc;
    this.gain = g;
  }

  up() {
    if (!this.osc || !ctx) return;
    const t = ctx.currentTime;
    try {
      this.gain.gain.cancelScheduledValues(t);
      this.gain.gain.setValueAtTime(this.gain.gain.value, t);
      this.gain.gain.linearRampToValueAtTime(0, t + 0.008);
      this.osc.stop(t + 0.02);
    } catch (e) { /* already stopped */ }
    this.osc = null;
    this.gain = null;
  }
}

export function beep(o = {}, ms = 120) {
  const k = new ToneKey();
  k.down(o);
  window.setTimeout(() => k.up(), ms);
}
