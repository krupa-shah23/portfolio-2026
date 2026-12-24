// A small round picture for every stop of the journey, drawn in the site's own
// colours. Each one fills a 32 x 32 square that the sidebar crops to a circle.
const C = {
  ink: '#14122e',
  gold: '#ffb454',
  coral: '#ff7a6b',
  teal: '#3fd6b4',
  sky: '#93a5ff',
  cream: '#f8f1e2',
  plum: '#3c2468',
  blue: '#3b62d8',
  sea: '#0f5f66',
};

const PICTURES = [
  // A spiral galaxy.
  <>
    <path d="M0 0h32v32H0z" fill={C.ink}/>
    <path d="M18.7 14.8L19 15.1L19.2 15.5L19.3 16L19.2 16.6L19 17.2L18.5 18L17.8 18.7L16.9 19.4L15.8 20L14.5 20.6L13 21L11.5 21.1L9.9 21.1L8.4 20.7L7 20.1L5.9 19.1L5.1 17.7L4.8 16L5 14L5.9 11.8L7.5 9.4L9.8 7" fill="none" stroke={C.sky} strokeWidth="3.2" strokeLinecap="round"/>
    <path d="M13.3 17.2L13 16.9L12.8 16.5L12.7 16L12.8 15.4L13 14.8L13.5 14L14.2 13.3L15.1 12.6L16.2 12L17.5 11.4L19 11L20.5 10.9L22.1 10.9L23.6 11.3L25 11.9L26.1 12.9L26.9 14.3L27.2 16L27 18L26.1 20.2L24.5 22.6L22.2 25" fill="none" stroke={C.coral} strokeWidth="3.2" strokeLinecap="round"/>
    <circle cx="16" cy="16" r="4.4" fill={C.gold}/>
    <circle cx="16" cy="16" r="2.2" fill={C.cream}/>
    <circle cx="7" cy="7" r="0.7" fill={C.cream}/>
    <circle cx="25" cy="26" r="0.9" fill={C.cream}/>
    <circle cx="24" cy="5.5" r="0.7" fill={C.cream}/>
  </>,
  // The constellation Orion.
  <>
    <path d="M0 0h32v32H0z" fill={C.plum}/>
    <path d="M10 7 13.4 16.6 10.8 25.6M21.6 8.4 18.6 14.6 22 24.4M10 7l11.6 1.4M13.4 16.6l5.2-2M10.8 25.6 22 24.4" fill="none" stroke={C.sky} strokeWidth="1.1" strokeLinecap="round"/>
    <circle cx="10" cy="7" r="2.6" fill={C.coral}/>
    <circle cx="21.6" cy="8.4" r="1.8" fill={C.cream}/>
    <circle cx="13.4" cy="16.6" r="1.6" fill={C.cream}/>
    <circle cx="16" cy="15.6" r="1.6" fill={C.cream}/>
    <circle cx="18.6" cy="14.6" r="1.6" fill={C.cream}/>
    <circle cx="10.8" cy="25.6" r="1.7" fill={C.cream}/>
    <circle cx="22" cy="24.4" r="2.5" fill={C.sky}/>
    <circle cx="4.6" cy="15" r="0.7" fill={C.cream}/>
    <circle cx="27" cy="16.4" r="0.7" fill={C.cream}/>
    <circle cx="16.4" cy="28.6" r="0.7" fill={C.cream}/>
  </>,
  // The Sun and its planets.
  <>
    <path d="M0 0h32v32H0z" fill={C.ink}/>
    <circle cx="4" cy="16" r="14" fill="none" stroke={C.sky} strokeWidth="1" opacity=".6"/>
    <circle cx="4" cy="16" r="21.5" fill="none" stroke={C.sky} strokeWidth="1" opacity=".6"/>
    <circle cx="4" cy="16" r="8.4" fill={C.gold}/>
    <circle cx="4" cy="16" r="5" fill={C.cream}/>
    <circle cx="16.1" cy="9" r="2.6" fill={C.teal}/>
    <circle cx="22.6" cy="21" r="3.6" fill={C.coral}/>
    <path d="M16.8 23.6 28.4 18.4" stroke={C.cream} strokeWidth="1.5" strokeLinecap="round"/>
  </>,
  // The Moon going round Earth.
  <>
    <path d="M0 0h32v32H0z" fill={C.ink}/>
    <path d="M5.5 9.5A16 16 0 0 1 27.4 21.8" fill="none" stroke={C.sky} strokeWidth="1" strokeDasharray="1.6 2" strokeLinecap="round"/>
    <circle cx="12.4" cy="19.8" r="8" fill={C.blue}/>
    <path d="M7 14c3-2.4 6.6-.8 6 1.4s-3.4 1.4-3.6 3.4 2 2.4 1.4 4.2-2 1.4-3 .4-2.6-6-.8-9.4zM16 19.4c2-.8 4 .2 4.2 1.6s-1.8 3.8-3.2 3.6-2.2-4.6-1-5.2z" fill={C.teal}/>
    <circle cx="24" cy="10" r="4.2" fill={C.cream}/>
    <circle cx="22.8" cy="9" r="1" fill="#cfc4ac"/>
    <circle cx="25.2" cy="11.4" r="1.3" fill="#cfc4ac"/>
    <circle cx="27.5" cy="27" r="0.7" fill={C.cream}/>
    <circle cx="16" cy="4.5" r="0.7" fill={C.cream}/>
  </>,
  // Earth, with India marked.
  <>
    <path d="M0 0h32v32H0z" fill={C.ink}/>
    <circle cx="16" cy="16" r="13.2" fill={C.blue}/>
    <path d="M4 11.5C7 5 13 2.6 18 3c3 .3 4.6 1.6 7 3.6 1 1.6-.6 2.8-2.4 2.6-1.4 1.2.6 2.2 0 3.8-.8 1.8-2 4.6-3.2 6.4-1.2-1.6-1.8-4.4-3-6-1.6-.4-2.4 1.4-4 1-1-1.4-3-.8-3.8.6 1.8.6 2.8 2.6 1.8 4.8s-1.2 5-3 5.2C5.4 23 6 19.6 4.6 17.4 3.2 15.6 3.2 13.4 4 11.5z" fill={C.teal}/>
    <path d="M22.6 21.4c1.8-1 4.4-.4 4.6.8-.8 2-2.4 3.6-3.8 3.4s-2-3.4-.8-4.2z" fill={C.teal}/>
    <circle cx="18.8" cy="14.6" r="1.9" fill={C.gold}/>
  </>,
  // India, with Mumbai marked.
  <>
    <path d="M0 0h32v32H0z" fill={C.sea}/>
    <path d="M9.4 4.5L10.8 4.2L13 5.5L14.9 5.6L13.9 8L13.6 9.2L15.5 10L14.8 11.2L17.7 12.4L20.9 13.1L20.9 11.9L21.5 12.8L23.8 12.8L23.8 12L25.5 10.8L27.2 10.8L27.9 11.7L26.3 13L25.6 15.2L24.7 15.4L24.4 16.9L23.5 15.9L24 14.3L22.2 14L21.1 13.9L21.5 15.6L21.4 17.1L20 17.4L18.5 18.9L16.5 21.4L14.9 22.3L14.9 24.3L14.6 26.6L13.4 27.8L12.8 28.6L11.9 27L10.8 24.5L9.8 21.9L9.2 19.4L9.2 17.6L8.7 17.7L7.8 17.9L6.3 16.7L7.3 16.1L5.8 15.5L7.9 14.7L7 12.7L8.6 11.7L10.5 9.3L11.1 8.2L10.1 7.5L9.8 6.3z" fill={C.gold} stroke={C.gold} strokeWidth=".8" strokeLinejoin="round"/>
    <circle cx="9.9" cy="19.4" r="2" fill={C.ink}/>
  </>,
  // A hill fort in the Sahyadri.
  <>
    <path d="M0 0h32v32H0z" fill={C.coral}/>
    <circle cx="22.4" cy="10.4" r="4.6" fill={C.gold}/>
    <path d="M0 22 4.5 16.5l3 .5V14h1.6v1.4h1.7V14h1.6v1.4h1.7V14h1.6v3l3.3.5L25 24v8H0z" fill={C.plum}/>
    <path d="M11.6 14V7" stroke={C.cream} strokeWidth="1.1" strokeLinecap="round"/>
    <path d="M11.6 6.5l5.4 1.9-5.4 1.9z" fill={C.cream}/>
    <path d="M8 32c2-6 8-7 12-10.5 3-1.5 6 0 12 1V32zM0 26l8 6H0z" fill={C.ink}/>
  </>,
  // The Bandra-Worli Sea Link.
  <>
    <path d="M0 0h32v32H0z" fill={C.gold}/>
    <circle cx="24" cy="9" r="3.6" fill={C.cream}/>
    <path d="M0 22h32v10H0z" fill={C.sea}/>
    <path d="M14 5.5 2.5 21.5M14 8.5 6 21.5M14 11.5 9.5 21.5M14 5.5l11.5 16M14 8.5l8 13M14 11.5l4.5 10" fill="none" stroke={C.plum} strokeWidth=".9"/>
    <path d="M14 3.5v8M14 11 11.6 27M14 11l2.4 16" fill="none" stroke={C.plum} strokeWidth="2.2" strokeLinecap="round"/>
    <path d="M0 21.5h32" stroke={C.coral} strokeWidth="2.2"/>
    <path d="M3 27.5h5M20 26h7M9 30h9" stroke={C.teal} strokeWidth="1.3" strokeLinecap="round"/>
  </>,
  // The desk lamp.
  <>
    <path d="M0 0h32v32H0z" fill="#8c2f63"/>
    <path d="M9.5 13 4 24.5h17L15.5 13z" fill={C.gold} opacity=".55"/>
    <path d="M0 24h32v8H0z" fill={C.ink}/>
    <path d="M24 24V14.5L16.5 7" fill="none" stroke={C.cream} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx="24" cy="14.5" r="1.7" fill={C.coral}/>
    <path d="M12.5 5.5a6.5 6.5 0 0 1 6 8.5h-12a6.5 6.5 0 0 1 6-8.5z" fill={C.coral}/>
    <path d="M20.5 24a3.5 2.6 0 0 1 7 0z" fill={C.cream}/>
  </>,
  // The monitor the portfolio is on.
  <>
    <path d="M0 0h32v32H0z" fill="#4b3fb0"/>
    <rect x="5" y="7" width="22" height="15" rx="2" fill={C.ink} stroke={C.cream} strokeWidth="1.6"/>
    <path d="M14 22h4l1 4h-6z" fill={C.cream}/>
    <path d="M10.5 26.5h11" stroke={C.cream} strokeWidth="1.8" strokeLinecap="round"/>
    <circle cx="16" cy="14.5" r="3.7" fill={C.coral}/>
    <path d="M10.2 16.7 21.8 12.3" stroke={C.gold} strokeWidth="1.6" strokeLinecap="round"/>
  </>,
];

export const StageIcon = ({ stage }) => <svg viewBox="0 0 32 32" aria-hidden="true">{PICTURES[stage]}</svg>;

// The flame is a separate picture, so the graphics card can flicker it without
// the page having to redraw anything.
export const Rocket = ({ className = '' }) => (
  <div className={`rocket ${className}`} aria-hidden="true">
    <svg className="flame" viewBox="0 0 24 34"><path d="M8.5 23h7L12 34z" fill={C.gold} /></svg>
    <svg viewBox="0 0 24 34">
      <path d="M6.5 14 2 20.5V25l5.5-2.5zM17.5 14l4.5 6.5V25l-5.5-2.5z" fill={C.coral} />
      <path d="M12 0c5 4.5 6.5 9 6.5 13.5 0 4-1.2 7.5-2.5 10H8c-1.3-2.5-2.5-6-2.5-10C5.5 9 7 4.5 12 0z" fill={C.cream} />
      <path d="M12 0c2.7 2.4 4.4 4.9 5.4 7.5H6.6C7.6 4.9 9.3 2.4 12 0z" fill={C.coral} />
      <circle cx="12" cy="13.5" r="3" fill={C.blue} stroke={C.ink} strokeWidth="1.2" />
    </svg>
  </div>
);
