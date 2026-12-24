'use client';

import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { warmTextures } from '@/lib/textures';
import CameraRig from './CameraRig';
import Galaxy from './Galaxy';
import Nebula from './Nebula';
import SolarSystem from './SolarSystem';
import Studio from './Studio';
import Warp from './Warp';

// Draws the scene. Once the visitor is reading the portfolio only the edges of
// the studio show, so it redraws 10 times a second and leaves the graphics card
// to the page. In full screen the studio is hidden and is not drawn at all.
function Renderer({ progress, screenRef }) {
  const last = useRef({ time: 0, width: 0, height: 0 });
  useFrame(({ gl, scene, camera }) => {
    const { width, height } = gl.domElement;
    const now = performance.now();
    const resized = width !== last.current.width || height !== last.current.height;
    if (progress.current > 8.999 && !resized) {
      if (screenRef.current?.dataset.full === 'true' || now - last.current.time < 100) return;
    }
    last.current = { time: now, width, height };
    gl.render(scene, camera);
  }, 1);
  return null;
}

export default function Scene({ progress, screenRef, goTo, onHover }) {
  return (
    <Canvas
      flat
      shadows
      dpr={[1, 1.75]}
      onCreated={({ gl }) => warmTextures(THREE, gl)}
      camera={{ fov: 50, near: 0.05, far: 200, position: [0, 0, 10] }}
      style={{ position: 'fixed', inset: 0, zIndex: 0 }}
    >
      <color attach="background" args={['#030206']} />
      <CameraRig progress={progress} screenRef={screenRef} />
      <Nebula progress={progress} />
      <Galaxy progress={progress} />
      <SolarSystem progress={progress} goTo={goTo} onHover={onHover} />
      <Warp progress={progress} />
      <Studio progress={progress} goTo={goTo} onHover={onHover} />
      <Renderer progress={progress} screenRef={screenRef} />
    </Canvas>
  );
}
