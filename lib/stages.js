// One continuous zoom. Stage index = zoom level; everything between two
// integers is the flight from one level to the next.
export const STAGES = [
  { title: 'Milky Way', sub: 'Galaxy' },
  { title: 'Orion Arm', sub: 'Stellar Neighbourhood' },
  { title: 'Solar System', sub: 'Star System' },
  { title: 'Earth & Moon', sub: 'Planetary System' },
  { title: 'Earth', sub: 'Planet' },
  { title: 'India', sub: 'Country' },
  { title: 'Maharashtra', sub: 'State' },
  { title: 'Mumbai', sub: 'City' },
  { title: 'My Studio', sub: 'Workspace' },
  { title: 'Portfolio', sub: 'Krupa Shah' },
];

export const clamp01 = (x) => Math.min(1, Math.max(0, x));

export const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// 1 between b and c, easing to 0 at a and d.
export const band = (a, b, c, d, x) => smooth(a, b, x) * (1 - smooth(c, d, x));

export function keyframe(frames, x) {
  if (x <= frames[0][0]) return frames[0][1];
  for (let i = 1; i < frames.length; i++) {
    if (x <= frames[i][0]) {
      const [x0, y0] = frames[i - 1];
      const [x1, y1] = frames[i];
      return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
  }
  return frames[frames.length - 1][1];
}
