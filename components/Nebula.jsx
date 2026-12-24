'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { NOISE_GLSL } from '@/lib/noise';
import { band } from '@/lib/stages';

export default function Nebula({ progress }) {
  const ref = useRef();
  const material = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
    uniforms: { uOpacity: { value: 0 } },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform float uOpacity;
      varying vec3 vDir;
      ${NOISE_GLSL}
      void main() {
        vec3 d = normalize(vDir);
        float a = fbm(d * 3.0);
        float b = fbm(d * 4.0 + 7.3 + a);
        float cloud = smoothstep(0.38, 0.85, b);
        vec3 col = mix(vec3(0.05, 0.09, 0.24), vec3(0.32, 0.08, 0.17), smoothstep(0.35, 0.65, a));
        gl_FragColor = vec4(col * cloud * uOpacity, 1.0);
      }`,
    blending: THREE.AdditiveBlending,
  }), []);

  useFrame((_, dt) => {
    const alpha = band(0.5, 1, 4.4, 4.9, progress.current);
    ref.current.visible = alpha > 0.001;
    ref.current.rotation.y += dt * 0.004;
    material.uniforms.uOpacity.value = alpha;
  });

  return (
    <mesh ref={ref} material={material} renderOrder={-1}>
      <sphereGeometry args={[95, 32, 32]} />
    </mesh>
  );
}
