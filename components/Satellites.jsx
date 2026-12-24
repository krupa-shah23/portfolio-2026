'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { sound } from '@/lib/sound';
import { band, smooth } from '@/lib/stages';
import { interactive } from '@/lib/studio';

// Orbits in Earth radii. `tilt` leans each orbit so they cross at angles.
const FLEET = [
  { r: 1.3, speed: 0.62, start: 0.4, tilt: [0.42, 0, 0.3], size: 0.05 },
  { r: 1.46, speed: -0.46, start: 2.6, tilt: [0.3, 0, -0.62], size: 0.055 },
  { r: 1.62, speed: 0.36, start: 4.1, tilt: [0.62, 0, 0.95], size: 0.05 },
  { r: 1.36, speed: 0.54, start: 5.2, tilt: [-0.35, 0, 0.12], size: 0.072, station: true },
];

const GOLD = new THREE.MeshStandardMaterial({ color: '#d9ab4e', roughness: 0.45 });
const WHITE = new THREE.MeshStandardMaterial({ color: '#e8ebf2', roughness: 0.55 });
const PANEL = new THREE.MeshStandardMaterial({ color: '#2c57b8', roughness: 0.35, emissive: '#0d2050' });
const HIT = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
const BOX = new THREE.BoxGeometry(1, 1, 1);

const Part = ({ at = [0, 0, 0], size, material }) => (
  <mesh geometry={BOX} position={at} scale={size} material={material} raycast={() => null} />
);

function Craft({ station }) {
  return station ? (
    <>
      <Part size={[0.42, 0.42, 1.7]} material={WHITE} />
      <Part size={[0.36, 1.1, 0.36]} at={[0, 0, 0.3]} material={WHITE} />
      <Part size={[0.1, 0.1, 3.6]} at={[0.3, 0, 0]} material={GOLD} />
      {[-1.6, -1.05, 1.05, 1.6].map((z) => <Part key={z} size={[0.03, 2.5, 0.42]} at={[0.3, 0, z]} material={PANEL} />)}
    </>
  ) : (
    <>
      <Part size={[0.75, 0.6, 0.6]} material={GOLD} />
      <Part size={[0.06, 0.06, 3.2]} material={WHITE} />
      {[-1.15, 1.15].map((z) => <Part key={z} size={[0.04, 0.66, 1.35]} at={[0, 0, z]} material={PANEL} />)}
      {/* The dish points down at Earth. */}
      <mesh position={[-0.6, 0, 0]} rotation={[0, 0, -Math.PI / 2]} material={WHITE} raycast={() => null}>
        <coneGeometry args={[0.38, 0.28, 20]} />
      </mesh>
    </>
  );
}

// Satellites circling Earth. Each one beeps and flashes as it passes in front,
// and answers with a longer call when it is selected.
export default function Satellites({ progress, onHover, glow }) {
  const root = useRef();
  const arms = useRef([]);
  const lights = useRef([]);
  const flash = useRef(FLEET.map(() => 0));
  const before = useRef(FLEET.map(() => 0));
  const spot = useMemo(() => new THREE.Vector3(), []);
  const tilts = useMemo(() => FLEET.map((s) => new THREE.Euler(...s.tilt)), []);
  const ring = useMemo(() => new THREE.BufferGeometry().setFromPoints(
    Array.from({ length: 129 }, (_, i) => new THREE.Vector3(Math.cos((i / 64) * Math.PI), 0, Math.sin((i / 64) * Math.PI))),
  ), []);
  const ringMat = useMemo(() => new THREE.LineBasicMaterial({ color: '#a9c6ff', transparent: true, depthWrite: false }), []);

  const signal = (i, pan, reply = false) => {
    flash.current[i] = 1;
    sound.play('satellite', { index: i, pan, reply });
  };

  useFrame((_, dt) => {
    const alpha = band(2.55, 2.95, 4.2, 4.55, progress.current);
    root.current.visible = alpha > 0.001;
    if (!root.current.visible) return;
    ringMat.opacity = 0.16 * alpha;
    // Oversized while Earth is small, so they can still be made out.
    const zoom = 1.8 - 0.8 * smooth(3, 4, progress.current);
    FLEET.forEach((s, i) => {
      const arm = arms.current[i];
      arm.rotation.y += s.speed * dt;
      arm.children[0].scale.setScalar(s.size * alpha * zoom);
      const a = arm.rotation.y;
      spot.set(Math.cos(a), 0, -Math.sin(a)).applyEuler(tilts[i]);
      // Nearest point of the orbit: the depth stops growing.
      const towards = spot.z - (arm.userData.z ?? spot.z);
      if (alpha > 0.9 && spot.z > 0 && before.current[i] > 0 && towards <= 0) signal(i, spot.x * 0.7);
      before.current[i] = towards;
      arm.userData.z = spot.z;
      flash.current[i] *= Math.exp(-2.6 * dt);
      const light = lights.current[i];
      light.material.opacity = 0.35 + 0.65 * flash.current[i];
      light.scale.setScalar(1.3 + 6 * flash.current[i]);
    });
  });

  return (
    <group ref={root}>
      {FLEET.map((s, i) => (
        <group key={s.r} rotation={s.tilt}>
          <lineLoop geometry={ring} material={ringMat} scale={s.r} renderOrder={1} raycast={() => null} />
          <group ref={(el) => { arms.current[i] = el; }} rotation={[0, s.start, 0]}>
            <group position={[s.r, 0, 0]}>
              <Craft station={s.station} />
              <sprite ref={(el) => { lights.current[i] = el; }} position={[0.7, 0, 0]} renderOrder={2} raycast={() => null}>
                <spriteMaterial map={glow} color="#ff6a4d" transparent depthWrite={false} blending={THREE.AdditiveBlending} />
              </sprite>
              <mesh
                material={HIT}
                {...interactive({
                  progress, from: 2.8, to: 4.3, label: s.station ? 'Call the space station' : 'Call this satellite', onHover,
                  onClick: (e) => signal(i, THREE.MathUtils.clamp(e.pointer.x, -0.8, 0.8), true),
                })}
              >
                <sphereGeometry args={[2.3, 10, 10]} />
              </mesh>
            </group>
          </group>
        </group>
      ))}
    </group>
  );
}
