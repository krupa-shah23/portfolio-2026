'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { band, keyframe, smooth } from '@/lib/stages';
import { NOISE_GLSL } from '@/lib/noise';
import { interactive } from '@/lib/studio';
import { glowTexture, loadTexture } from '@/lib/textures';
import { sound } from '@/lib/sound';
import Satellites from './Satellites';
import { pointsMaterial } from './pointsMaterial';

const TILT = 0.5;
const EARTH_ORBIT = 1.55;
const BELT = 700;
const EARTH_STAGE = 4;
const EARTH_ANGLE = 0.75;
const EARTH_SPEED = 0.42;
const TILT_EULER = new THREE.Euler(TILT, 0, 0);

// Speeds are radians per second: inner planets lap the Sun fastest, as in life.
const PLANETS = [
  { orbit: 0.75, name: 'Mercury', r: 0.035, speed: 0.8, a: 2.2, map: 'moon.webp' },
  { orbit: 1.12, name: 'Venus', r: 0.06, speed: 0.56, a: 4.4, map: 'venus_surface.webp' },
  { orbit: 2.05, name: 'Mars', r: 0.05, speed: 0.32, a: 3.3, map: 'mars.webp' },
  { orbit: 2.95, name: 'Jupiter', r: 0.19, speed: 0.19, a: 5.6, map: 'jupiter.webp' },
  { orbit: 3.9, name: 'Saturn', r: 0.15, speed: 0.13, a: 2.6, map: 'saturn.webp', ring: true },
  { orbit: 5.1, name: 'Neptune', r: 0.09, speed: 0.09, a: 0.4, map: 'neptune.webp' },
];

// Longitude/latitude the globe turns to face before handing over to the map.
const FACE_Y = THREE.MathUtils.degToRad(-90 - 80);
const FACE_X = THREE.MathUtils.degToRad(22);

const EARTH_LOG_RADIUS = [
  [1.6, 0.02], [2, 0.065], [3, 1.05], [4, 3], [5, 6.5],
].map(([x, r]) => [x, Math.log(r)]);

const tex = (name) => loadTexture(THREE, `/textures/${name}`);

function starGeometry(count, inner, outer, size) {
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const siz = new Float32Array(count);
  const palette = ['#ffffff', '#bcd4ff', '#ffe0bd', '#ffc9a0'].map((h) => new THREE.Color(h).convertLinearToSRGB());
  const v = new THREE.Vector3();
  for (let i = 0; i < count; i++) {
    v.randomDirection().multiplyScalar(inner + Math.cbrt(Math.random()) * (outer - inner));
    v.toArray(pos, i * 3);
    const c = palette[i % palette.length];
    const b = 0.25 + Math.random() * 0.75;
    col.set([c.r * b, c.g * b, c.b * b], i * 3);
    siz[i] = size * (0.6 + Math.pow(Math.random(), 10) * 3.5);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(siz, 1));
  return geo;
}

function cloudMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uOpacity: { value: 1 }, uTime: { value: 0 } },
    vertexShader: `
      varying vec3 vPos, vN;
      void main() {
        vPos = position;
        vN = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform float uOpacity, uTime;
      varying vec3 vPos, vN;
      ${NOISE_GLSL}
      void main() {
        vec3 q = vPos * vec3(2.2, 3.6, 2.2) + vec3(uTime * 0.01, 0.0, 0.0);
        float warp = fbm(q);
        float c = smoothstep(0.5, 0.78, fbm(q * 1.6 + warp * 1.8));
        float day = 0.18 + 0.82 * clamp(dot(vN, normalize(vec3(-6.0, 4.0, 9.0))) * 1.3, 0.0, 1.0);
        gl_FragColor = vec4(vec3(day), c * 0.85 * uOpacity);
      }`,
  });
}

function AsteroidBelt() {
  const ref = useRef();
  useEffect(() => {
    const o = new THREE.Object3D();
    for (let i = 0; i < BELT; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 2.4 + (Math.random() + Math.random() - 1) * 0.2;
      o.position.set(Math.cos(a) * r, (Math.random() - 0.5) * 0.08, Math.sin(a) * r);
      o.rotation.set(Math.random() * 6, Math.random() * 6, 0);
      o.scale.setScalar(0.005 + Math.random() ** 3 * 0.016);
      o.updateMatrix();
      ref.current.setMatrixAt(i, o.matrix);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  }, []);
  useFrame((_, dt) => { ref.current.rotation.y -= dt * 0.24; });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, BELT]} frustumCulled={false}>
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color="#a89684" roughness={1} transparent />
    </instancedMesh>
  );
}

function atmosphereMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    uniforms: { uOpacity: { value: 1 } },
    vertexShader: `
      varying vec3 vN, vV;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float uOpacity;
      varying vec3 vN, vV;
      void main() {
        float rim = pow(clamp(-dot(vN, vV) * 2.2, 0.0, 1.0), 2.5);
        gl_FragColor = vec4(vec3(0.3, 0.58, 1.0) * rim * uOpacity * 0.75, 1.0);
      }`,
  });
}

