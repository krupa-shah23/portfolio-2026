import * as THREE from 'three';

const breathe = () => new Promise((resolve) => setTimeout(resolve));
const used = new WeakSet();

// Gets part of the scene ready to draw without freezing the page: each job is
// short, and the browser gets a turn after every one. It stops early once
// `wanted` says no.
export async function warmUp(gl, scene, camera, part, wanted = () => true) {
  gl.compile(part, camera, part === scene ? null : scene);
  // The graphics card prepares shaders in the background. Asking for one before
  // it is ready would make the whole page wait.
  const giveUp = performance.now() + 10000;
  for (const program of [...gl.info.programs]) {
    while (wanted() && !program.isReady() && performance.now() < giveUp) await breathe();
    if (!wanted()) return;
    if (used.has(program)) continue;
    used.add(program);
    program.getUniforms();
    await breathe();
  }
  const maps = new Set();
  part.traverse((o) => { if (o.material?.map?.image) maps.add(o.material.map); });
  for (const map of maps) {
    if (!wanted()) return;
    gl.initTexture(map);
    await breathe();
  }
}

const eye = new THREE.PerspectiveCamera(60, 1, 0.1, 200);
eye.position.set(0, 1, 12);
const view = new THREE.Vector4();

// Draws part of the scene once, a few pixels big, so that its first real
// appearance has nothing left to upload. Call it just before the real drawing,
// which paints over it before anyone sees.
export function rehearse(gl, scene, part) {
  const hidden = [];
  const show = (o) => {
    if (o.visible) return;
    hidden.push(o);
    o.visible = true;
  };
  part.traverse(show);
  part.traverseAncestors(show);
  scene.traverse((o) => { if (o.isLight && o.castShadow) o.shadow.needsUpdate = true; });
  gl.getViewport(view);
  gl.setViewport(0, 0, 4, 4);
  gl.render(scene, eye);
  gl.setViewport(view);
  hidden.forEach((o) => { o.visible = false; });
}
