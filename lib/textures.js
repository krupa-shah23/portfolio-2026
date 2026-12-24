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

let glow;

export function glowTexture(THREE) {
  glow ??= radialTexture(THREE, [
    [0, 'rgba(255,230,200,0.9)'],
    [0.25, 'rgba(255,190,140,0.55)'],
    [0.6, 'rgba(140,110,200,0.18)'],
    [1, 'rgba(10,10,20,0)'],
  ]);
  return glow;
}

const textureCache = new Map();
const downloads = [];
let renderer = null;

export const uploadTo = (gl) => { renderer = gl; };
export const picturesLoaded = () => Promise.all(downloads);

// Real CC-BY planet imagery (Solar System Scope), resized and saved as WebP in
// /public/textures so it loads quickly.
// Cached so switching sections doesn't re-fetch/re-decode the same file, and
// uploaded on arrival so a planet coming into view does not stall the flight.
export function loadTexture(THREE, url) {
  if (textureCache.has(url)) return textureCache.get(url);
  const tex = new THREE.Texture();
  tex.colorSpace = THREE.SRGBColorSpace;
  // An ImageBitmap is unpacked in the background, so using it does not hold the
  // page up. It cannot be flipped on upload like other pictures; the texture is.
  tex.flipY = false;
  tex.offset.y = 1;
  tex.repeat.y = -1;
  downloads.push(
    fetch(url).then((r) => r.blob()).then((file) => createImageBitmap(file)).then((image) => {
      tex.image = image;
      tex.needsUpdate = true;
      renderer?.initTexture(tex);
    }).catch(() => {}),
  );
  textureCache.set(url, tex);
  return tex;
}
