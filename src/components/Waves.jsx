// Three slow waves that carry the home page down into the paper below. Each repeats every 1440 units.
const WAVES = [
  { y: 60, lift: 46 },
  { y: 92, lift: -36 },
  { y: 122, lift: 28 },
];

const path = ({ y, lift }) =>
  `M0 ${y} q180 ${-lift} 360 0 t360 0 t360 0 t360 0 t360 0 t360 0 t360 0 t360 0 V160 H0 Z`;

export const Waves = () => (
  <div className="waves" aria-hidden="true">
    {WAVES.map((wave) => (
      <svg key={wave.y} viewBox="0 0 2880 160" preserveAspectRatio="none"><path d={path(wave)} /></svg>
    ))}
  </div>
);
