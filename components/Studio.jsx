'use client';

import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { sound } from '@/lib/sound';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { PROFILE } from '@/lib/content';
import { smooth } from '@/lib/stages';
import { MONITOR, PHONE, ROOM_START, interactive } from '@/lib/studio';
import {
  floorTexture, idleScreenTexture, neonTexture, posterTexture, rugTexture, skylineTexture,
} from '@/lib/studioTextures';
import { glowTexture, loadTexture } from '@/lib/textures';

const NEONS = ['#ff4f6d', '#22d8c8', '#ffb02e', '#8f7bff'];
const EARTH_STAGE = 4;
const PC_STAGE = 9;
const KEY_COLS = 15;
const KEY_ROWS = 5;

// Boxes of the same size share one shape.
const shapes = new Map();
function roundedBox(w, h, d, r) {
  const key = `${w},${h},${d},${r}`;
  if (!shapes.has(key)) shapes.set(key, new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2)));
  return shapes.get(key);
}

function Box({ size, r = 0.012, color, rough = 0.75, metal = 0, children, ...props }) {
  return (
    <mesh geometry={roundedBox(...size, r)} castShadow receiveShadow {...props}>
      {children ?? <meshStandardMaterial color={color} roughness={rough} metalness={metal} />}
    </mesh>
  );
}

function Keyboard({ progress }) {
  const ref = useRef();
  const color = useMemo(() => new THREE.Color(), []);
  const paint = (t) => {
    for (let i = 0; i < KEY_COLS * KEY_ROWS; i++) {
      const col = i % KEY_COLS;
      const row = Math.floor(i / KEY_COLS);
      color.setHSL((col / KEY_COLS + row * 0.05 - t * 0.16) % 1, 0.85, 0.42 + 0.14 * Math.sin(t * 3 + col - row));
      ref.current.setColorAt(i, color);
    }
    ref.current.instanceColor.needsUpdate = true;
  };
  useEffect(() => {
    const m = new THREE.Matrix4();
    for (let i = 0; i < KEY_COLS * KEY_ROWS; i++) {
      const col = i % KEY_COLS;
      const row = Math.floor(i / KEY_COLS);
      m.setPosition((col - (KEY_COLS - 1) / 2) * 0.0245, 0.017, (row - (KEY_ROWS - 1) / 2) * 0.0245);
      ref.current.setMatrixAt(i, m);
    }
    ref.current.instanceMatrix.needsUpdate = true;
    paint(0);
  }, []);
  useFrame(({ clock }) => { if (progress.current > ROOM_START - 0.05) paint(clock.elapsedTime); });
  return (
    <group position={[0.42, 0.765, -1.28]}>
      <Box size={[0.4, 0.022, 0.145]} color="#0c0d12" />
      <instancedMesh ref={ref} args={[undefined, undefined, KEY_COLS * KEY_ROWS]} frustumCulled={false}>
        <boxGeometry args={[0.02, 0.012, 0.02]} />
        <meshBasicMaterial />
      </instancedMesh>
    </group>
  );
}

