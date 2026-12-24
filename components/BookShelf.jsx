'use client';

import { useState } from 'react';
import { sound } from '@/lib/sound';

// Each book has its own cloth colour, height and thickness, like a real shelf.
const BINDINGS = [
  { '--cloth': '#ffb454', '--tall': 1.5, '--thick': '21cqw' },
  { '--cloth': '#ff7a6b', '--tall': 1.42, '--thick': '18cqw' },
  { '--cloth': '#3fd6b4', '--tall': 1.54, '--thick': '19.5cqw' },
  { '--cloth': '#93a5ff', '--tall': 1.46, '--thick': '23cqw' },
];

// A mouse or the keyboard opens a book and then follows its link. On a touch
// screen the first tap opens it and the second follows the link.
export default function BookShelf({ books }) {
  const [open, setOpen] = useState(null);
  const show = (i) => {
    if (i === open) return;
    setOpen(i);
    if (i !== null) sound.play('page', { index: i });
  };

  return (
    <ul className="shelf">
      {books.map((b, i) => {
        const [title, subtitle] = b.title.split(': ');
        const Diagram = DIAGRAMS[b.diagram];
        return (
          <li className="reveal" key={b.title} data-open={open === i} style={{ '--i': i }}>
            <a
              className="book"
              href={b.href}
              target="_blank"
              rel="noreferrer"
              style={BINDINGS[i % BINDINGS.length]}
              onPointerEnter={(e) => e.pointerType !== 'touch' && show(i)}
              onPointerLeave={(e) => e.pointerType !== 'touch' && show(null)}
              onFocus={(e) => e.target.matches(':focus-visible') && show(i)}
              onBlur={() => open === i && show(null)}
              onClick={(e) => {
                if (e.nativeEvent.pointerType !== 'touch' || open === i) return;
                e.preventDefault();
                show(i);
              }}
            >
              <div className="book-body">
                <div className="book-back" />
                <div className="book-spine" aria-hidden="true">{b.short}</div>
                <div className="book-edge" />
                <div className="book-page">
                  <Diagram />
                  <p>{b.desc}</p>
                  <span className="book-link">Read on Medium</span>
                </div>
                <div className="book-leaf" aria-hidden="true">
                  <div className="book-title-page"><strong>{title}</strong><span>{subtitle}</span></div>
                </div>
                <div className="book-cover">
                  <div className="book-front">
                    <Diagram />
                    <h3>{title}</h3>
                    <p>{subtitle}</p>
                  </div>
                  <div className="book-inside" />
                </div>
              </div>
            </a>
          </li>
        );
      })}
    </ul>
  );
}

// The drawings show the idea behind each article. On the page inside they are
// drawn one step at a time, in the order the algorithm works.
const Step = ({ n, children }) => <g className="step" style={{ '--n': n }}>{children}</g>;
const Drawing = ({ children }) => <svg className="drawing" viewBox="0 0 120 84" aria-hidden="true">{children}</svg>;

// Baskets holding both items support the rule "one leads to the other".
const BASKETS = ['ab', 'abc', 'c', 'ab', 'ac'];
function Associations() {
  return (
    <Drawing>
      {BASKETS.map((items, i) => {
        const x = 3 + i * 23.5;
        const both = items.includes('a') && items.includes('b');
        return (
          <g key={i}>
            <path className="line" d={`M${x} 20h20l-3 17h-14z M${x + 4} 20a6 9 0 0 1 12 0`} />
            {items.includes('a') && <circle className="mark" cx={x + 7} cy="26" r="3" />}
            {items.includes('b') && <circle className="solid" cx={x + 13.5} cy="26" r="3" />}
            {items.includes('c') && <circle className="line" cx={x + 10} cy="32" r="2" />}
            {both && <Step n={1 + i * 0.6}><path className="line heavy" d={`M${x + 4} 44h12`} /></Step>}
          </g>
        );
      })}
      <Step n={4}>
        <circle className="mark" cx="34" cy="66" r="9" />
        <path className="line heavy" d="M50 66h20m-6-6 6 6-6 6" />
        <circle className="solid" cx="86" cy="66" r="9" />
      </Step>
    </Drawing>
  );
}

