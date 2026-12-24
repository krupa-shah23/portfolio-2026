import { createEngine } from './soundEngine.js';

// Browsers only allow sound after a click, tap or key press, so it is
// 'waiting' until then. The visitor's choice of 'on' or 'off' is remembered.
const KEY = 'sound';
let state = 'waiting';
let ctx = null;
let engine = null;
let sleep;
const listeners = new Set();

const setState = (next) => {
  if (state === next) return;
  state = next;
  listeners.forEach((fn) => fn());
};
const store = (action) => {
  try { return action(window.localStorage); } catch { return null; }
};

export const sound = {
  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  getState: () => state,

  recall() {
    if (state === 'waiting' && store((s) => s.getItem(KEY)) === 'off') setState('off');
  },

  // Opening the speakers holds the page up for a moment, so it happens before
  // the first click. The browser keeps them silent until then.
  prepare() {
    if (state === 'waiting' && window.AudioContext) ctx ??= new AudioContext();
  },

  async start() {
    clearTimeout(sleep);
    if (!window.AudioContext) return;
    ctx ??= new AudioContext();
    engine ??= createEngine(ctx);
    await ctx.resume().catch(() => {});
    if (ctx.state !== 'running') return;
    engine.fade(true);
    setState('on');
  },

  toggle() {
    if (state === 'on') {
      setState('off');
      engine.fade(false);
      sleep = setTimeout(() => ctx.suspend(), 600);
      store((s) => s.setItem(KEY, 'off'));
    } else {
      sound.start();
      store((s) => s.setItem(KEY, 'on'));
    }
  },

  // Silence while the tab is in the background.
  hide(hidden) {
    if (state !== 'on') return;
    if (hidden) ctx.suspend();
    else ctx.resume();
  },

  play(name, opts) {
    if (state === 'on') engine.play(name, opts);
  },
  update(p, v) {
    if (state === 'on') engine.update(p, v);
  },
};
