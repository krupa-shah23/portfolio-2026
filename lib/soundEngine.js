import { band, clamp01, smooth } from './stages.js';

// Every sound on the site is generated here with the Web Audio API, so there
// are no audio files to download or license. Everything is tuned around A.
const A = 110;
const semis = (n) => A * 2 ** (n / 12);
// One bell per stage, climbing a pentatonic scale from the galaxy to the desk.
const ARRIVALS = [12, 14, 16, 19, 21, 24, 26, 28, 31].map(semis);
const TANPURA = [7, 12, 12, 0].map(semis);
const EVENING = [[5, 12, 16, 21], [0, 11, 16, 19]].map((chord) => chord.map((n) => semis(n + 5)));

const LOOP_SECONDS = 4;

function noiseBuffer(ctx, kind) {
  const n = LOOP_SECONDS * ctx.sampleRate;
  const fade = Math.floor(ctx.sampleRate * 0.25);
  const raw = new Float32Array(n + fade);
  let a = 0;
  let b = 0;
  let c = 0;
  let brown = 0;
  for (let i = 0; i < raw.length; i++) {
    const w = Math.random() * 2 - 1;
    if (kind === 'brown') {
      brown = (brown + 0.02 * w) / 1.02;
      raw[i] = brown * 3.5;
    } else {
      a = 0.99765 * a + w * 0.099046;
      b = 0.963 * b + w * 0.2965164;
      c = 0.57 * c + w * 1.0526913;
      raw[i] = (a + b + c + w * 0.1848) * 0.16;
    }
  }
  const buffer = ctx.createBuffer(1, n, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  data.set(raw.subarray(0, n));
  // Blend the end back into the start so the loop has no click.
  for (let i = 0; i < fade; i++) {
    const t = i / fade;
    data[i] = raw[i] * Math.sqrt(t) + raw[n + i] * Math.sqrt(1 - t);
  }
  return buffer;
}

function hallBuffer(ctx) {
  const n = Math.floor(2.6 * ctx.sampleRate);
  const buffer = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    let low = 0;
    for (let i = 0; i < n; i++) {
      const t = i / n;
      low += (Math.random() * 2 - 1 - low) * (0.5 - 0.42 * t);
      data[i] = low * (1 - t) ** 3.2;
    }
  }
  return buffer;
}