function Chair({ click }) {
  const top = useRef();
  const spin = useRef(0);
  useFrame((_, dt) => {
    spin.current *= Math.exp(-0.9 * dt);
    top.current.rotation.y += spin.current * dt;
  });
  return (
    <group position={[1.42, 0, -0.62]} {...click('Spin the chair', () => { sound.play('chair'); spin.current += 9; })}>
      {[0, 1, 2, 3, 4].map((i) => (
        <group key={i} rotation={[0, (i / 5) * Math.PI * 2, 0]}>
          <Box size={[0.3, 0.03, 0.05]} position={[0.15, 0.07, 0]} color="#1b1d26" metal={0.6} rough={0.4} />
          <mesh position={[0.29, 0.03, 0]}><sphereGeometry args={[0.03, 16, 16]} /><meshStandardMaterial color="#08090c" /></mesh>
        </group>
      ))}
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.028, 0.034, 0.36, 20]} />
        <meshStandardMaterial color="#60646f" metalness={0.8} roughness={0.3} />
      </mesh>
      <group ref={top} rotation={[0, 0.7, 0]}>
        <Box size={[0.52, 0.1, 0.5]} r={0.045} position={[0, 0.48, 0]} color="#232739" />
        <Box size={[0.48, 0.66, 0.09]} r={0.045} position={[0, 0.9, 0.25]} rotation={[0.12, 0, 0]} color="#232739" />
        <Box size={[0.28, 0.12, 0.1]} r={0.045} position={[0, 1.27, 0.29]} rotation={[0.12, 0, 0]} color="#e2674f" />
        {[-1, 1].map((s) => (
          <group key={s}>
            <Box size={[0.035, 0.2, 0.05]} position={[s * 0.29, 0.6, 0.05]} color="#14161f" />
            <Box size={[0.07, 0.03, 0.28]} r={0.014} position={[s * 0.29, 0.71, 0.03]} color="#14161f" />
          </group>
        ))}
      </group>
    </group>
  );
}

