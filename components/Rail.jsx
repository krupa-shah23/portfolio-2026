'use client';

import { useEffect, useRef } from 'react';
import { smooth, STAGES } from '@/lib/stages';
import { Rocket, StageIcon } from './StageIcons';

export default function Rail({ progress, stage, goTo }) {
  const rail = useRef(null);

  useEffect(() => {
    let raf;
    let last = -1;
    let fly = 0;
    const tick = () => {
      const p = progress.current;
      const { style } = rail.current;
      const speed = last < 0 ? 0 : p - last;
      if (p !== last) style.setProperty('--at', p / (STAGES.length - 1));
      if (Math.abs(speed) > 0.0005) style.setProperty('--heading', speed > 0 ? '180deg' : '0deg');
      // A rocket while travelling or paused between stops, a ring at a stop.
      const target = Math.abs(speed) > 0.01 ? 1 : smooth(0.08, 0.25, Math.abs(p - Math.round(p)));
      const next = Math.abs(target - fly) < 0.005 ? target : fly + (target - fly) * 0.18;
      if (next !== fly) style.setProperty('--fly', next);
      if (next > 0 !== fly > 0) rail.current.dataset.flying = next > 0;
      fly = next;
      last = p;
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [progress]);

  return (
    <nav ref={rail} className="rail" aria-label="Zoom levels">
      {STAGES.map((s, i) => (
        <button
          key={s.title}
          type="button"
          style={{ top: `${(i / (STAGES.length - 1)) * 100}%` }}
          aria-label={s.title}
          aria-current={i === stage ? 'step' : undefined}
          onClick={() => goTo(i)}
        >
          <StageIcon stage={i} />
          <span className="rail-name" aria-hidden="true">{s.title}</span>
        </button>
      ))}
      <div className="rail-marker" aria-hidden="true">
        <div className="rail-ring" />
        <Rocket className="rail-rocket" />
      </div>
    </nav>
  );
}
