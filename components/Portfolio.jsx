'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ABOUT, ACHIEVEMENTS, ARTICLES, CERTIFICATES, CONTACT, EDUCATION, EXPERIENCE, PROFILE, PROJECTS, SKILLS,
} from '@/lib/content';
import { loading } from '@/lib/loading';
import { LOGOS } from '@/lib/logos';
import { sound } from '@/lib/sound';
import BookShelf from './BookShelf';
import CountUp from './reactbits/CountUp';
import DecryptedText from './reactbits/DecryptedText';
import HoloCard from './reactbits/HoloCard';
import Lanyard, { preloadImages } from './reactbits/Lanyard';
import LogoLoop from './reactbits/LogoLoop';
import Magnet from './reactbits/Magnet';
import SpotlightCard from './reactbits/SpotlightCard';
import TiltedCard from './reactbits/TiltedCard';

const NAV = [['about', 'About'], ['skills', 'Skills'], ['experience', 'Experience'], ['projects', 'Projects'], ['contact', 'Contact']];

const ART = [
  ['#ff6b5e', '#ffb454', '#2b1230'],
  ['#22d8c8', '#5a7bff', '#0a2036'],
  ['#ffb454', '#c04cff', '#24103a'],
];

const LOGO_ITEMS = LOGOS.map(({ title, color, path }) => ({
  title,
  hoverColor: color,
  node: <svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d={path} /></svg>,
}));

const FEATURED = PROJECTS.filter((p) => p.featured);
const MORE = PROJECTS.filter((p) => !p.featured);

const BADGE = {
  frontImage: '/cards/badge-front.webp',
  backImage: '/cards/badge-back.webp',
  strapImage: '/cards/badge-strap.webp',
};