function PcTower({ accent }) {
  const fans = useRef([]);
  useFrame((_, dt) => fans.current.forEach((f) => { if (f) f.rotation.z -= dt * 7; }));
  return (
    <group position={[1.17, 0.98, -1.72]}>
      <Box size={[0.2, 0.44, 0.42]} color="#101218" metal={0.3} rough={0.45} />
      {[0.12, -0.02, -0.16].map((y, i) => (
        <group key={y} position={[0, y, 0.213]} ref={(el) => { fans.current[i] = el; }}>
          <mesh><torusGeometry args={[0.056, 0.0045, 10, 40]} /><meshBasicMaterial color={accent} /></mesh>
          {[0, 1, 2, 3, 4].map((b) => (
            <mesh key={b} rotation={[0, 0, (b / 5) * Math.PI * 2]}>
              <planeGeometry args={[0.02, 0.1]} />
              <meshStandardMaterial color="#454a5c" side={THREE.DoubleSide} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function Plant({ position, scale = 1 }) {
  const ref = useRef();
  const leaves = useMemo(() => Array.from({ length: 13 }, (_, i) => ({
    yaw: i * 2.4,
    lean: 0.25 + (i % 5) * 0.17,
    len: 0.42 + ((i * 7) % 5) * 0.06,
  })), []);
  useFrame(({ clock }) => { ref.current.rotation.z = Math.sin(clock.elapsedTime * 0.7) * 0.02; });
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.15, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.12, 0.3, 28]} />
        <meshStandardMaterial color="#c9603f" roughness={0.9} />
      </mesh>
      <group ref={ref} position={[0, 0.3, 0]}>
        {leaves.map((l, i) => (
          <group key={i} rotation={[0, l.yaw, 0]}>
            <group rotation={[0, 0, -l.lean]}>
              <mesh position={[0, l.len * 0.8, 0]} scale={[0.075, l.len * 0.62, 0.012]} castShadow>
                <sphereGeometry args={[1, 14, 14]} />
                <meshStandardMaterial color={i % 3 ? '#2f7d4f' : '#4a9a5f'} roughness={0.7} />
              </mesh>
            </group>
          </group>
        ))}
      </group>
    </group>
  );
}

const BOOK = new THREE.BoxGeometry(1, 1, 1);
const COVERS = ['#e2674f', '#f0ae52', '#2a9d98', '#e9e0cf', '#5661a8', '#8c3f5b'];

function Shelf({ click, goTo }) {
  const globe = useRef();
  useFrame((_, dt) => { globe.current.rotation.y += dt * 0.5; });
  const books = useMemo(() => {
    const covers = COVERS.map((color) => new THREE.MeshStandardMaterial({ color, roughness: 0.75 }));
    const list = [];
    [1.24, 1.74].forEach((y, shelf) => {
      let x = shelf ? 2.0 : 1.72;
      const end = shelf ? 2.72 : 2.5;
      for (let i = 0; x < end; i++) {
        const w = 0.028 + ((i * 13 + shelf * 5) % 4) * 0.008;
        const h = 0.2 + ((i * 7 + shelf * 3) % 5) * 0.018;
        list.push({ x: x + w / 2, y: y + 0.015 + h / 2, w, h, cover: covers[(i * 5 + shelf) % 6] });
        x += w + 0.003;
      }
    });
    return list;
  }, []);
  return (
    <group>
      {[1.24, 1.74].map((y) => (
        <Box key={y} size={[1.12, 0.03, 0.24]} position={[2.24, y, -2.06]} color="#8a5a3a" />
      ))}
      {books.map((b, i) => (
        <mesh key={i} geometry={BOOK} material={b.cover} scale={[b.w, b.h, 0.16]} position={[b.x, b.y, -2.07]} castShadow receiveShadow />
      ))}
      <group position={[2.66, 1.42, -2.03]} {...click('Fly back to Earth', () => goTo(EARTH_STAGE))}>
        <mesh ref={globe} rotation={[0.3, 0, 0.35]} castShadow>
          <sphereGeometry args={[0.115, 40, 40]} />
          <meshStandardMaterial map={loadTexture(THREE, '/textures/earth_daymap.webp')} roughness={0.5} />
        </mesh>
        <mesh position={[0, -0.145, 0]}>
          <cylinderGeometry args={[0.05, 0.07, 0.04, 28]} />
          <meshStandardMaterial color="#c9a35c" metalness={0.7} roughness={0.35} />
        </mesh>
      </group>
      <group position={[1.8, 1.755, -2.05]}><Plant position={[0, 0, 0]} scale={0.38} /></group>
    </group>
  );
}

function Sofa({ accent }) {
  return (
    <group position={[-2.62, 0, 0.75]}>
      <Box size={[0.95, 0.24, 2.1]} r={0.06} position={[0, 0.24, 0]} color="#4b4f74" />
      <Box size={[0.24, 0.62, 2.1]} r={0.08} position={[-0.38, 0.5, 0]} color="#4b4f74" />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Box size={[0.95, 0.42, 0.2]} r={0.07} position={[0, 0.36, s * 1.0]} color="#42466a" />
          <Box size={[0.68, 0.14, 0.86]} r={0.06} position={[0.1, 0.42, s * 0.45]} color="#575c86" />
        </group>
      ))}
      <Box size={[0.13, 0.36, 0.38]} r={0.06} position={[-0.16, 0.65, -0.62]} rotation={[0, 0, 0.3]} color="#e2674f" />
      <Box size={[0.13, 0.36, 0.38]} r={0.06} position={[-0.16, 0.65, 0.55]} rotation={[0, 0.2, 0.3]} color="#f0ae52" />
      <mesh position={[0.42, 0.09, 0]}><boxGeometry args={[0.012, 0.012, 2]} /><meshBasicMaterial color={accent} /></mesh>
    </group>
  );
}

function Walls() {
  const floor = useMemo(() => floorTexture(), []);
  const rug = useMemo(() => rugTexture(), []);
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.6]} receiveShadow>
        <planeGeometry args={[6.4, 5.6]} />
        <meshStandardMaterial map={floor} roughness={0.55} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.35, 0.006, 0.55]} receiveShadow>
        <circleGeometry args={[1.25, 72]} />
        <meshStandardMaterial map={rug} roughness={1} />
      </mesh>
      <Box size={[6.6, 2.9, 0.12]} r={0.01} position={[0, 1.45, -2.26]} color="#34375a" rough={0.95} />
      <Box size={[0.12, 2.9, 5.6]} r={0.01} position={[-3.26, 1.45, 0.6]} color="#34375a" rough={0.95} />
      <Box size={[0.12, 2.9, 5.6]} r={0.01} position={[3.26, 1.45, 0.6]} color="#34375a" rough={0.95} />
      <Box size={[6.4, 0.1, 0.03]} position={[0, 0.05, -2.18]} color="#20223a" />
    </>
  );
}

