'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

const MAX_SPEED = 1.8; // stages per second
const WHEEL_PER_STAGE = 330;
const SWIPE_PER_STAGE = 260;
const SETTLE_MS = 200;
const SETTLE_THRESHOLD = 0.15;

// Scrolling inside the portfolio belongs to the portfolio, never to the zoom.
const inPage = (e) => Boolean(e.target.closest?.('[data-scroll]'));

// Scrolling scrubs the zoom continuously; when input stops, it settles on the
// next stage in the direction of travel (or springs back after a tiny nudge).
export function useZoom(count) {
  const progress = useRef(0);
  const target = useRef(0);
  const [stage, setStage] = useState(0);
  const [touched, setTouched] = useState(false);

  const goTo = useCallback((i) => {
    target.current = i;
    setTouched(true);
  }, []);

  useEffect(() => {
    const last = count - 1;
    let settled = 0;
    let settleTimer;
    let touchY = null;
    let raf;
    let prev = performance.now();

    const settle = () => {
      const diff = target.current - settled;
      if (Math.abs(diff) < SETTLE_THRESHOLD) target.current = settled;
      else target.current = diff > 0 ? Math.ceil(target.current - 0.05) : Math.floor(target.current + 0.05);
      target.current = Math.min(last, Math.max(0, target.current));
      settled = target.current;
    };

    const push = (amount) => {
      setTouched(true);
      const next = Math.min(last, Math.max(0, target.current + amount));
      target.current = Math.min(progress.current + 1.2, Math.max(progress.current - 1.2, next));
      clearTimeout(settleTimer);
      settleTimer = setTimeout(settle, SETTLE_MS);
    };

    const onWheel = (e) => {
      if (e.ctrlKey || inPage(e)) return;
      e.preventDefault();
      const px = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY;
      push(Math.max(-100, Math.min(100, px)) / WHEEL_PER_STAGE);
    };
    const onTouchStart = (e) => { touchY = e.touches[0].clientY; };
    const onTouchMove = (e) => {
      if (touchY === null) return;
      const dy = touchY - e.touches[0].clientY;
      touchY = e.touches[0].clientY;
      if (!inPage(e)) push(dy / SWIPE_PER_STAGE);
    };
    const onKey = (e) => {
      const dir = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key];
      if (!dir || inPage(e)) return;
      settled = Math.min(last, Math.max(0, Math.round(target.current) + dir));
      goTo(settled);
    };

    const tick = (now) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      const step = (target.current - progress.current) * (1 - Math.exp(-3.2 * dt));
      // The drop into the studio is slower so the room can be taken in.
      const cap = (progress.current > 7.2 && progress.current < 8 ? 0.6 : 1) * MAX_SPEED * dt;
      progress.current += Math.max(-cap, Math.min(cap, step));
      if (Math.abs(target.current - progress.current) < 0.0005) {
        progress.current = target.current;
        settled = Math.round(target.current);
      }
      setStage(Math.round(progress.current));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(settleTimer);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('keydown', onKey);
    };
  }, [count, goTo]);

  return { progress, stage, touched, goTo };
}
