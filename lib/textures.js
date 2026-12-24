import { loading } from './loading';

// Small canvas-based procedural textures shared by the 3D scene.
// Generated client-side so there are no binary asset files to manage.

export function radialTexture(THREE, stops, size = 256) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([o, col]) => g.addColorStop(o, col));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

export function glowTexture(THREE) {
  return radialTexture(THREE, [
    [0, 'rgba(255,230,200,0.9)'],
    [0.25, 'rgba(255,190,140,0.55)'],
    [0.6, 'rgba(140,110,200,0.18)'],
    [1, 'rgba(10,10,20,0)'],
  ]);
}

const textureCache = new Map();

// Real CC-BY planet imagery (Solar System Scope), resized and saved as WebP in
// /public/textures so it loads quickly.
// Cached so switching sections doesn't re-fetch/re-decode the same file.
export function loadTexture(THREE, url) {
  if (textureCache.has(url)) return textureCache.get(url);
  const loader = new THREE.TextureLoader();
  const tex = loader.load(url);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(url, tex);
  return tex;
}

// Uploads loaded images to the GPU before they are first drawn, so a planet
// coming into view does not stall the flight.
export function warmTextures(THREE, gl) {
  const upload = () => textureCache.forEach((t) => { if (t.image) gl.initTexture(t); });
  THREE.DefaultLoadingManager.onLoad = () => {
    upload();
    loading.finish();
  };
  upload();
  // Everything may have come from the browser's cache before this ran.
  const all = [...textureCache.values()];
  if (all.length > 0 && all.every((t) => t.image)) loading.finish();
}