function MumbaiWindow() {
  const skyline = useMemo(() => skylineTexture(), []);
  return (
    <group position={[-1.85, 1.62, -2.18]}>
      <mesh><planeGeometry args={[2.1, 1.5]} /><meshBasicMaterial map={skyline} /></mesh>
      {[-1.07, 0, 1.07].map((x) => <Box key={x} size={[x ? 0.07 : 0.035, 1.62, 0.08]} position={[x, 0, 0.02]} color="#14162a" />)}
      {[-0.78, 0.78].map((y) => <Box key={y} size={[2.2, 0.07, 0.08]} position={[0, y, 0.02]} color="#14162a" />)}
      <Box size={[2.3, 0.04, 0.2]} position={[0, -0.83, 0.08]} color="#8a5a3a" />
    </group>
  );
}

function NeonSign({ accent, click, setNeon }) {
  const name = useMemo(() => neonTexture(PROFILE.name), []);
  return (
    <group position={[0.45, 2.02, -2.12]} {...click('Change the neon', () => { sound.play('neon'); setNeon((n) => (n + 1) % NEONS.length); })}>
      <mesh>
        <planeGeometry args={[1.5, 0.375]} />
        <meshBasicMaterial map={name} color={accent} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh position={[0, 0, -0.04]} raycast={() => null}>
        <planeGeometry args={[2.6, 1.3]} />
        <meshBasicMaterial map={glowTexture(THREE)} color={accent} transparent opacity={0.3} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  );
}

function Desk({ progress }) {
  return (
    <>
      <Box size={[2.1, 0.05, 0.8]} position={[0.4, 0.725, -1.55]} color="#7a4e33" rough={0.5} />
      {[-0.56, 1.36].map((x) => (
        <group key={x}>
          <Box size={[0.05, 0.7, 0.05]} position={[x, 0.35, -1.25]} color="#0f1016" metal={0.6} rough={0.4} />
          <Box size={[0.05, 0.7, 0.05]} position={[x, 0.35, -1.85]} color="#0f1016" metal={0.6} rough={0.4} />
        </group>
      ))}
      <Box size={[0.86, 0.006, 0.34]} r={0.003} position={[0.5, 0.753, -1.28]} color="#191b2b" rough={1} />
      <Keyboard progress={progress} />
      <mesh position={[0.77, 0.772, -1.27]} scale={[0.032, 0.02, 0.055]} castShadow>
        <sphereGeometry args={[1, 24, 24]} />
        <meshStandardMaterial color="#d8dae6" roughness={0.35} />
      </mesh>
      <group position={[-0.02, 0.8, -1.32]}>
        <mesh castShadow><cylinderGeometry args={[0.04, 0.036, 0.1, 28]} /><meshStandardMaterial color="#f0ae52" roughness={0.4} /></mesh>
        <mesh position={[-0.045, 0, 0]}><torusGeometry args={[0.024, 0.007, 10, 24]} /><meshStandardMaterial color="#f0ae52" roughness={0.4} /></mesh>
        <mesh position={[0, 0.046, 0]}><cylinderGeometry args={[0.035, 0.035, 0.01, 28]} /><meshStandardMaterial color="#2c1710" /></mesh>
      </group>
      {[-0.2, 1.0].map((x) => (
        <group key={x} position={[x, 0.88, -1.8]}>
          <Box size={[0.13, 0.25, 0.14]} color="#14161f" />
          {[[0.055, 0.032], [-0.045, 0.048]].map(([y, r]) => (
            <mesh key={y} position={[0, y, 0.071]}>
              <circleGeometry args={[r, 32]} />
              <meshStandardMaterial color="#565c74" roughness={0.4} metalness={0.4} />
            </mesh>
          ))}
        </group>
      ))}
    </>
  );
}