export default function Portfolio({ screenRef, active, onLeave }) {
  const scroller = useRef(null);
  const [full, setFull] = useState(false);
  const [section, setSection] = useState('');
  const [ready, setReady] = useState(false);
  const [visited, setVisited] = useState(false);
  const [narrow, setNarrow] = useState(false);

  // Fetched during the flight in, so the badge is never blank on arrival.
  useEffect(() => { loading.ready.then(() => preloadImages(Object.values(BADGE))); }, []);

  // The page comes in a part at a time (see .laid in portfolio.css), then the badge.
  useEffect(() => {
    const parts = [...scroller.current.children];
    const timer = setInterval(() => {
      if (parts.length) {
        parts.shift().classList.add('laid');
      } else {
        clearInterval(timer);
        setReady(true);
      }
    }, 100);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!active) return undefined;
    setVisited(true);
    // Lets arrow keys and space scroll the page straight away.
    scroller.current.focus({ preventScroll: true });
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      if (full) setFull(false);
      else onLeave();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, full, onLeave]);

  useEffect(() => {
    const root = scroller.current;
    const reveal = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add('seen')),
      { root, rootMargin: '0px 0px -12% 0px' },
    );
    root.querySelectorAll('.reveal').forEach((el) => reveal.observe(el));
    const onScroll = () => {
      const max = root.scrollHeight - root.clientHeight;
      root.parentElement.style.setProperty('--read', max > 0 ? root.scrollTop / max : 0);
      const at = root.scrollTop + root.clientHeight * 0.4;
      const passed = NAV.filter(([id]) => root.querySelector(`#${id}`).offsetTop <= at);
      setSection(passed.length ? passed[passed.length - 1][0] : '');
    };
    root.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      reveal.disconnect();
      root.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    const watch = new ResizeObserver(([entry]) => setNarrow(entry.contentRect.width <= 640));
    watch.observe(scroller.current);
    return () => watch.disconnect();
  }, []);

  const jump = (id) => (e) => {
    e.preventDefault();
    scroller.current.scrollTo({ top: id ? scroller.current.querySelector(`#${id}`).offsetTop - 44 : 0, behavior: 'smooth' });
  };

  const leave = () => {
    setFull(false);
    onLeave();
  };

  return (
    <div ref={screenRef} className="device" data-full={full} data-active={active} inert={!active}>
      <div className="browser">
        <button type="button" onClick={leave}>← Studio</button>
        <span className="browser-title">{PROFILE.name}</span>
        <button type="button" onClick={() => setFull((f) => !f)}>{full ? 'Exit full screen' : 'Full screen'}</button>
        <i className="read-bar" />
      </div>

      <div ref={scroller} className="page" data-scroll tabIndex={-1}>
        <nav className="page-nav">
          <a href="#top" className="page-logo" onClick={jump('')}>{PROFILE.name}</a>
          <div>
            {NAV.map(([id, label]) => (
              <a key={id} href={`#${id}`} className={section === id ? 'on' : ''} onClick={jump(id)}>{label}</a>
            ))}
          </div>
        </nav>

        <header className="hero">
          <div className="badge">
            {(ready || visited) && (
              <Lanyard
                {...BADGE}
                hold={!visited}
                cardColor="#14122e"
                strapColor="#ffb454"
                onFlip={() => sound.play('flip')}
                onGrab={() => sound.play('grab')}
                onRelease={(speed) => sound.play('swing', { force: Math.min(1, speed / 8) })}
                anchor={narrow ? 'center' : 'right'}
                size={narrow ? 0.7 : 0.66}
                strapLength={narrow ? 0.15 : 0.27}
              />
            )}
          </div>
          <h1 aria-label={PROFILE.name}>
            {[...PROFILE.name].map((ch, i) => (
              <span key={i} aria-hidden="true" className={visited ? 'in' : ''} style={{ '--i': i }}>{ch === ' ' ? '\u00a0' : ch}</span>
            ))}
          </h1>
          <p className="hero-role">
            {visited && <DecryptedText text={PROFILE.role} animateOn="view" sequential speed={45} />}
          </p>
          <p className="hero-tag">{PROFILE.tagline}</p>
          <div className="hero-cta">
            <Magnet padding={50} magnetStrength={4}>
              <a href="#projects" className="btn solid" onClick={jump('projects')}>See my projects</a>
            </Magnet>
            <Magnet padding={50} magnetStrength={4}>
              <a href="#contact" className="btn" onClick={jump('contact')}>Get in touch</a>
            </Magnet>
            <Magnet padding={30} magnetStrength={4}>
              <a className="btn" href={CONTACT.resume} download>Download resume</a>
            </Magnet>
          </div>
        </header>

        <section id="about" className="about">
          <div className="reveal">
            <h2>About me</h2>
            {ABOUT.text.map((t) => <p key={t}>{t}</p>)}
          </div>
          <dl className="reveal">
            {ABOUT.stats.map((s) => (
              <div key={s.label}>
                <dd>{visited ? <CountUp to={s.value} decimals={s.decimals ?? 0} /> : s.value}</dd>
                <dt>{s.label}</dt>
              </div>
            ))}
          </dl>
        </section>

        <section id="skills">
          <h2 className="reveal">What I work with</h2>
          <LogoLoop
            className="logos"
            logos={LOGO_ITEMS}
            speed={55}
            logoHeight={30}
            gap={44}
            labels="inline"
            ariaLabel="Technologies I use"
          />
          <div className="skills">
            {SKILLS.map((g) => (
              <SpotlightCard key={g.group} className="skill reveal" spotlightColor="#ffb454" intensity={0.22}>
                <h3>{g.group}</h3>
                <ul>{g.items.map((item) => <li key={item}>{item}</li>)}</ul>
              </SpotlightCard>
            ))}
          </div>
        </section>

        <section id="experience">
          <h2 className="reveal">Experience</h2>
          <Timeline items={EXPERIENCE} />
          <h2 className="reveal later">Education</h2>
          <Timeline items={EDUCATION} />
        </section>

        <section id="projects" className="work">
          <h2 className="reveal">Projects</h2>
          {FEATURED.map((p, i) => (
            <article className="feature reveal" key={p.name}>
              <div className="feature-art">{p.image ? <img src={p.image} alt={`${p.name} screenshot`} loading="lazy" /> : <MemoryGateArt />}</div>
              <div>
                <h3>{p.name}</h3>
                <p className="feature-kind">{p.kind}, {p.date}</p>
                <dl>
                  {p.metrics.map(([value, label]) => (
                    <div key={label}><dd>{value}</dd><dt>{label}</dt></div>
                  ))}
                </dl>
                <ul className="points">{p.points.map((t) => <li key={t}>{t}</li>)}</ul>
                <Tags items={p.tags} />
                <Links items={p.links} />
              </div>
            </article>
          ))}
          <h3 className="reveal more-title">More projects</h3>
          <p className="section-note reveal">Select a card to flip it over.</p>
          <div className="projects">
            {MORE.map((p, i) => <ProjectCard key={p.name} project={p} index={i} />)}
          </div>
        </section>

        <section id="achievements">
          <h2 className="reveal">Achievements</h2>
          <div className="wins">
            {ACHIEVEMENTS.map((a) => (
              <div className="reveal" key={a.title}>
                <h3>{a.title}</h3>
                <p>{a.desc}</p>
              </div>
            ))}
          </div>
          <h2 className="reveal later">Certificates</h2>
          <div className="certs">
            {CERTIFICATES.map((c, i) => (
              <article className="reveal" key={c.title}>
                <WhenNear className="cert-card" onPointerEnter={() => sound.play('shimmer', { index: i })}>
                  <HoloCard image={c.image} preset={c.foil} width={290} radius={16} intensity={0.7} />
                </WhenNear>
                <div>
                  <h3>{c.title}</h3>
                  <p>{c.desc}</p>
                  {c.href && <Links items={[{ label: 'View certificate', href: c.href }]} />}
                </div>
              </article>
            ))}
          </div>
          <h2 className="reveal later">Writing</h2>
          <p className="section-note reveal">Four articles on how computers find patterns in data. Pick a book to open it.</p>
          <BookShelf books={ARTICLES} />
        </section>

        <section id="contact" className="contact">
          <h2 className="reveal">Let’s build something together</h2>
          <p className="reveal">Have a project in mind, or just want to say hi? My inbox is open.</p>
          <div className="hero-cta reveal">
            <Magnet padding={30} magnetStrength={4}><a className="btn solid" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></Magnet>
            <Magnet padding={30} magnetStrength={4}>
              <a className="btn" href={CONTACT.resume} download>Download resume</a>
            </Magnet>
            {CONTACT.links.map((l) => (
              <Magnet key={l.label} padding={30} magnetStrength={4}>
                <a className="btn" href={l.href} target="_blank" rel="noreferrer">{l.label}</a>
              </Magnet>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function Tags({ items }) {
  return <ul className="tags">{items.map((t) => <li key={t}>{t}</li>)}</ul>;
}

// GitHub mark: github.com/logos. Used only to link to GitHub.
const GITHUB_MARK = 'M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z';

function LinkIcon({ href }) {
  const github = href.startsWith('https://github.com/');
  return (
    <svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true">
      {github
        ? <path fill="currentColor" d={GITHUB_MARK} />
        : <path fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" d="M6.5 3H3v10h10V9.5M9.5 3H13v3.5M13 3 7.5 8.5" />}
    </svg>
  );
}

function Links({ items, tabIndex, iconOnly = false }) {
  if (!items?.length) return null;
  return (
    <p className={iconOnly ? 'links icons' : 'links'}>
      {items.map((l) => (
        <a key={l.href} href={l.href} target="_blank" rel="noreferrer" tabIndex={tabIndex} aria-label={iconOnly ? l.label : undefined} title={iconOnly ? l.label : undefined} onClick={(e) => e.stopPropagation()}>
          <LinkIcon href={l.href} />
          {!iconOnly && l.label}
        </a>
      ))}
    </p>
  );
}

function Timeline({ items }) {
  return (
    <ol className="journey">
      {items.map((e) => (
        <li className="reveal" key={e.title + e.org}>
          <time>{e.date}</time>
          <div>
            <h3>{e.title}</h3>
            <p className="org">{e.org}</p>
            <ul className="points">{e.points.map((t) => <li key={t}>{t}</li>)}</ul>
            <Links items={e.links} />
          </div>
        </li>
      ))}
    </ol>
  );
}

function ProjectCard({ project: p, index }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <div className="reveal">
      <TiltedCard
        containerHeight="340px"
        imageHeight="340px"
        imageWidth="100%"
        altText={p.name}
        captionText={p.name}
        showTooltip={false}
        rotateAmplitude={9}
        radius={18}
        flipped={flipped}
        onFlip={setFlipped}
        backContent={(
          <div className="project-back">
            <h3>{p.name}</h3>
            <p>{p.desc}</p>
            <Tags items={p.tags} />
            <Links items={p.links} tabIndex={flipped ? 0 : -1} />
          </div>
        )}
      >
        {p.image
          ? <img className="project-shot" src={p.image} alt="" loading="lazy" draggable={false} />
          : <ProjectArt colors={ART[(index + 2) % ART.length]} seed={index + 2} />}
        <div className="project-front">
          <h3>{p.name}</h3>
          <span>{p.kind}</span>
        </div>
        {p.links && <div className="project-links"><Links items={p.links} tabIndex={flipped ? -1 : 0} iconOnly /></div>}
      </TiltedCard>
    </div>
  );
}

// Each holographic card has its own WebGL canvas, so make it only when needed.
function WhenNear({ children, ...props }) {
  const ref = useRef(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setNear(true);
      watch.disconnect();
    }, { root: ref.current.closest('.page'), rootMargin: '500px 0px' });
    watch.observe(ref.current);
    return () => watch.disconnect();
  }, []);
  return <div ref={ref} {...props}>{near && children}</div>;
}

// AAMCF has no interface to photograph, so show what the gate does.
function MemoryGateArt() {
  return (
    <svg viewBox="0 0 400 250" role="img" aria-label="Conversation turns pass through a DistilBERT gate, which stores some in memory and skips the rest">
      <rect width="400" height="250" fill="#0a1f33" />
      <g fill="none" stroke="#3f6f9c" strokeWidth="2">
        {[55, 100, 145, 190].map((y) => <path key={y} d={`M108 ${y} C140 ${y} 140 125 162 125`} />)}
        <path d="M242 125 C268 125 266 75 290 75" stroke="#35d6b4" strokeWidth="3" />
        <path d="M242 125 C268 125 266 180 290 180" strokeDasharray="5 6" />
      </g>
      {[[55, 74], [100, 58], [145, 80], [190, 50]].map(([y, w], i) => (
        <rect key={y} x={108 - w} y={y - 13} width={w} height="26" rx="13" fill={i % 2 ? '#27496b' : '#5b8cff'} />
      ))}
      <rect x="162" y="85" width="80" height="80" rx="16" fill="#ffb454" />
      <g fontFamily="inherit" fontSize="13" fontWeight="600" textAnchor="middle">
        <text x="202" y="121" fill="#1d1205">DistilBERT</text>
        <text x="202" y="139" fill="#1d1205">gate</text>
        <rect x="290" y="50" width="88" height="50" rx="12" fill="#35d6b4" />
        <text x="334" y="80" fill="#04231c">Store</text>
        <rect x="290" y="155" width="88" height="50" rx="12" fill="none" stroke="#3f6f9c" strokeWidth="2" strokeDasharray="5 6" />
        <text x="334" y="185" fill="#a9c1da">Skip</text>
        <text x="68" y="232" fill="#a9c1da">Conversation</text>
        <text x="334" y="232" fill="#a9c1da">Agent memory</text>
      </g>
    </svg>
  );
}

function ProjectArt({ colors: [a, b, bg], seed }) {
  const id = `art-${seed}`;
  const cx = 95 + ((seed * 67) % 130);
  const cy = 70 + ((seed * 41) % 50);
  return (
    <svg className="art" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id={id} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor={b} />
          <stop offset="1" stopColor={a} />
        </radialGradient>
      </defs>
      <rect width="320" height="200" fill={bg} />
      {[1, 2, 3, 4, 5].map((i) => (
        <ellipse key={i} cx={cx} cy={cy} rx={42 + i * 27} ry={(42 + i * 27) * 0.38} fill="none" stroke={b}
          strokeOpacity={0.6 - i * 0.09} transform={`rotate(${-18 + seed * 23} ${cx} ${cy})`} />
      ))}
      <circle cx={cx} cy={cy} r="34" fill={`url(#${id})`} />
      <circle cx={cx + 74} cy={cy - 26} r="7" fill={b} />
    </svg>
  );
}
