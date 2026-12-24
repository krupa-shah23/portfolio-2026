'use client';

import { startTransition, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { loading } from '@/lib/loading';
import { fontReady } from '@/lib/studioTextures';
import { picturesLoaded, uploadTo } from '@/lib/textures';
import { rehearse, warmUp } from '@/lib/warmUp';
import CameraRig from './CameraRig';
import Galaxy from './Galaxy';
import Nebula from './Nebula';
import SolarSystem, { Daylight } from './SolarSystem';
import Studio, { PIECES } from './Studio';
import Warp from './Warp';

// Draws the scene. Once the visitor is reading the portfolio only the edges of
// the studio show, so it redraws 10 times a second and leaves the graphics card
// to the page. In full screen the studio is hidden and is not drawn at all.
function Renderer({ progress, screenRef, open, backstage }) {
  const last = useRef({ time: 0, width: 0, height: 0 });
  useFrame(({ gl, scene, camera }) => {
    if (!open.current) return;
    const { width, height } = gl.domElement;
    const now = performance.now();
    const resized = width !== last.current.width || height !== last.current.height;
    if (progress.current > 8.999 && !resized) {
      if (screenRef.current?.dataset.full === 'true' || now - last.current.time < 100) return;
    }
    last.current = { time: now, width, height };
    backstage.current.shift()?.();
    gl.render(scene, camera);
    loading.drawn = true;
  }, 1);
  return null;
}

// Builds the scene in the order it is travelled: the galaxy, the planets, then
// the studio one piece at a time. Each step is made ready before the next one
// starts, so the page never freezes for long. The intro waits for the first two.
function Journey({ progress, screenRef, goTo, onHover }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const room = useRef(null);
  const open = useRef(false);
  const backstage = useRef([]);
  const [step, setStep] = useState(0);

  useEffect(() => {
    let live = true;
    const prepare = async () => {
      const part = step < 2 ? scene : room.current.children[step - 2];
      await warmUp(gl, scene, camera, part);
      open.current = true;
      if (step > 0) {
        await new Promise((done) => {
          backstage.current.push(() => { rehearse(gl, scene, part); done(); });
        });
      }
      if (step === 1) {
        picturesLoaded().then(loading.finish);
        await fontReady();
      }
      if (live && step <= PIECES.length) startTransition(() => setStep(step + 1));
    };
    prepare();
    return () => { live = false; };
  }, [step, gl, scene, camera]);

  return (
    <>
      <CameraRig progress={progress} screenRef={screenRef} />
      {/* All the lights are here from the start: a new one changes every shader. */}
      <Daylight progress={progress} />
      <Galaxy progress={progress} />
      {step > 0 && (
        <>
          <Nebula progress={progress} />
          <SolarSystem progress={progress} goTo={goTo} onHover={onHover} />
          <Warp progress={progress} />
        </>
      )}
      <Studio progress={progress} goTo={goTo} onHover={onHover} room={room} pieces={Math.max(0, step - 1)} />
      <Renderer progress={progress} screenRef={screenRef} open={open} backstage={backstage} />
    </>
  );
}

export default function Scene(props) {
  return (
    <Canvas
      flat
      shadows
      dpr={[1, 1.75]}
      onCreated={({ gl }) => {
        uploadTo(gl);
        gl.debug.checkShaderErrors = process.env.NODE_ENV === 'development';
      }}
      camera={{ fov: 50, near: 0.05, far: 200, position: [0, 0, 10] }}
      style={{ position: 'fixed', inset: 0, zIndex: 0 }}
    >
      <color attach="background" args={['#030206']} />
      <Journey {...props} />
    </Canvas>
  );
}