function Computer({ accent, click, goTo }) {
  const [monitor, phone] = useMemo(() => [
    idleScreenTexture(960, 540, PROFILE.name, PROFILE.role),
    idleScreenTexture(352, 736, PROFILE.name, PROFILE.role),
  ], []);
  const sit = click('Open my portfolio', () => goTo(PC_STAGE), 7.7, 8.7);
  return (
    <>
      <PcTower accent={accent} />
      <group position={MONITOR.center} {...sit}>
        <Box size={[MONITOR.w + 0.03, MONITOR.h + 0.03, 0.03]} r={0.01} position={[0, 0, -0.017]} color="#0a0b10" rough={0.4} />
        <mesh position={[0, 0, -0.001]}>
          <planeGeometry args={[MONITOR.w, MONITOR.h]} />
          <meshBasicMaterial map={monitor} />
        </mesh>
      </group>
      <mesh position={[MONITOR.center[0], MONITOR.center[1], -1.9]} raycast={() => null}>
        <planeGeometry args={[2.1, 1.5]} />
        <meshBasicMaterial map={glowTexture(THREE)} color={accent} transparent opacity={0.45} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <Box size={[0.06, 0.28, 0.04]} position={[0.45, 0.88, -1.78]} color="#14161f" metal={0.5} rough={0.4} />
      <Box size={[0.32, 0.015, 0.2]} position={[0.45, 0.757, -1.74]} color="#14161f" metal={0.5} rough={0.4} />

      {/* Phone on a stand */}
      <group position={PHONE.center} {...sit}>
        <Box size={[PHONE.w + 0.008, PHONE.h + 0.008, 0.009]} r={0.004} position={[0, 0, -0.0055]} color="#0a0b10" rough={0.3} />
        <mesh>
          <planeGeometry args={[PHONE.w, PHONE.h]} />
          <meshBasicMaterial map={phone} />
        </mesh>
        <Box size={[0.03, 0.12, 0.012]} position={[0, -0.06, -0.03]} rotation={[0.35, 0, 0]} color="#c9a35c" metal={0.7} rough={0.35} />
        <Box size={[0.08, 0.012, 0.08]} position={[0, -0.112, -0.03]} color="#c9a35c" metal={0.7} rough={0.35} />
      </group>
    </>
  );
}

function FloorLamp({ lampOn, lampGlow, click, onHover, setLampOn }) {
  return (
    <group position={[-2.8, 0, -0.75]} {...click(lampOn ? 'Lamp off' : 'Lamp on', () => { sound.play('lamp'); setLampOn((v) => !v); onHover(null); })}>
      <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.15, 0.16, 0.035, 32]} /><meshStandardMaterial color="#c9a35c" metalness={0.7} roughness={0.35} /></mesh>
      <mesh position={[0, 0.8, 0]}><cylinderGeometry args={[0.013, 0.013, 1.55, 14]} /><meshStandardMaterial color="#c9a35c" metalness={0.7} roughness={0.35} /></mesh>
      <mesh position={[0, 1.62, 0]}>
        <cylinderGeometry args={[0.13, 0.22, 0.3, 36, 1, true]} />
        <meshBasicMaterial color={lampOn ? '#ffcf94' : '#4b4038'} side={THREE.DoubleSide} />
      </mesh>
      <sprite position={[0, 1.6, 0.05]} scale={[1.7, 1.7, 1]} raycast={() => null}>
        <spriteMaterial ref={lampGlow} map={glowTexture(THREE)} color="#ff9a4a" transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
    </group>
  );
}

