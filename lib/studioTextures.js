import * as THREE from 'three';

function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

const displayFont = () =>
  `${getComputedStyle(document.documentElement).getPropertyValue('--font-display') || 'sans-serif'}, sans-serif`;

// Text can only be drawn once the web font is there.
export const fontReady = () =>
  Promise.all([400, 500, 600].map((weight) => document.fonts.load(`${weight} 20px ${displayFont()}`))).catch(() => {});

// Mumbai at night: towers, the Bandra-Worli Sea Link and its reflections.
export const skylineTexture = () => canvasTexture(1400, 1000, (ctx, w, h) => {
  const rand = seeded(77);
  const sea = h * 0.74;
  const sky = ctx.createLinearGradient(0, 0, 0, sea);
  sky.addColorStop(0, '#070b1f');
  sky.addColorStop(0.55, '#1f1c45');
  sky.addColorStop(0.85, '#5a2f55');
  sky.addColorStop(1, '#a4525a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 160; i++) {
    ctx.fillStyle = `rgba(255,255,255,${rand() * 0.6})`;
    ctx.fillRect(rand() * w, rand() * h * 0.45, 2, 2);
  }
  const moon = ctx.createRadialGradient(1080, 190, 34, 1080, 190, 170);
  moon.addColorStop(0, 'rgba(255,240,215,0.35)');
  moon.addColorStop(1, 'rgba(255,240,215,0)');
  ctx.fillStyle = moon;
  ctx.fillRect(850, 0, 460, 400);
  ctx.fillStyle = '#fff1d8';
  ctx.beginPath();
  ctx.arc(1080, 190, 36, 0, Math.PI * 2);
  ctx.fill();

  [['#3b2850', 0.3, 0.12], ['#20193a', 0.46, 0.4], ['#0f0f24', 0.36, 0.75]].forEach(([color, tall, lit], layer) => {
    let x = -20;
    while (x < w) {
      const bw = 38 + rand() * 66;
      const bh = h * tall * (0.3 + rand() * 0.7);
      ctx.fillStyle = color;
      ctx.fillRect(x, sea - bh, bw, bh);
      if (rand() < 0.3) ctx.fillRect(x + bw / 2 - 2, sea - bh - 34, 4, 34);
      for (let wy = sea - bh + 12; wy < sea - 12; wy += 17) {
        for (let wx = x + 7; wx < x + bw - 10; wx += 13) {
          if (rand() > 0.42) continue;
          ctx.fillStyle = `rgba(${rand() < 0.8 ? '255,205,130' : '170,215,255'},${lit * (0.4 + rand() * 0.6)})`;
          ctx.fillRect(wx, wy, 6, 8);
        }
      }
      x += bw + (layer === 2 ? rand() * 60 : 4);
    }
  });

  const water = ctx.createLinearGradient(0, sea, 0, h);
  water.addColorStop(0, '#4a2b4d');
  water.addColorStop(1, '#070a1a');
  ctx.fillStyle = water;
  ctx.fillRect(0, sea, w, h - sea);
  for (let i = 0; i < 420; i++) {
    const y = sea + rand() * (h - sea);
    ctx.fillStyle = `rgba(255,${170 + rand() * 60},130,${rand() * 0.28 * (1 - (y - sea) / (h - sea))})`;
    ctx.fillRect(rand() * w, y, 14 + rand() * 46, 2);
  }

  const deck = sea + 26;
  ctx.strokeStyle = '#ffdca8';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, deck);
  ctx.lineTo(w, deck);
  ctx.stroke();
  [430, 900].forEach((tx) => {
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(tx - 26, deck + 40);
    ctx.lineTo(tx, deck - 270);
    ctx.lineTo(tx + 26, deck + 40);
    ctx.stroke();
    ctx.lineWidth = 1.4;
    for (let k = 1; k <= 11; k++) {
      [-1, 1].forEach((side) => {
        ctx.beginPath();
        ctx.moveTo(tx, deck - 262 + k * 9);
        ctx.lineTo(tx + side * k * 19, deck);
        ctx.stroke();
      });
    }
  });
});

export const floorTexture = () => {
  const tex = canvasTexture(1024, 1024, (ctx, w, h) => {
    const rand = seeded(12);
    for (let row = 0; row < 8; row++) {
      let x = -rand() * 400;
      while (x < w) {
        const len = 320 + rand() * 260;
        const l = 21 + rand() * 9;
        ctx.fillStyle = `hsl(24, 26%, ${l}%)`;
        ctx.fillRect(x, row * 128, len, 128);
        for (let g = 0; g < 26; g++) {
          ctx.fillStyle = `rgba(0,0,0,${rand() * 0.13})`;
          ctx.fillRect(x, row * 128 + rand() * 128, len, 1 + rand() * 2);
        }
        ctx.fillStyle = 'rgba(0,0,0,0.55)';
        ctx.fillRect(x, row * 128, 3, 128);
        x += len;
      }
      ctx.fillRect(0, row * 128, w, 3);
    }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.4, 2.2);
  return tex;
};

export const rugTexture = () => canvasTexture(512, 512, (ctx) => {
  ['#171a30', '#e2674f', '#171a30', '#f0ae52', '#1d2140', '#2a9d98', '#171a30'].forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(256, 256, [256, 226, 214, 150, 141, 74, 66][i], 0, Math.PI * 2);
    ctx.fill();
  });
});

export const neonTexture = (text) => canvasTexture(1024, 256, (ctx, w, h) => {
  ctx.font = `500 138px ${displayFont()}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.strokeStyle = '#fff';
  [[46, 5, 0.55], [18, 5, 0.8], [0, 4, 1]].forEach(([blur, line, alpha]) => {
    ctx.globalAlpha = alpha;
    ctx.shadowColor = '#fff';
    ctx.shadowBlur = blur;
    ctx.lineWidth = line;
    ctx.strokeText(text, w / 2, h / 2);
  });
});

// Shown on whichever screen isn't carrying the live page.
export const idleScreenTexture = (w, h, name, role) => canvasTexture(w, h, (ctx) => {
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#151a2c');
  g.addColorStop(1, '#0b0e17');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  const s = Math.min(w, h);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = `600 ${s * 0.12}px ${displayFont()}`;
  ctx.fillText(name, w / 2, h / 2);
  ctx.fillStyle = '#ffb454';
  ctx.font = `400 ${s * 0.06}px ${displayFont()}`;
  ctx.fillText(role, w / 2, h / 2 + s * 0.12);
});

export const posterTexture = (kind) => canvasTexture(480, 680, (ctx, w, h) => {
  const palette = kind === 'saturn' ? ['#1c2350', '#e2674f', '#f6d59a'] : ['#0f4a52', '#f0ae52', '#f4e6cd'];
  ctx.fillStyle = palette[0];
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = palette[1];
  ctx.beginPath();
  ctx.arc(w / 2, 280, 130, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = palette[2];
  ctx.lineWidth = 12;
  if (kind === 'saturn') {
    ctx.beginPath();
    ctx.ellipse(w / 2, 280, 215, 48, -0.35, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      for (let x = 0; x <= w; x += 12) ctx.lineTo(x, 330 + i * 32 + Math.sin(x / 42 + i) * 12);
      ctx.stroke();
    }
  }
  ctx.fillStyle = palette[2];
  ctx.textAlign = 'center';
  ctx.font = `600 54px ${displayFont()}`;
  ctx.fillText(kind === 'saturn' ? 'SATURN' : 'MUMBAI', w / 2, 625);
});
