'use client';

import { useEffect, useRef } from 'react';
import { sound } from '@/lib/sound';
import { clamp01, STAGES } from '@/lib/stages';

const LAST = STAGES.length - 1;

// How much of the site has been seen. The flight from the galaxy to the desk is
// the first half, and reading the portfolio to the end is the second.
export default function Explored({ progress, screenRef, stage }) {
  const ring = useRef(null);
  const arc = useRef(null);
  const label = useRef(null);

  useEffect(() => {
    let page = null;
    let read = 0;
    let shown = -1;
    let raf;
    const onScroll = () => {
      const max = page.scrollHeight - page.clientHeight;
      read = max > 0 ? clamp01((page.scrollTop + 2) / max) : 0;
      if (page.scrollTop < 2) read = 0;
    };
    const tick = () => {
      // The portfolio comes to life after the intro.
      if (!page && screenRef.current) {
        page = screenRef.current.querySelector('.page');
        page.addEventListener('scroll', onScroll, { passive: true });
      }
      const p = progress.current;
      const done = 50 * (p / LAST) + 50 * read * clamp01(p - LAST + 1);
      const percent = Math.floor(done + 0.01);
      if (percent !== shown) {
        if (percent === 100 && shown >= 0) sound.play('finish');
        shown = percent;
        label.current.textContent = `${percent}%`;
        arc.current.style.strokeDashoffset = 100 - percent;
        ring.current.setAttribute('aria-valuenow', percent);
        ring.current.dataset.done = percent === 100;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      page?.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [progress, screenRef]);

  return (
    <div
      ref={ring}
      className="explored"
      data-low={stage >= 8}
      role="progressbar"
      aria-label="Portfolio explored"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
    >
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r="21" />
        <circle ref={arc} cx="24" cy="24" r="21" pathLength="100" strokeDasharray="100" strokeDashoffset="100" />
      </svg>
      <span ref={label}>0%</span>
    </div>
  );
}
