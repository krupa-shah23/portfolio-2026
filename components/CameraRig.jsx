'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { clamp01, smooth } from '@/lib/stages';
import { MONITOR, PHONE, ROOM_START, isPortrait } from '@/lib/studio';

const FOV = 50;
const TAN = 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2));

const FLIGHT = {
  wide: {
    pos: [[0.3, 10, 0.9], [2.4, 5.4, 4.4], [2.05, 1.75, 2.75]],
    look: [[0.3, 0, 0], [0, 0.6, -0.8], [-0.1, 1.05, -1.7]],
  },
  tall: {
    pos: [[0.3, 14, 0.9], [1.4, 6.5, 6.4], [0.75, 1.75, 3.6]],
    look: [[0.3, 0, 0], [0.1, 0.6, -0.8], [0.1, 1.05, -1.7]],
  },
};
const FLIGHT_AT = [ROOM_START, 7.6, 8, 9];

function screenFit(size) {
  const portrait = isPortrait(size);
  const device = portrait ? PHONE : MONITOR;
  const aspect = size.width / size.height;
  const distance = Math.max(
    device.h / (TAN * (portrait ? 0.86 : 0.84)),
    device.w / (TAN * aspect * (portrait ? 0.8 : 0.84)),
  );
  const shownWidth = (device.w / (TAN * aspect * distance)) * size.width;
  // Laying the page out at the size it ends up on screen keeps text sharp.
  const width = Math.round(Math.max(portrait ? 340 : 720, shownWidth));
  return { portrait, device, distance, width, height: Math.round((width * device.h) / device.w) };
}

// CSS matrix that maps a w×h element onto four projected screen corners.
function quadMatrix(w, h, [p0, p1, p2, p3]) {
  const dx1 = p1.x - p2.x, dy1 = p1.y - p2.y;
  const dx2 = p3.x - p2.x, dy2 = p3.y - p2.y;
  const sx = p0.x - p1.x + p2.x - p3.x;
  const sy = p0.y - p1.y + p2.y - p3.y;
  const den = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / den;
  const k = (dx1 * sy - sx * dy1) / den;
  const m = [
    (p1.x - p0.x + g * p1.x) / w, (p1.y - p0.y + g * p1.y) / w, 0, g / w,
    (p3.x - p0.x + k * p3.x) / h, (p3.y - p0.y + k * p3.y) / h, 0, k / h,
    0, 0, 1, 0,
    p0.x, p0.y, 0, 1,
  ];
  return `matrix3d(${m.map((v) => v.toFixed(8)).join(',')})`;
}

export default function CameraRig({ progress, screenRef }) {
  const sway = useRef({ x: 0, y: 0 });
  const speed = useRef(0);
  const last = useRef(0);
  const tmp = useMemo(() => ({ pos: new THREE.Vector3(), look: new THREE.Vector3() }), []);
  const corners = useMemo(() => [0, 1, 2, 3].map(() => new THREE.Vector3()), []);
  const curves = useRef({ key: '' });

  useFrame(({ camera, pointer, size }, dt) => {
    const p = progress.current;
    const ease = 1 - Math.exp(-4 * dt);
    sway.current.x += (pointer.x - sway.current.x) * ease;
    sway.current.y += (pointer.y - sway.current.y) * ease;
    const { x: mx, y: my } = sway.current;

    const v = Math.abs(p - last.current) / Math.max(dt, 0.001);
    last.current = p;
    speed.current += (v - speed.current) * ease;

    const fit = screenFit(size);
    if (p < ROOM_START) {
      const amount = 1 - smooth(4.4, 5, p);
      camera.position.set(mx * 1.5 * amount, my * 0.9 * amount, 10);
      camera.lookAt(0, 0, 0);
      camera.fov = FOV + 14 * smooth(0.3, 1.8, speed.current) * amount;
    } else {
      const key = `${size.width}x${size.height}`;
      if (curves.current.key !== key) {
        const path = fit.portrait ? FLIGHT.tall : FLIGHT.wide;
        const c = fit.device.center;
        const curve = (pts, end) =>
          new THREE.CatmullRomCurve3([...pts, end].map((a) => new THREE.Vector3(...a)), false, 'centripetal');
        curves.current = {
          key,
          pos: curve(path.pos, [c[0], c[1], c[2] + fit.distance]),
          look: curve(path.look, c),
        };
      }
      let i = 0;
      while (i < FLIGHT_AT.length - 2 && p > FLIGHT_AT[i + 1]) i++;
      const t = (i + clamp01((p - FLIGHT_AT[i]) / (FLIGHT_AT[i + 1] - FLIGHT_AT[i]))) / (FLIGHT_AT.length - 1);
      curves.current.pos.getPoint(t, tmp.pos);
      curves.current.look.getPoint(t, tmp.look);
      // Look around with the mouse while standing; hold still while reading.
      const free = smooth(7.6, 8, p) * (1 - smooth(8.1, 8.9, p));
      camera.position.set(tmp.pos.x + mx * 0.45 * free, tmp.pos.y + my * 0.25 * free, tmp.pos.z);
      camera.lookAt(tmp.look.x + mx * 0.5 * free, tmp.look.y + my * 0.25 * free, tmp.look.z);
      camera.fov = FOV;
    }
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();

    const el = screenRef.current;
    if (!el) return;
    if (el.dataset.full === 'true') {
      el.style.cssText = '';
      return;
    }
    const { device, width, height } = fit;
    // Set from the start, so the page is not laid out again on the way in.
    el.style.width = `${width}px`;
    el.style.height = `${height}px`;
    const [cx, cy, cz] = device.center;
    const visible = p > 7.5 && camera.position.z > cz + 0.05;
    el.style.visibility = visible ? 'visible' : 'hidden';
    if (!visible) {
      // Off screen, so the animations on the page see that and stop.
      el.style.transform = 'translate(-300vw, 0)';
      return;
    }
    [[-1, 1], [1, 1], [1, -1], [-1, -1]].forEach(([sx, sy], i) => {
      const c = corners[i].set(cx + (sx * device.w) / 2, cy + (sy * device.h) / 2, cz).project(camera);
      c.x = ((c.x + 1) / 2) * size.width;
      c.y = ((1 - c.y) / 2) * size.height;
    });
    el.style.opacity = smooth(7.5, 7.75, p);
    el.style.transform = quadMatrix(width, height, corners);
  });

  return null;
}
