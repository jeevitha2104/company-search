import { useEffect, useRef } from 'react';

// Rings with a marker travelling round each, anchored in two corners and clear of the search box.
const RINGS = [18, 36, 54, 72, 90];

const Rings = ({ side }) => (
  <svg className={`orbit ${side}`} viewBox="-100 -100 200 200">
    {RINGS.map((r, i) => (
      <g key={r} className="ring">
        <circle className="track" r={r} />
        <g className="turn" style={{ '--from': `${i * 77 + (side === 'high' ? 130 : -35)}deg`, '--lap': `${18 + i * 11}s` }}>
          <circle className="marker" cx={r} r={i % 2 ? 2.2 : 1.6} />
        </g>
      </g>
    ))}
  </svg>
);

/** The home page leans a little towards the pointer. Styles decide whether it moves at all. */
export function Orbits() {
  const ref = useRef(null);
  useEffect(() => {
    const lean = ({ clientX, clientY }) => {
      ref.current.style.setProperty('--x', (clientX / window.innerWidth - 0.5).toFixed(3));
      ref.current.style.setProperty('--y', (clientY / window.innerHeight - 0.5).toFixed(3));
    };
    window.addEventListener('pointermove', lean, { passive: true });
    return () => window.removeEventListener('pointermove', lean);
  }, []);
  return (
    <div className="orbits" ref={ref} aria-hidden="true">
      <Rings side="low" />
      <Rings side="high" />
    </div>
  );
}