// Only frequent items are combined, level by level. D is rare, so it is dropped.
function Apriori() {
  const box = (x, y, t, w = 24) => (
    <g key={t}><rect className="mark" x={x - w / 2} y={y - 7} width={w} height="14" rx="7" /><text x={x} y={y + 3}>{t}</text></g>
  );
  return (
    <Drawing>
      {[['A', 18], ['B', 46], ['C', 74]].map(([t, x]) => box(x, 74, t, 18))}
      <Step n={1}><circle className="line dashed" cx="104" cy="74" r="8" /><text x="104" y="77">D</text><path className="line" d="M95 83l18-18" /></Step>
      <Step n={2}>
        <path className="line" d="M18 67 18 49M46 67 18 49M18 67 46 49M74 67 46 49M46 67 74 49M74 67 74 49" />
        {box(18, 42, 'AB')}{box(46, 42, 'AC')}{box(74, 42, 'BC')}
      </Step>
      <Step n={3.4}><path className="line" d="M18 35 46 17M46 35 46 17M74 35 46 17" />{box(46, 10, 'ABC', 32)}</Step>
    </Drawing>
  );
}

// Each item keeps a list of the baskets it is in; the overlap is the answer.
const LISTS = [['A', 12, [1, 2, 4, 5]], ['B', 46, [2, 3, 5]], ['A∩B', 92, [2, 5]]];
function Eclat() {
  return (
    <Drawing>
      <path className="line heavy" d="M74 45h9m-9 5h9" />
      {LISTS.map(([name, x, ids], c) => (
        <g key={name}>
          <text x={x + 9} y="9">{name}</text>
          {[1, 2, 3, 4, 5].map((id, r) => {
            const y = 14 + r * 14;
            const cell = <><rect className={[2, 5].includes(id) ? 'mark' : 'line'} x={x} y={y} width="18" height="11" rx="2" /><text x={x + 9} y={y + 8.6}>{id}</text></>;
            if (!ids.includes(id)) return <rect className="line faint" key={id} x={x} y={y} width="18" height="11" rx="2" />;
            return c === 2 ? <Step key={id} n={2 + r * 0.5}>{cell}</Step> : <Step key={id} n={c * 0.8 + r * 0.15}>{cell}</Step>;
          })}
        </g>
      ))}
    </Drawing>
  );
}

// Baskets that start the same way share a branch, so counts grow up the tree.
const NODES = [['A', 42, 30, 10, 4, 1], ['B', 92, 30, 6.5, 1, 1.4], ['B', 26, 54, 9, 3, 2], ['C', 66, 54, 6.5, 1, 2.4], ['C', 26, 76, 7.5, 2, 3]];
function FpTree() {
  const branch = { 1: 'M60 9 42 30', 1.4: 'M60 9 92 30', 2: 'M42 30 26 54', 2.4: 'M42 30 66 54', 3: 'M26 54 26 76' };
  return (
    <Drawing>
      {NODES.map(([,,,,, n]) => <Step key={n} n={n}><path className="line" d={branch[n]} /></Step>)}
      <circle className="solid" cx="60" cy="9" r="5" />
      {NODES.map(([t, x, y, r, count, n]) => (
        <Step key={n} n={n}>
          <circle className="mark" cx={x} cy={y} r={r} /><text x={x} y={y + 3}>{t}</text>
          <text x={x + r + 6} y={y + 3}>{count}</text>
        </Step>
      ))}
    </Drawing>
  );
}

const DIAGRAMS = { associations: Associations, apriori: Apriori, eclat: Eclat, fpgrowth: FpTree };
