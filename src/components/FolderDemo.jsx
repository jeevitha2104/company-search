import { useEffect, useState } from 'react';
import { EXAMPLES } from '../lib/examples.js';
import { StatusBadge } from './Status.jsx';

const TURN = 4800;
const prefersStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A folder that hands over the right company for each kind of imperfect search. */
export function FolderDemo({ onTry }) {
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(() => !prefersStill());
  const [held, setHeld] = useState(false); // Paused while someone points at it or tabs into it.

  useEffect(() => {
    if (!playing || held) return undefined;
    const timer = setTimeout(() => setCurrent((current + 1) % EXAMPLES.length), TURN);
    return () => clearTimeout(timer);
  }, [current, playing, held]);

  const { query, name, detail } = EXAMPLES[current];
  const [before, fixed, after] = name;
  return (
    <section
      className="folder"
      aria-label="Example searches"
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <div className="folder-back" aria-hidden="true" />
      <button type="button" className="folder-card" key={current} onClick={() => onTry(query)}>
        <span className="typed">You type <span className="typed-text" style={{ '--letters': query.length }}>{query}</span></span>
        <span className="answer">
          <strong>{before}{fixed && <mark>{fixed}</mark>}{after}</strong>
          <span className="answer-facts"><StatusBadge status="Active" /> <span>{detail}</span></span>
        </span>
        <span className="visually-hidden">Try this search</span>
      </button>
      <div className="folder-front">
        <div className="folder-labels">
          {EXAMPLES.map(({ label }, i) => (
            <button key={label} type="button" aria-pressed={i === current} onClick={() => { setCurrent(i); setPlaying(false); }}>
              {label}
            </button>
          ))}
        </div>
        <button type="button" className="play" onClick={() => setPlaying(!playing)}>
          <svg viewBox="0 0 16 16" aria-hidden="true">{playing ? <path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" /> : <path d="m4 2 10 6-10 6z" />}</svg>
          <span className="visually-hidden">{playing ? 'Pause examples' : 'Play examples'}</span>
        </button>
      </div>
    </section>
  );
}