export function createEngine(ctx) {
  const node = (type, props = {}) => {
    const n = ctx[`create${type}`]();
    Object.entries(props).forEach(([k, v]) => {
      if (n[k] instanceof AudioParam) n[k].value = v;
      else n[k] = v;
    });
    return n;
  };
  const chain = (...nodes) => {
    nodes.reduce((from, to) => { from.connect(to); return to; });
    return nodes[0];
  };

  const master = node('Gain', { gain: 0 });
  const limiter = node('DynamicsCompressor', { threshold: -12, knee: 8, ratio: 12, attack: 0.004, release: 0.2 });
  chain(master, limiter, ctx.destination);
  const hall = node('Convolver', { buffer: hallBuffer(ctx) });
  chain(hall, node('Gain', { gain: 0.55 }), master);

  const pink = noiseBuffer(ctx, 'pink');
  const brown = noiseBuffer(ctx, 'brown');
  const loop = (buffer, rate = 1) => {
    const src = node('BufferSource', { buffer, loop: true, playbackRate: rate });
    src.start(0, Math.random() * LOOP_SECONDS);
    return src;
  };
  const wobble = (param, hz, depth) => {
    const lfo = node('Oscillator', { frequency: hz });
    const amount = node('Gain', { gain: depth });
    chain(lfo, amount);
    amount.connect(param);
    lfo.start();
  };

  /* ---------- Beds: always running, faded up and down by position ---------- */
  const bed = (reverb = 0) => {
    const g = node('Gain', { gain: 0 });
    g.connect(master);
    if (reverb) chain(g, node('Gain', { gain: reverb }), hall);
    return g;
  };

  const space = bed(0.5);
  const spaceTone = node('BiquadFilter', { type: 'lowpass', frequency: 620, Q: 0.4 });
  spaceTone.connect(space);
  wobble(spaceTone.frequency, 0.06, 260);
  [[-12, 0.3], [-5, 0.22], [0, 0.26], [7, 0.16], [14, 0.1], [19, 0.07]].forEach(([n, level], i) => {
    [-4, 4].forEach((detune) => {
      const g = node('Gain', { gain: level * 0.5 });
      const osc = node('Oscillator', { type: i < 3 ? 'triangle' : 'sine', frequency: semis(n), detune });
      chain(osc, g, spaceTone);
      osc.start();
      wobble(g.gain, 0.05 + i * 0.023, level * 0.2);
    });
  });

  const sun = bed();
  const sunRumble = node('Gain', { gain: 0.8 });
  chain(loop(brown, 0.7), node('BiquadFilter', { type: 'lowpass', frequency: 170 }), sunRumble, sun);
  wobble(sunRumble.gain, 0.4, 0.25);

  const travel = bed(0.25);
  const travelTone = node('BiquadFilter', { type: 'bandpass', frequency: 300, Q: 0.8 });
  chain(loop(pink), travelTone, travel);

  const wind = bed(0.15);
  const windTone = node('BiquadFilter', { type: 'bandpass', frequency: 520, Q: 0.6 });
  chain(loop(pink, 0.8), windTone, wind);
  wobble(windTone.frequency, 0.23, 190);

  const city = bed();
  chain(loop(brown), node('BiquadFilter', { type: 'highpass', frequency: 90 }), node('BiquadFilter', { type: 'lowpass', frequency: 520 }), city);

  const room = bed();
  chain(loop(pink, 0.6), node('BiquadFilter', { type: 'lowpass', frequency: 340 }), room);

  const levels = new Map();
  const glide = (param, value, time = 0.12) => {
    if (Math.abs((levels.get(param) ?? -1) - value) < 0.0015 * Math.max(1, value)) return;
    levels.set(param, value);
    param.setTargetAtTime(value, ctx.currentTime, time);
  };

  /* ---------- One-shots ---------- */
  // A voice that fades itself out: attack to peak, then an exponential tail.
  const voice = (at, { peak, attack = 0.005, length, pan = 0, reverb = 0 }) => {
    const env = node('Gain', { gain: 0 });
    env.gain.setValueAtTime(0, at);
    env.gain.linearRampToValueAtTime(peak, at + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, at + length);
    const place = node('StereoPanner', { pan });
    chain(env, place, master);
    if (reverb) chain(place, node('Gain', { gain: reverb }), hall);
    return env;
  };
  const tone = (at, frequency, opts) => {
    const osc = node('Oscillator', { type: opts.type ?? 'sine', frequency });
    if (opts.to) osc.frequency.exponentialRampToValueAtTime(opts.to, at + opts.length);
    const env = voice(at, opts);
    if (opts.filter) chain(osc, node('BiquadFilter', opts.filter), env);
    else osc.connect(env);
    osc.start(at);
    osc.stop(at + opts.length + 0.05);
    return osc;
  };
  const hiss = (at, { from, to = from, Q = 1, ...opts }) => {
    const src = node('BufferSource', { buffer: pink, loop: true });
    const filter = node('BiquadFilter', { type: 'bandpass', frequency: from, Q });
    filter.frequency.setValueAtTime(from, at);
    filter.frequency.exponentialRampToValueAtTime(to, at + opts.length);
    chain(src, filter, voice(at, opts));
    src.start(at, Math.random() * 3);
    src.stop(at + opts.length + 0.05);
  };
  const bell = (at, hz, peak, length = 2.4, pan = 0) => {
    [[1, 1, 1], [2, 0.32, 0.6], [3.01, 0.12, 0.35], [5.4, 0.05, 0.18]].forEach(([ratio, level, hold]) =>
      tone(at, hz * ratio, { peak: peak * level, attack: 0.008, length: length * hold, pan, reverb: 0.6 }));
  };
  const beeps = (at, pattern, { pan = 0, peak = 0.05 } = {}) =>
    pattern.forEach((hz, i) => hz && tone(at + i * 0.11, hz, { peak, attack: 0.006, length: 0.1, pan, reverb: 0.9 }));

  const CALLS = [[1760, 1760, 0, 2217], [1480, 0, 1480], [2217, 1865, 1480], [1661, 1661, 1661]];

  const sounds = {
    arrive: (at, { stage }) => {
      if (stage < ARRIVALS.length) bell(at, ARRIVALS[stage], 0.13);
      // Sitting down at the computer: it starts up.
      else [17, 24, 28, 33].forEach((n, i) => bell(at + i * 0.13, semis(n), 0.09, 1.8, -0.3 + i * 0.2));
    },
    // Everything has been seen.
    finish: (at) => {
      [24, 28, 31, 36].forEach((n, i) => bell(at + i * 0.1, semis(n), 0.08, 2, -0.3 + i * 0.2));
    },
    tick: (at) => {
      tone(at, 1500, { to: 700, peak: 0.07, attack: 0.002, length: 0.05 });
    },
    flip: (at) => {
      hiss(at, { from: 700, to: 2600, peak: 0.4, attack: 0.07, length: 0.26 });
      tone(at + 0.2, 240, { to: 150, peak: 0.13, length: 0.09 });
    },
    // A hardcover creaks open and a page turns.
    page: (at, { index = 0 }) => {
      const pan = index * 0.3 - 0.45;
      tone(at, 165, { to: 95, peak: 0.07, attack: 0.002, length: 0.1, pan });
      hiss(at + 0.03, { from: 800, to: 2400, Q: 0.8, peak: 0.2, attack: 0.06, length: 0.24, pan });
      hiss(at + 0.2, { from: 2600, to: 1300, Q: 0.9, peak: 0.13, attack: 0.04, length: 0.22, pan });
    },
    // The ID card's metal clip rattles when it is picked up...
    grab: (at) => {
      [3120, 4270, 3560].forEach((hz, i) =>
        tone(at + i * 0.045, hz, { peak: 0.05, attack: 0.001, length: 0.16, pan: 0.35, reverb: 0.3 }));
      hiss(at, { from: 1500, peak: 0.12, attack: 0.004, length: 0.07, pan: 0.35 });
    },
    // ...and the card swooshes through the air when it is let go.
    swing: (at, { force = 0.5 }) => {
      hiss(at, { from: 380, to: 500 + 900 * force, Q: 1.4, peak: 0.12 + 0.4 * force, attack: 0.09, length: 0.55, pan: 0.3 });
      [2890, 3710].forEach((hz, i) =>
        tone(at + 0.32 + i * 0.07, hz, { peak: 0.012 + 0.03 * force, attack: 0.001, length: 0.14, pan: 0.35, reverb: 0.3 }));
    },
    // A sparkle for the holographic certificates.
    shimmer: (at, { index = 0 }) => {
      if (at < next.shimmer) return;
      next.shimmer = at + 0.6;
      [36, 40, 43, 45, 48, 52].forEach((n, i) =>
        tone(at + i * 0.055, semis(n + index * 2), { peak: 0.035, attack: 0.004, length: 0.55, pan: index * 0.5 - 0.5 + i * 0.06, reverb: 0.7 }));
    },
    lamp: (at) => {
      hiss(at, { from: 2600, peak: 0.35, attack: 0.001, length: 0.03 });
      tone(at + 0.01, 210, { to: 120, peak: 0.14, attack: 0.001, length: 0.07 });
      hiss(at + 0.07, { from: 1900, peak: 0.18, attack: 0.001, length: 0.025 });
    },
    neon: (at) => {
      [0, 0.09, 0.16].forEach((d, i) => tone(at + d, 100, {
        type: 'sawtooth', peak: 0.1, attack: 0.002, length: i === 2 ? 0.55 : 0.05,
        filter: { type: 'bandpass', frequency: 1400, Q: 1.2 },
      }));
    },
    chair: (at) => {
      hiss(at, { from: 420, to: 180, Q: 2.5, peak: 0.3, attack: 0.12, length: 1.3 });
      for (let i = 0; i < 9; i++) tone(at + 0.04 * i * (1 + i * 0.13), 900 - i * 30, { peak: 0.018, attack: 0.001, length: 0.025 });
    },
    planet: (at, { index = 0 }) => bell(at, semis([24, 21, 16, 9, 12, 14][index] ?? 12), 0.12, 3),
    satellite: (at, { index = 0, pan = 0, reply = false }) => {
      const call = CALLS[index % CALLS.length];
      beeps(at, reply ? [...call, 0, ...[...call].reverse(), 2637] : call, { pan, peak: reply ? 0.09 : 0.06 });
    },
  };

  const pluck = (at, hz, peak) => {
    [-3, 3].forEach((detune, i) => {
      const osc = node('Oscillator', { type: 'sawtooth', frequency: hz, detune });
      const filter = node('BiquadFilter', { type: 'lowpass', frequency: 300, Q: 3 });
      filter.frequency.setValueAtTime(300, at);
      filter.frequency.linearRampToValueAtTime(1500, at + 0.35);
      filter.frequency.exponentialRampToValueAtTime(260, at + 2.8);
      chain(osc, filter, voice(at, { peak, attack: 0.03, length: 3, pan: i ? 0.25 : -0.25, reverb: 0.35 }));
      osc.start(at);
      osc.stop(at + 3.1);
    });
  };
  const next = { tanpura: 0, horn: 0, chord: 0, shimmer: 0 };
  const beat = { tanpura: 0, chord: 0 };

  return {
    fade(on) {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(on ? 0.9 : 0, ctx.currentTime, on ? 0.5 : 0.08);
    },

    play(name, opts = {}) {
      sounds[name]?.(ctx.currentTime + 0.01, opts);
    },

    // p is the zoom position, v its speed in stages per second.
    update(p, v) {
      const now = ctx.currentTime;
      const speed = clamp01(Math.abs(v) / 1.8);
      glide(space.gain, 0.14 * (1 - smooth(4.1, 5, p)), 0.4);
      glide(sun.gain, 0.2 * band(1.5, 2, 2.3, 2.9, p), 0.3);
      const outside = 1 - smooth(7.5, 7.95, p);
      glide(travel.gain, 0.5 * speed ** 1.4 * outside);
      glide(travelTone.frequency, 260 + 1500 * speed * (v < 0 ? 0.6 : 1));
      const dive = band(4.25, 4.6, 4.75, 5.1, p) + 0.8 * band(7.05, 7.35, 7.5, 7.8, p);
      glide(wind.gain, 0.75 * dive + 0.09 * band(4.7, 5.1, 6.6, 7.3, p), 0.2);
      const cityLevel = band(6.3, 6.95, 7.35, 7.8, p);
      // Muffled through the studio window, and quiet while someone is reading.
      glide(city.gain, 0.24 * cityLevel + 0.05 * band(7.6, 8, 8.3, 8.9, p), 0.3);
      glide(room.gain, 0.16 * smooth(7.6, 8, p) * (1 - 0.75 * smooth(8.4, 9, p)), 0.3);

      const india = band(4.75, 5, 6.2, 6.8, p);
      if (india > 0.05 && now > next.tanpura) {
        next.tanpura = now + 1.05;
        pluck(now + 0.02, TANPURA[beat.tanpura++ % 4], 0.075 * india);
      }
      if (cityLevel > 0.6 && now > next.horn) {
        if (next.horn) {
          const pan = Math.random() * 1.4 - 0.7;
          const hz = 390 + Math.random() * 90;
          (Math.random() < 0.5 ? [0, 0.2] : [0]).forEach((d) => [1, 1.26].forEach((ratio) => tone(now + 0.02 + d, hz * ratio, {
            type: 'square', peak: 0.02, attack: 0.02, length: 0.17, pan, reverb: 1.2,
            filter: { type: 'lowpass', frequency: 1100 },
          })));
        }
        next.horn = now + 2.5 + Math.random() * 4;
      }
      const evening = band(7.75, 8, 8.2, 8.6, p);
      if (evening > 0.3 && now > next.chord) {
        next.chord = now + 5.2;
        EVENING[beat.chord++ % 2].forEach((hz, i) =>
          tone(now + 0.02 + i * 0.09, hz, { type: 'triangle', peak: 0.05 * evening, attack: 0.04, length: 4.6, pan: i * 0.2 - 0.3, reverb: 0.5, filter: { type: 'lowpass', frequency: 900 } }));
      }
    },
  };
}
