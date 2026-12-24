'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { smooth } from '@/lib/stages';

const COUNT = 420;
const DEPTH = 60;

// Light streaks that rush past while travelling between the space stages.
export default function Warp({ progress }) {
  const ref = useRef();
  const last = useRef(0);
  const speed = useRef(0);
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(COUNT * 6), 3));
    return g;
  }, []);
  const streaks = useMemo(() => Array.from({ length: COUNT }, () => {
    const a = Math.random() * Math.PI * 2;
    const r = 1.6 + Math.random() * 16;
    return { x: Math.cos(a) * r, y: Math.sin(a) * r, z: -Math.random() * DEPTH };
  }), []);

  useFrame(({ camera }, dt) => {
    const p = progress.current;
    const v = (p - last.current) / Math.max(dt, 0.001);
    last.current = p;
    speed.current += (v - speed.current) * (1 - Math.exp(-6 * dt));
    const s = Math.abs(speed.current);
    const alpha = smooth(0.25, 1.4, s) * (1 - smooth(3.7, 4.4, p)) * 0.75;
    ref.current.visible = alpha > 0.01;
    if (!ref.current.visible) return;
    ref.current.material.opacity = alpha;
    ref.current.position.copy(camera.position);
    ref.current.quaternion.copy(camera.quaternion);
    const arr = geometry.attributes.position.array;
    const length = s * 3.2;
    streaks.forEach((k, i) => {
      k.z += speed.current * 34 * dt;
      if (k.z > 0) k.z -= DEPTH;
      if (k.z < -DEPTH) k.z += DEPTH;
      arr.set([k.x, k.y, k.z, k.x, k.y, k.z - length], i * 6);
    });
    geometry.attributes.position.needsUpdate = true;
  });

  return (
    <lineSegments ref={ref} geometry={geometry} frustumCulled={false}>
      <lineBasicMaterial color="#b9c8ff" transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </lineSegments>
  );
}
