'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { loading } from '@/lib/loading';
import { sound } from '@/lib/sound';

const GESTURES = ['pointerup', 'touchend', 'keydown'];

// Follows the journey, plays the matching sounds, and shows the on/off button.
export default function Sound({ progress }) {
  const state = useSyncExternalStore(sound.subscribe, sound.getState, () => 'waiting');

  useEffect(() => {
    // Opening the browser's storage can hold the page up, so it waits its turn.
    loading.ready.then(sound.recall);
    const onButton = (e) => Boolean(e.target.closest?.('.sound'));
    const begin = (e) => {
      sound.recall();
      if (!onButton(e) && sound.getState() === 'waiting') sound.start();
    };
    const onClick = (e) => {
      if (onButton(e)) return;
      if (e.target.closest?.('a, button')) sound.play('tick');
      else if (e.target.closest?.('.work')) sound.play('flip');
    };
    const onVisibility = () => sound.hide(document.hidden);
    GESTURES.forEach((g) => window.addEventListener(g, begin, true));
    window.addEventListener('click', onClick, true);
    document.addEventListener('visibilitychange', onVisibility);

    let last = progress.current;
    let lastTime = performance.now();
    let arrived = Math.round(last);
    const timer = setInterval(() => {
      const now = performance.now();
      const p = progress.current;
      const v = ((p - last) * 1000) / Math.max(1, now - lastTime);
      last = p;
      lastTime = now;
      sound.update(p, v);
      const stage = Math.round(p);
      if (stage !== arrived && Math.abs(p - stage) < 0.04 && Math.abs(v) < 0.25) {
        arrived = stage;
        sound.play('arrive', { stage });
      }
    }, 50);

    return () => {
      GESTURES.forEach((g) => window.removeEventListener(g, begin, true));
      window.removeEventListener('click', onClick, true);
      document.removeEventListener('visibilitychange', onVisibility);
      clearInterval(timer);
    };
  }, [progress]);

  const on = state === 'on';
  return (
    <button type="button" className="sound" data-state={state} onClick={sound.toggle} aria-label={on ? 'Turn sound off' : 'Turn sound on'}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5Z" fill="currentColor" />
        <path d={on ? 'M15.5 9a4.2 4.2 0 0 1 0 6M18.3 6.2a8.2 8.2 0 0 1 0 11.6' : 'm16 9.5 5 5m0-5-5 5'} />
      </svg>
      <span>Turn on sound</span>
    </button>
  );
}
