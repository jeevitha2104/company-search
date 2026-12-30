// Thin line icons, all drawn on one grid so they sit together.
const Icon = ({ children, className = 'icon' }) => (
  <svg className={className} viewBox="0 0 16 16" aria-hidden="true">{children}</svg>
);

export const CopyIcon = () => <Icon><rect x="5.25" y="5.25" width="8" height="8" rx="1.75" /><path d="M10.75 3.25v-.5a1 1 0 0 0-1-1h-6a2 2 0 0 0-2 2v6a1 1 0 0 0 1 1h.5" /></Icon>;
export const CheckIcon = () => <Icon><path d="m3 8.5 3.2 3.2L13 4.8" /></Icon>;
export const DownloadIcon = () => <Icon><path d="M8 2.25v8M4.75 7.25 8 10.5l3.25-3.25M2.75 13.25h10.5" /></Icon>;
export const TwinIcon = () => <Icon><circle cx="6" cy="8" r="4" /><circle cx="10" cy="8" r="4" /></Icon>;
export const PinIcon = () => <Icon><path d="M8 14s4.5-4.1 4.5-7.6a4.5 4.5 0 0 0-9 0C3.5 9.9 8 14 8 14Z" /><circle cx="8" cy="6.5" r="1.5" /></Icon>;

const SHAPES = {
  Active: <path d="m5.2 8.2 2 2 3.6-4" />,
  'Strike Off': <path d="m5.7 5.7 4.6 4.6M10.3 5.7l-4.6 4.6" />,
  'Under Liquidation': <path d="M8 4.8V8l2.2 1.4" />,
  Amalgamated: <path d="M5 5l3 3-3 3M8 8h3.5" />,
};
export const StatusShape = ({ status, className }) => <Icon className={className}><circle className="disc" cx="8" cy="8" r="7.5" />{SHAPES[status]}</Icon>;
export const FilterIcon = () => <Icon><path d="M2.5 4.5h11M4.5 8h7M6.5 11.5h3" /></Icon>;
export const CloseIcon = () => <Icon className="icon close"><path d="m4.5 4.5 7 7M11.5 4.5l-7 7" /></Icon>;
