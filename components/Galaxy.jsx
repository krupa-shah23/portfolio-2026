'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { smooth } from '@/lib/stages';
import { pointsMaterial } from './pointsMaterial';

const RADIUS = 6;
const ARMS = 2;
const TWIST = 3.6;
const TILT = 0.44;
// Where the zoom heads: a spot out in the disc, not the core.
const FOCUS = new THREE.Vector3(1.9, 0, 1.7).applyEuler(new THREE.Euler(TILT, 0, 0));

const CORE = new THREE.Color('#ffb765');
const INNER = new THREE.Color('#f0a0a0');
const MID = new THREE.Color('#a08cc8');
const OUTER = new THREE.Color('#5f7fc4');

// Falls off smoothly to nothing, so the haze has no visible edge.
function softGlow() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  for (let i = 0; i <= 12; i++) g.addColorStop(i / 12, `rgba(255,255,255,${(1 - i / 12) ** 2.2})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Bell-curve numbers. The galaxy needs half a million, so they come from a table.
const BELL = Float32Array.from({ length: 8192 }, () => (Math.random() + Math.random() + Math.random() + Math.random() - 2) / 2);
const gauss = () => BELL[Math.floor(Math.random() * 8192)];

function colorAt(t, out) {
  if (t < 0.16) return out.copy(CORE).lerp(INNER, t / 0.16);
  if (t < 0.45) return out.copy(INNER).lerp(MID, (t - 0.16) / 0.29);
  return out.copy(MID).lerp(OUTER, Math.min(1, (t - 0.45) / 0.4));
}

// Colour from the core to the rim, worked out once instead of for every star.
// The crowded core is dimmed (additive points would clip to white) and so is the rim.
const SHADES = 512;
function shades() {
  const out = new Float32Array((SHADES + 1) * 3);
  const c = new THREE.Color();
  for (let i = 0; i <= SHADES; i++) {
    const t = i / SHADES;
    const falloff = (0.14 + 0.86 * Math.min(1, t / 0.45)) * (1 - 0.8 * smooth(0.6, 1, t));
    colorAt(t, c).convertLinearToSRGB().multiplyScalar(falloff).toArray(out, i * 3);
  }
  return out;
}

function discGeometry(count, { size, sizeJitter, brightness, thickness }) {
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const siz = new Float32Array(count);
  const shade = shades();
  for (let i = 0; i < count; i++) {
    const bulge = Math.random() < 0.2;
    const t = bulge ? Math.abs(gauss()) * 0.42 : Math.pow(Math.random(), 0.75);
    const r = t * RADIUS;
    const armSpread = bulge ? Math.PI : (1.25 - t * 0.35) * (Math.random() < 0.45 ? 2.6 : 0.95);
    const angle =
      ((i % ARMS) / ARMS) * Math.PI * 2 + Math.pow(t, 0.7) * TWIST + gauss() * armSpread * (bulge ? 2 : 1);
    pos[i * 3] = Math.cos(angle) * r + gauss() * 0.12;
    pos[i * 3 + 1] = gauss() * (thickness + (bulge ? 0.75 * Math.max(0, 1 - t * 3.5) : 0));
    pos[i * 3 + 2] = Math.sin(angle) * r + gauss() * 0.12;
    const at = Math.round(t * SHADES) * 3;
    const light = brightness * (0.45 + Math.random() * 0.75);
    for (let k = 0; k < 3; k++) col[i * 3 + k] = shade[at + k] * light;
    siz[i] = size + Math.pow(Math.random(), 8) * sizeJitter;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(siz, 1));
  return geo;
}

export default function Galaxy({ progress }) {
  const group = useRef();
  const disc = useRef();
  const core = useRef();
  const mist = useRef();
  const stars = useMemo(
    () => discGeometry(110000, { size: 1, sizeJitter: 1.8, brightness: 0.8, thickness: 0.16 }), []);
  const dust = useMemo(
    () => discGeometry(320, { size: 130, sizeJitter: 90, brightness: 0.06, thickness: 0.2 }), []);
  const starMat = useMemo(() => pointsMaterial(), []);
  const dustMat = useMemo(() => pointsMaterial({ soft: true }), []);
  const glow = useMemo(() => softGlow(), []);

  useFrame(({ size }, dt) => {
    const p = progress.current;
    const alpha = 1 - smooth(0.45, 0.95, p);
    group.current.visible = alpha > 0.001;
    if (!group.current.visible) return;
    const scale = Math.exp(p * 3.4) * Math.min(1, 0.72 + (size.width / size.height) * 0.2);
    const w = smooth(0, 0.6, p);
    group.current.scale.setScalar(scale);
    group.current.position.copy(FOCUS).multiplyScalar(1 - w - scale);
    // At rest the core sits just above centre rather than off at the focus point.
    group.current.position.addScaledVector(FOCUS, (scale - 1) * (1 - w));
    group.current.position.y += 0.2 * (1 - w);
    disc.current.rotation.y -= dt * 0.045;
    starMat.uniforms.uOpacity.value = alpha;
    dustMat.uniforms.uOpacity.value = alpha * (1 - smooth(0.1, 0.6, p));
    dustMat.uniforms.uScale.value = (size.height / 842) * Math.min(scale, 1.5);
    core.current.material.opacity = 0.8 * alpha;
    mist.current.material.opacity = 0.42 * alpha;
  });

  return (
    <group ref={group}>
      <sprite ref={mist} scale={[24, 17, 1]}>
        <spriteMaterial map={glow} color="#b06a62" transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
      <group rotation={[TILT, 0, 0]}>
        <group ref={disc}>
          <points geometry={dust} material={dustMat} frustumCulled={false} />
          <points geometry={stars} material={starMat} frustumCulled={false} />
        </group>
      </group>
      <sprite ref={core} scale={[3.8, 2.3, 1]}>
        <spriteMaterial map={glow} color="#ff9a3c" transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
    </group>
  );
}
