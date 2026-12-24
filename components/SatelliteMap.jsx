'use client';

import { useEffect, useRef } from 'react';
import { loading } from '@/lib/loading';
import { band, keyframe, smooth } from '@/lib/stages';

const MUMBAI = [19.076, 72.8777];
const VIEWS = [
  { at: 4.4, center: [22, 80], zoom: 3.6 },
  { at: 5, center: [22.5, 80.5], zoom: 4.7 },
  { at: 6, center: [19.3, 76.4], zoom: 6.7 },
  { at: 7, center: [19.09, 72.92], zoom: 10.7 },
  { at: 7.7, center: MUMBAI, zoom: 14.2 },
];
const ZOOMS = VIEWS.map((v) => [v.at, v.zoom]);

// The Mumbai stop as one picture on this site, so it is sharp on arrival even
// when the map server is slow. Made from the Sentinel-2 cloudless tiles below
// (zoom 11, edges faded out), which are CC BY 4.0 and credited on that screen.
const CITY = {
  src: '/map/mumbai.webp',
  bounds: [[18.312811, 71.71875], [19.973349, 74.179688]],
};

function viewAt(p) {
  const x = Math.min(VIEWS[VIEWS.length - 1].at, Math.max(VIEWS[0].at, p));
  const zoom = keyframe(ZOOMS, x);
  const i = Math.max(1, VIEWS.findIndex((v) => x <= v.at));
  const a = VIEWS[i - 1];
  const b = VIEWS[i];
  // Weighting the pan by map scale keeps the destination on screen the whole
  // way in; a plain linear pan would sweep past it at high zoom.
  const t = (1 - 2 ** (a.zoom - zoom)) / (1 - 2 ** (a.zoom - b.zoom));
  return { zoom, center: a.center.map((c, k) => c + (b.center[k] - c) * t) };
}

export default function SatelliteMap({ progress }) {
  const wrap = useRef(null);
  const holder = useRef(null);

  useEffect(() => {
    let map;
    let raf;
    let cancelled = false;

    loading.ready.then(() => import('leaflet')).then(({ default: L }) => {
      if (cancelled) return;
      const start = viewAt(0);
      map = L.map(holder.current, {
        center: start.center,
        zoom: start.zoom,
        zoomSnap: 0,
        zoomControl: false,
        attributionControl: false,
        dragging: false,
        scrollWheelZoom: false,
        doubleClickZoom: false,
        boxZoom: false,
        keyboard: false,
        touchZoom: false,
        fadeAnimation: true,
      });
      // From the bottom up: coarse map, the Mumbai picture, sharp map.
      map.createPane('coarse').style.zIndex = 100;
      map.createPane('city').style.zIndex = 150;

      // NASA Blue Marble is seamless but coarse; Sentinel-2 is sharp but shows
      // mosaic seams when zoomed out. Cross-fade between them on the way in.
      const coarse = L.tileLayer(
        'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/BlueMarble_ShadedRelief_Bathymetry/default/GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpeg',
        { pane: 'coarse', maxNativeZoom: 8, maxZoom: 18, keepBuffer: 4 },
      ).addTo(map);
      const city = L.imageOverlay(CITY.src, CITY.bounds, { pane: 'city', opacity: 0 }).addTo(map);
      const sharp = L.tileLayer('https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg', {
        minZoom: 7,
        maxNativeZoom: 14,
        maxZoom: 18,
        keepBuffer: 4,
      }).addTo(map);
      L.marker(MUMBAI, {
        interactive: false,
        keyboard: false,
        icon: L.divIcon({ className: 'map-pin', html: '<span></span>', iconSize: [0, 0] }),
      }).addTo(map);

      let last = -1;
      let past = false;
      const tick = () => {
        const p = progress.current;
        if (p !== last) {
          // A quick flight leaves a hundred tiles on their way, and the browser
          // would fetch them all before the pictures in the portfolio.
          if (p > 7.8 !== past) {
            past = !past;
            [coarse, sharp].forEach((layer) => (past ? layer.remove() : layer.addTo(map)));
          }
          wrap.current.style.opacity = band(4.45, 4.85, 7.35, 7.62, p);
          wrap.current.style.visibility = p > 4.4 && p < 7.65 ? 'visible' : 'hidden';
          // Lean the ground back so it reads as flying over, not looking at a map.
          const tilt = 38 * band(5.6, 6.7, 7.1, 7.5, p);
          holder.current.style.transform = `perspective(130vmax) rotateX(${tilt}deg)`;
          const detail = smooth(6.2, 6.7, p);
          sharp.setOpacity(detail);
          city.setOpacity(detail);
          if (p > 4 && p < 7.8) {
            const { center, zoom } = viewAt(p);
            // setView() drops every tile on each call; these are the same
            // internals flyTo() uses to move per frame without flashing.
            map._moveStart(true, true);
            map._move(L.latLng(center), zoom);
            map._moveEnd(true);
          }
          last = p;
        }
        raf = requestAnimationFrame(tick);
      };
      tick();
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      map?.remove();
    };
  }, [progress]);

  return (
    <div ref={wrap} className="sat-map">
      <div ref={holder} className="sat-map-tiles" />
    </div>
  );
}