// Sunlight for the planets. It fades on the way down, as the studio brings its
// own lighting.
export function Daylight({ progress }) {
  const ambient = useRef();
  const sun = useRef();
  useFrame(() => {
    const day = 1 - smooth(5, 6, progress.current);
    ambient.current.intensity = 0.55 * day;
    sun.current.intensity = 3.2 * day;
  });
  return (
    <>
      <ambientLight ref={ambient} intensity={0.55} />
      <directionalLight ref={sun} position={[-6, 4, 9]} intensity={3.2} />
    </>
  );
}

export default function SolarSystem({ progress, goTo, onHover }) {
  const near = useRef();
  const nearSun = useRef();
  const sky = useRef();
  const system = useRef();
  const orbits = useRef([]);
  const earth = useRef();
  const globe = useRef();
  const sun = useRef();
  const bodies = useRef([]);
  const earthTravel = useRef(0);
  const earthSpot = useRef(new THREE.Vector3());
  const moon = useRef();
  const clouds = useRef();
  const spin = useRef(0);
  const drag = useRef({ active: false, x: 0, y: 0, vx: 0 });

  const glow = useMemo(() => glowTexture(THREE), []);
  const nearGeo = useMemo(() => starGeometry(3500, 0.6, 9, 1.8), []);
  const skyGeo = useMemo(() => starGeometry(5000, 60, 90, 1.3), []);
  const nearMat = useMemo(() => pointsMaterial(), []);
  const skyMat = useMemo(() => {
    const m = pointsMaterial();
    m.depthTest = true;
    return m;
  }, []);
  const ball = useMemo(() => new THREE.SphereGeometry(1, 96, 96), []);
  const airMat = useMemo(() => atmosphereMaterial(), []);
  const cloudMat = useMemo(() => cloudMaterial(), []);
  const orbitPoints = useMemo(() => {
    const pts = [];
    for (let i = 0; i <= 180; i++) {
      const a = (i / 180) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a), 0, Math.sin(a)));
    }
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, []);

  useEffect(() => {
    const d = drag.current;
    const move = (e) => {
      if (!d.active) return;
      d.vx = e.movementX * 0.006;
      d.x += d.vx;
      d.y = THREE.MathUtils.clamp(d.y + e.movementY * 0.004, -0.6, 0.6);
    };
    const up = () => { d.active = false; };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
  }, []);

  useFrame(({ size, clock }, dt) => {
    const p = progress.current;
    const fit = Math.min(1, 0.55 + (size.width / size.height) * 0.35);

    const nearAlpha = band(0.45, 0.9, 1.4, 1.85, p);
    near.current.visible = nearAlpha > 0.001;
    near.current.scale.setScalar(Math.exp((p - 1) * 2.4));
    near.current.rotation.y += dt * 0.01;
    nearMat.uniforms.uOpacity.value = nearAlpha;
    nearSun.current.material.opacity = nearAlpha;
    nearSun.current.scale.setScalar(0.55 * Math.exp((p - 1) * 0.6));

    const skyAlpha = band(0.8, 1.3, 4.5, 4.9, p);
    sky.current.visible = skyAlpha > 0.001;
    sky.current.rotation.y += dt * 0.002;
    skyMat.uniforms.uOpacity.value = skyAlpha * 0.8;

    // Earth circles the Sun, then settles at its usual spot as you fly in, so
    // the Sun never swings between it and the camera.
    if (p > 2.12) earthTravel.current *= Math.exp(-3.2 * dt);
    else earthTravel.current = THREE.MathUtils.euclideanModulo(earthTravel.current + dt * EARTH_SPEED + Math.PI, Math.PI * 2) - Math.PI;
    const ea = EARTH_ANGLE + earthTravel.current;
    const spot = earthSpot.current.set(Math.cos(ea) * EARTH_ORBIT, 0, Math.sin(ea) * EARTH_ORBIT).applyEuler(TILT_EULER);
    sun.current.rotation.y += dt * 0.5;

    const sysAlpha = band(1.45, 1.85, 2.5, 2.9, p);
    const w = smooth(2, 2.6, p);
    const sysScale = Math.exp((p - 2) * 2.8) * fit;
    system.current.visible = sysAlpha > 0.001;
    system.current.scale.setScalar(sysScale);
    system.current.position.copy(spot).multiplyScalar(-w * sysScale);
    system.current.traverse((o) => {
      if (o.material) o.material.opacity = sysAlpha * (o.userData.alpha ?? 1);
    });
    PLANETS.forEach((pl, i) => {
      const o = orbits.current[i];
      if (o) o.rotation.y -= dt * pl.speed;
      if (bodies.current[i]) bodies.current[i].rotation.y += dt * 0.9;
    });

    const earthAlpha = band(1.5, 1.9, 4.75, 5, p);
    const r = Math.exp(keyframe(EARTH_LOG_RADIUS, p)) * (p < 2.6 ? fit : fit + (1 - fit) * smooth(4, 5, p));
    earth.current.visible = earthAlpha > 0.001;
    earth.current.scale.setScalar(r);
    earth.current.position.copy(spot).multiplyScalar((1 - w) * sysScale);
    earth.current.position.z -= Math.max(0, r - 3) * 0.6;
    globe.current.material.opacity = earthAlpha;
    airMat.uniforms.uOpacity.value = earthAlpha;

    if (p > 3.35) spin.current *= Math.exp(-3 * dt);
    else spin.current = THREE.MathUtils.euclideanModulo(spin.current + dt * 0.1 + Math.PI, Math.PI * 2) - Math.PI;
    const turn = smooth(3.3, 4, p);
    const d = drag.current;
    if (!d.active) {
      d.vx *= Math.exp(-2.5 * dt);
      d.x += d.vx;
      // Always face India again before the hand-over to the map.
      const home = Math.exp(-(p > 4.05 ? 7 : 0.35) * dt);
      d.x *= home;
      d.y *= home;
    }
    globe.current.rotation.set(FACE_X * turn + d.y, FACE_Y + spin.current + d.x, 0);
    clouds.current.rotation.set(globe.current.rotation.x, globe.current.rotation.y + clock.elapsedTime * 0.006, 0);
    cloudMat.uniforms.uOpacity.value = earthAlpha * smooth(2.2, 2.8, p);
    cloudMat.uniforms.uTime.value = clock.elapsedTime;

    const moonAlpha = band(2.4, 2.8, 3.4, 3.8, p);
    moon.current.visible = moonAlpha > 0.001;
    moon.current.material.opacity = moonAlpha;
    moon.current.rotation.y += dt * 0.03;
  });

  return (
    <>
      <points ref={sky} geometry={skyGeo} material={skyMat} frustumCulled={false} />

      <group ref={near}>
        <points geometry={nearGeo} material={nearMat} frustumCulled={false} />
      </group>
      <sprite ref={nearSun}>
        <spriteMaterial map={glow} color="#ffe9b8" transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>

      <group ref={system}>
        <mesh ref={sun} rotation={[TILT, 0, 0]}>
          <sphereGeometry args={[0.3, 48, 48]} />
          <meshBasicMaterial map={tex('sun.webp')} color="#ffd9a0" transparent />
        </mesh>
        <sprite scale={[1.7, 1.7, 1]} userData={{ alpha: 0.8 }}>
          <spriteMaterial map={glow} color="#ffb255" transparent depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
        <group rotation={[TILT, 0, 0]}>
          <lineLoop geometry={orbitPoints} scale={EARTH_ORBIT} userData={{ alpha: 0.35 }}>
            <lineBasicMaterial color="#8fb4ff" transparent depthWrite={false} />
          </lineLoop>
          <AsteroidBelt />
          {PLANETS.map((pl, i) => (
            <group key={pl.map}>
              <lineLoop geometry={orbitPoints} scale={pl.orbit} userData={{ alpha: 0.2 }}>
                <lineBasicMaterial color="#aab4d8" transparent depthWrite={false} />
              </lineLoop>
              <group ref={(el) => { orbits.current[i] = el; }} rotation={[0, pl.a, 0]}>
                <group position={[pl.orbit, 0, 0]}>
                  <mesh
                    userData={{ alpha: 0 }}
                    {...interactive({ progress, from: 1.7, to: 2.5, label: pl.name, onHover, onClick: () => sound.play('planet', { index: i }) })}
                  >
                    <sphereGeometry args={[Math.max(pl.r * 1.5, 0.11), 12, 12]} />
                    <meshBasicMaterial transparent depthWrite={false} />
                  </mesh>
                  <mesh ref={(el) => { bodies.current[i] = el; }}>
                    <sphereGeometry args={[pl.r, 32, 32]} />
                    <meshStandardMaterial map={tex(pl.map)} roughness={1} transparent />
                  </mesh>
                  {pl.ring && (
                    <mesh rotation={[Math.PI / 2.4, 0, 0]} userData={{ alpha: 0.7 }}>
                      <ringGeometry args={[pl.r * 1.35, pl.r * 2.2, 64]} />
                      <meshBasicMaterial color="#d8c199" side={THREE.DoubleSide} transparent depthWrite={false} />
                    </mesh>
                  )}
                </group>
              </group>
            </group>
          ))}
        </group>
      </group>

      <group ref={earth}>
        <mesh
          ref={globe}
          geometry={ball}
          {...interactive({
            progress, from: 1.7, to: 4.4, label: 'Earth', onHover, onClick: () => goTo(EARTH_STAGE),
          })}
          onPointerDown={(e) => {
            if (e.pointerType === 'mouse' && progress.current > 2.7 && progress.current < 4.3) drag.current.active = true;
          }}
        >
          <meshStandardMaterial map={tex('earth_daymap.webp')} roughness={0.85} transparent />
        </mesh>
        <mesh ref={clouds} geometry={ball} scale={1.012} material={cloudMat} raycast={() => null} />
        <mesh geometry={ball} scale={1.12} material={airMat} raycast={() => null} />
        <mesh ref={moon} position={[2.3, 0.75, -0.6]}>
          <sphereGeometry args={[0.27, 48, 48]} />
          <meshStandardMaterial map={tex('moon.webp')} roughness={1} transparent />
        </mesh>
        <Satellites progress={progress} onHover={onHover} glow={glow} />
      </group>
    </>
  );
}
