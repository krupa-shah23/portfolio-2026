'use client';

import { useEffect, useRef } from 'react';
import { loading } from '@/lib/loading';
import { clamp01 } from '@/lib/stages';

// Two dives through cloud: into Earth's atmosphere, then down over Mumbai.
const DIVES = [{ from: 4.25, to: 5.05, alpha: 0.95 }, { from: 7.05, to: 7.8, alpha: 0.6 }];
const CLOUDS = [[-28, -16, 0], [30, 14, 0.1], [4, 26, 0.2], [-22, 20, 0.28], [26, -22, 0.36], [0, -4, 0.42]];

async function cloudImage() {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 420;
  const ctx = c.getContext('2d');
  for (let i = 0; i < 150; i++) {
    const a = Math.random() * Math.PI * 2;
    const d = Math.sqrt(Math.random());
    const x = 320 + Math.cos(a) * d * 200;
    const y = 215 + Math.sin(a) * d * 95;
    const r = 30 + Math.random() * 75 * (1 - d * 0.6);
    const shade = 205 + Math.random() * 50;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${shade},${shade},${shade + 5},0.2)`);
    g.addColorStop(1, `rgba(${shade},${shade},${shade + 5},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const file = await new Promise((done) => { c.toBlob(done); });
  return `url(${URL.createObjectURL(file)})`;
}

export default function CloudDive({ progress }) {
  const refs = useRef([]);

  useEffect(() => {
    loading.ready.then(cloudImage).then((image) => {
      refs.current.forEach((el) => { if (el) el.style.backgroundImage = image; });
    });
    let raf;
    let last = -1;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const p = progress.current;
      if (p === last) return;
      last = p;
      const dive = DIVES.find((d) => p > d.from && p < d.to);
      refs.current.forEach((el, i) => {
        const [x, y, delay] = CLOUDS[i];
        const t = dive ? clamp01(((p - dive.from) / (dive.to - dive.from) - delay) / 0.58) : 0;
        const alpha = dive ? Math.sin(Math.PI * t) ** 0.8 * dive.alpha : 0;
        el.style.opacity = alpha;
        el.style.visibility = alpha > 0.005 ? 'visible' : 'hidden';
        const s = 0.35 * 14 ** t;
        el.style.transform = `translate(-50%, -50%) translate(${x * s}vmin, ${y * s}vmin) scale(${s})`;
      });
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [progress]);

  return (
    <div className="clouds" aria-hidden="true">
      {CLOUDS.map((c, i) => <div key={i} ref={(el) => { refs.current[i] = el; }} />)}
    </div>
  );
}
