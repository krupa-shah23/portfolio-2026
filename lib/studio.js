// Studio layout in metres. The live portfolio is projected onto one of these
// two screens: the monitor, or the phone on tall narrow viewports where a
// monitor would be too small to read.
export const MONITOR = { center: [0.45, 1.24, -1.72], w: 0.96, h: 0.54 };
export const PHONE = { center: [-0.32, 0.875, -1.45], w: 0.088, h: 0.184 };

export const isPortrait = (size) => size.width / size.height < 0.8;

export const ROOM_START = 7.2;

// Handlers for a clickable 3D object. Raycasts ignore visibility, so each one
// has to check that its own stage is on screen.
export function interactive({ progress, from, to, label, onHover, onClick }) {
  const live = () => progress.current >= from && progress.current <= to;
  return {
    onPointerOver: (e) => {
      if (!live()) return;
      e.stopPropagation();
      onHover(label);
    },
    onPointerOut: () => onHover(null),
    onClick: (e) => {
      if (!live() || e.delta > 6) return;
      e.stopPropagation();
      onClick?.(e);
    },
  };
}
