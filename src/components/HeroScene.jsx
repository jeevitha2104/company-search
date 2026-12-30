// Decoration behind the hero: turning marigolds, and the paperwork this site saves people from.

const PETALS = Array.from({ length: 16 }, (_, i) => i * 22.5);

const Marigold = ({ className }) => (
  <svg className={`marigold ${className}`} viewBox="-100 -100 200 200">
    <g className="ring-outer">{PETALS.map((turn) => <ellipse key={turn} cx="0" cy="-70" rx="19" ry="29" transform={`rotate(${turn})`} />)}<circle r="68" /></g>
    <g className="ring-inner">{PETALS.map((turn) => <ellipse key={turn} cx="0" cy="-42" rx="12" ry="21" transform={`rotate(${turn + 11})`} />)}<circle r="42" /></g>
  </svg>
);

export const HeroScene = () => (
  <div className="scene" aria-hidden="true">
    <Marigold className="one" />
    <Marigold className="two" />
    <Marigold className="three" />

    <svg className="prop certificate" viewBox="0 0 150 190">
      <rect x="4" y="4" width="142" height="182" rx="12" fill="#fff" />
      <rect x="22" y="26" width="76" height="11" rx="5.5" fill="#2b1f4d" />
      <g fill="#e9e2f3"><rect x="22" y="52" width="106" height="8" rx="4" /><rect x="22" y="70" width="94" height="8" rx="4" /><rect x="22" y="88" width="102" height="8" rx="4" /></g>
      <path d="m92 142-9 34 17-9 17 9-9-34z" fill="#c23a12" />
      <circle cx="100" cy="134" r="21" fill="#e5532a" /><path d="m91 134 7 7 12-13" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M22 158q9-14 17 0t17-3" fill="none" stroke="#0b6b5a" strokeWidth="4" strokeLinecap="round" />
    </svg>

    <svg className="prop files" viewBox="0 0 240 170">
      <rect x="18" y="126" width="204" height="40" rx="7" fill="#2b1f4d" /><rect x="38" y="138" width="62" height="16" rx="4" fill="#fff" />
      <rect x="34" y="84" width="190" height="40" rx="7" fill="#0b6b5a" /><rect x="54" y="96" width="62" height="16" rx="4" fill="#fff" />
      <rect x="10" y="42" width="196" height="40" rx="7" fill="#e5532a" /><rect x="30" y="54" width="62" height="16" rx="4" fill="#fff" />
      <g className="top-file"><rect x="40" y="4" width="170" height="36" rx="7" fill="#fff" /><rect x="58" y="15" width="62" height="14" rx="4" fill="#ffc145" /></g>
    </svg>

    <svg className="prop office" viewBox="0 0 240 190">
      <path d="M120 6 226 62H14z" fill="#e5532a" /><circle cx="120" cy="42" r="10" fill="#fff" />
      <rect x="22" y="62" width="196" height="16" fill="#2b1f4d" />
      <rect x="34" y="78" width="172" height="84" fill="#fff4db" />
      <g fill="#2b1f4d"><rect x="44" y="78" width="18" height="84" /><rect x="82" y="78" width="18" height="84" /><rect x="140" y="78" width="18" height="84" /><rect x="178" y="78" width="18" height="84" /></g>
      <path d="M107 162v-38a13 13 0 0 1 26 0v38z" fill="#0b6b5a" />
      <rect x="22" y="162" width="196" height="12" fill="#2b1f4d" /><rect x="8" y="174" width="224" height="14" rx="3" fill="#45337a" />
    </svg>

    <svg className="prop stamp" viewBox="0 0 150 170">
      <g className="mark-left" fill="none" stroke="#0b6b5a" strokeWidth="5"><rect x="17" y="124" width="116" height="38" rx="9" /><path d="m57 143 11 11 25-23" strokeLinecap="round" strokeLinejoin="round" strokeWidth="7" /></g>
      <g className="stamper"><circle cx="75" cy="24" r="21" fill="#2b1f4d" /><path d="M64 40h22l7 42H57z" fill="#2b1f4d" /><rect x="22" y="80" width="106" height="24" rx="7" fill="#45337a" /><rect x="28" y="104" width="94" height="9" rx="3" fill="#0b6b5a" /></g>
    </svg>
  </div>
);
