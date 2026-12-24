'use client';

import { Suspense, useCallback, useEffect, useMemo, useRef } from 'react';
import dynamic from 'next/dynamic';
import { loading } from '@/lib/loading';
import { STAGES } from '@/lib/stages';
import { useZoom } from '@/lib/useZoom';
import CloudDive from '@/components/CloudDive';
import Explored from '@/components/Explored';
import Intro from '@/components/Intro';
import Rail from '@/components/Rail';
import SatelliteMap from '@/components/SatelliteMap';
import Sound from '@/components/Sound';

const loadScene = () => import('@/components/Scene');
const Scene = dynamic(loadScene, { ssr: false });
// Fetched right away, not only once the rest of the page is running.
if (typeof window !== 'undefined') loadScene();

// The portfolio is the last stop, so its code waits until the intro is over. Its
// text is part of the page from the start.
const Portfolio = dynamic(async () => {
  if (typeof window !== 'undefined') await loading.ready;
  return import('@/components/Portfolio');
});

const STUDIO = 8;
const PORTFOLIO = 9;

export default function Page() {
  const { progress, stage, touched, goTo } = useZoom(STAGES.length);
  const screenRef = useRef(null);
  const tip = useRef(null);

  const onHover = useCallback((label) => {
    if (label) tip.current.textContent = label;
    tip.current.classList.toggle('show', Boolean(label));
    document.body.style.cursor = label ? 'pointer' : '';
  }, []);

  useEffect(() => onHover(null), [stage, onHover]);

  useEffect(() => {
    const move = (e) => {
      tip.current.style.transform = `translate(${e.clientX + 16}px, ${e.clientY + 18}px)`;
    };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, []);

  const leavePortfolio = useCallback(() => goTo(STUDIO), [goTo]);
  const active = stage === PORTFOLIO;
  // Kept as it is between stops, so passing one never hurries the portfolio awake.
  const portfolio = useMemo(() => (
    <Suspense fallback={null}>
      <Portfolio screenRef={screenRef} active={active} onLeave={leavePortfolio} />
    </Suspense>
  ), [active, leavePortfolio]);
  const { title, sub } = STAGES[stage];

  return (
    <>
      <Intro />

      <Scene progress={progress} screenRef={screenRef} goTo={goTo} onHover={onHover} />
      <SatelliteMap progress={progress} />
      <CloudDive progress={progress} />
      {portfolio}

      {!active && (
        <div className="stage-title" key={stage}>
          <h2>{title}</h2>
          <p>{sub}</p>
        </div>
      )}

      <Rail progress={progress} stage={stage} goTo={goTo} />
      <Sound progress={progress} />
      <Explored progress={progress} screenRef={screenRef} stage={stage} />
      <div ref={tip} className="tip" aria-hidden="true" />

      <div className={`hint${touched ? ' gone' : ''}`}>
        <div className="hint-row">
          <div className="hint-zoom">
            <Magnifier plus />
            <Magnifier />
          </div>
          <div className="hint-mouse"><span /></div>
        </div>
        <p className="hint-scroll">Scroll to Navigate</p>
        <p className="hint-swipe">Swipe to Navigate</p>
      </div>

      <p className={`studio-hint${stage === STUDIO ? ' show' : ''}`}>
        Select the screen to sit down. The chair, lamp, globe and neon sign work too.
      </p>

      {stage < STUDIO && (
        <div className="credits">
          {stage < 5 ? (
            <>Textures: <a href="https://www.solarsystemscope.com/textures/" target="_blank" rel="noreferrer">Solar System Scope</a> (CC BY 4.0)</>
          ) : stage < 7 ? (
            <>Imagery: <a href="https://earthdata.nasa.gov/gibs" target="_blank" rel="noreferrer">NASA Blue Marble / GIBS</a></>
          ) : (
            <><a href="https://s2maps.eu" target="_blank" rel="noreferrer">Sentinel-2 cloudless</a> by EOX (contains modified Copernicus Sentinel data 2016 &amp; 2017)</>
          )}
        </div>
      )}
    </>
  );
}

function Magnifier({ plus = false }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="10" cy="10" r="7" />
      <path d={`M15.5 15.5 21 21M7 10h6${plus ? 'M10 7v6' : ''}`} />
    </svg>
  );
}