function PlantAndPosters() {
  const posters = useMemo(() => [['saturn', -0.9], ['mumbai', 0.05]].map(([kind, z]) => ({ kind, z, map: posterTexture(kind) })), []);
  return (
    <>
      <Plant position={[-0.98, 0, -1.8]} scale={1.15} />
      {posters.map(({ kind, z, map }) => (
        <group key={kind} position={[3.18, 1.6, z]} rotation={[0, -Math.PI / 2, 0]}>
          <Box size={[0.68, 0.94, 0.03]} color="#0f1016" />
          <mesh position={[0, 0, 0.018]}><planeGeometry args={[0.62, 0.88]} /><meshStandardMaterial map={map} roughness={0.9} /></mesh>
        </group>
      ))}
    </>
  );
}

// The room comes in pieces, which Scene.jsx builds one at a time.
export const PIECES = [Walls, MumbaiWindow, NeonSign, Desk, Computer, Chair, Shelf, Sofa, PlantAndPosters, FloorLamp].map((piece) => memo(piece));

export default function Studio({ progress, goTo, onHover, room, pieces }) {
  const lights = useRef({});
  const lampGlow = useRef();
  const lampLevel = useRef(1);
  const [neon, setNeon] = useState(0);
  const [lampOn, setLampOn] = useState(true);
  const accent = NEONS[neon];

  const shared = useMemo(() => ({
    progress, accent, lampOn, lampGlow, goTo, onHover, setNeon, setLampOn,
    click: (label, onClick, from = 7.7, to = 8.5) => interactive({ progress, from, to, label, onHover, onClick }),
  }), [progress, accent, lampOn, goTo, onHover]);

  useFrame(({ clock }, dt) => {
    const p = progress.current;
    const on = smooth(ROOM_START - 0.05, 7.5, p);
    room.current.visible = p > ROOM_START - 0.05;
    lampLevel.current += ((lampOn ? 1 : 0) - lampLevel.current) * (1 - Math.exp(-9 * dt));
    const flicker = 0.94 + 0.06 * Math.sin(clock.elapsedTime * 11) * Math.sin(clock.elapsedTime * 3.7);
    const l = lights.current;
    // Lights stay mounted at zero: changing their number recompiles shaders.
    l.key.intensity = 34 * on;
    l.key.shadow.autoUpdate = on > 0;
    l.fill.intensity = 0.5 * on;
    l.back.intensity = 3.4 * on * flicker;
    l.under.intensity = 1.4 * on;
    l.window.intensity = 4.2 * on;
    l.lamp.intensity = 6.5 * on * lampLevel.current;
    l.sofa.intensity = 1.1 * on;
    if (lampGlow.current) lampGlow.current.opacity = 0.55 * lampLevel.current;
  });

  const light = (name) => (el) => { if (el) lights.current[name] = el; };

  return (
    <>
      <spotLight ref={light('key')} position={[1.6, 5.2, 3.6]} angle={0.75} penumbra={0.9} color="#a9b4ff"
        castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0006} intensity={0} />
      <hemisphereLight ref={light('fill')} args={['#7f86c9', '#3a2430', 0]} />
      <pointLight ref={light('back')} position={[0.45, 1.5, -1.98]} color={accent} intensity={0} distance={6} />
      <pointLight ref={light('under')} position={[0.4, 0.4, -1.85]} color={accent} intensity={0} distance={4} />
      <pointLight ref={light('window')} position={[-1.75, 1.7, -1.6]} color="#7d8cff" intensity={0} distance={6} />
      <pointLight ref={light('lamp')} position={[-2.65, 1.62, -0.75]} color="#ffb066" intensity={0} distance={6} />
      <pointLight ref={light('sofa')} position={[-2.0, 0.12, 0.75]} color={accent} intensity={0} distance={3} />

      <group ref={room} visible={false}>
        {PIECES.slice(0, pieces).map((Piece, i) => <group key={i}><Piece {...shared} /></group>)}
      </group>
    </>
  );
}
