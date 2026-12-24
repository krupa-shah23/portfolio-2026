'use client';

import { useEffect, useRef, useState } from 'react';
import { loading } from '@/lib/loading';
import { sound } from '@/lib/sound';
import { STAGES } from '@/lib/stages';
import { Rocket, StageIcon } from './StageIcons';

// Milliseconds after opening the page. On a slow connection the planets finish
// loading while the visitor is still at the galaxy.
const LONGEST = 5000;
const ARC = 48; // Degrees of the planet's edge that the route covers.
const angle = (stop) => `${(ARC * (stop / (STAGES.length - 1) - 0.5)).toFixed(2)}deg`;

// The same sky on the server and in the browser.
const [STARS, TWINKLES] = (() => {
  let seed = 11;
  const next = () => { seed = (seed * 16807) % 2147483647; return (seed % 1000) / 1000; };
  return [
    Array.from({ length: 140 }, (_, i) => ({ x: Math.round(next() * 1600), y: Math.round(next() * 1000), r: i % 9 === 0 ? 1.9 : i % 3 === 0 ? 1.4 : 0.9 })),
    Array.from({ length: 24 }, () => ({ left: `${Math.round(next() * 100)}%`, top: `${Math.round(next() * 100)}%` })),
  ];
})();

const letters = (word, from) => [...word].map((c, i) => <span key={i} style={{ '--i': from + i }}>{c}</span>);

// Everything here moves by transform and opacity alone, on whole elements, which
// leaves the page free to load. Animating parts of an SVG would not.
//
// Shown while the 3D scene loads. The rocket flies as far as the studio in CSS,
// which stays smooth while the scene is being set up. It lands on the last stop
// once everything is ready, and then the view dives into the galaxy.
export default function Intro() {
  const rocket = useRef(null);
  const [phase, setPhase] = useState('loading');

  useEffect(() => {
    const start = performance.now();
    const flight = rocket.current.getAnimations().find((a) => a.animationName === 'intro-fly');
    const timers = [];
    const check = setInterval(() => {
      const spent = performance.now() - start;
      const landed = flight ? flight.playState === 'finished' : spent > 1200;
      const ready = loading.done || (loading.drawn && performance.now() > LONGEST);
      if (!landed || !ready) return;
      clearInterval(check);
      loading.finish();
      setPhase('landing');
      timers.push(
        setTimeout(() => setPhase('leaving'), 520),
        // This stops the page for a moment, which does not show during the dive.
        setTimeout(sound.prepare, 700),
        setTimeout(() => setPhase('gone'), 1850),
      );
    }, 50);
    return () => { clearInterval(check); timers.forEach(clearTimeout); };
  }, []);

  if (phase === 'gone') return null;
  return (
    <div
      className="intro"
      data-phase={phase}
      role="progressbar"
      aria-label="Loading the portfolio"
      onWheel={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      onTouchMove={(e) => e.stopPropagation()}
    >
      <div className="intro-sky">
        <div className="intro-stars">
          <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            {STARS.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} />)}
          </svg>
          {TWINKLES.map((at, i) => <i key={i} style={{ ...at, '--i': i % 7 }} />)}
        </div>
        <div className="intro-comet" />
      </div>
      <RingedPlanet />
      <div className="intro-moon" />

      <div className="intro-words">
        <p className="intro-name"><b>{letters('Krupa', 0)}</b> <b>{letters('Shah', 5)}</b></p>
        <p className="intro-line">Flying you from the Milky Way to my desk in Mumbai</p>
      </div>

      <div className="intro-route" aria-hidden="true">
        <div className="intro-planet" />
        <div className="intro-path" />
        {STAGES.map((s, i) => (
          <div className="intro-stop" key={s.title} style={{ '--angle': angle(i), '--i': i }}>
            <StageIcon stage={i} />
          </div>
        ))}
        <div ref={rocket} className="intro-rocket"><Rocket /></div>
      </div>
    </div>
  );
}

// The planet from the ID badge.
function RingedPlanet() {
  return (
    <svg className="intro-ringed" viewBox="0 0 200 120" aria-hidden="true">
      <defs>
        <radialGradient id="intro-ball" cx="0.32" cy="0.3" r="0.85">
          <stop offset="0" stopColor="#ffdca3" /><stop offset="0.45" stopColor="#ff9a62" /><stop offset="0.8" stopColor="#e8476a" /><stop offset="1" stopColor="#7a2358" />
        </radialGradient>
        <linearGradient id="intro-band"><stop offset="0" stopColor="#ffb454" /><stop offset="1" stopColor="#ff7a6b" /></linearGradient>
      </defs>
      <g transform="rotate(-17 100 60)" fill="none" stroke="url(#intro-band)">
        <ellipse cx="100" cy="60" rx="88" ry="21" strokeWidth="5" />
        <circle cx="100" cy="60" r="44" fill="url(#intro-ball)" stroke="none" />
        <path d="M12 60a88 21 0 0 0 176 0" strokeWidth="5" />
        <path d="M24 60a76 16 0 0 0 152 0" strokeWidth="2" opacity="0.6" />
      </g>
    </svg>
  );
}
