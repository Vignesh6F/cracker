import { Sparkles } from 'lucide-react';

function Burst({ x, y, scale = 1, color = '#d8a64c', accent = '#b23a48', seed = 1 }) {
  const rays = Array.from({ length: 18 }).map((_, index) => {
    const angle = (Math.PI * 2 * index) / 18 + seed * 0.2;
    const inner = 12 * scale;
    const outer = (index % 3 === 0 ? 68 : index % 2 ? 46 : 58) * scale;
    return {
      x1: x + Math.cos(angle) * inner,
      y1: y + Math.sin(angle) * inner,
      x2: x + Math.cos(angle) * outer,
      y2: y + Math.sin(angle) * outer,
      dot: index % 4 === 0,
      stroke: index % 3 === 0 ? accent : color,
    };
  });
  return (
    <g className="animate-twinkle" style={{ animationDelay: `${seed * 0.6}s` }}>
      <circle cx={x} cy={y} r={54 * scale} fill={color} opacity="0.12" filter="url(#heroBlur)" />
      {rays.map((ray, index) => (
        <g key={index}>
          <line
            x1={ray.x1}
            y1={ray.y1}
            x2={ray.x2}
            y2={ray.y2}
            stroke={ray.stroke}
            strokeWidth={index % 4 === 0 ? 1.8 : 1}
            strokeLinecap="round"
            opacity={0.55 + (index % 3) * 0.12}
          />
          {ray.dot && <circle cx={ray.x2} cy={ray.y2} r={2} fill="#f0d79b" opacity="0.9" />}
        </g>
      ))}
    </g>
  );
}

export default function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[540px] lg:max-w-[600px]">
      <div className="relative aspect-[10/11] w-full">
        <svg viewBox="0 0 560 620" className="h-full w-full" role="img" aria-label="A brass diya glowing beneath a festive arch with fireworks">
          <defs>
            <radialGradient id="heroGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0" stopColor="#f0d79b" stopOpacity="0.55" />
              <stop offset="0.55" stopColor="#d8a64c" stopOpacity="0.17" />
              <stop offset="1" stopColor="#d8a64c" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="heroBrass" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#f5e2b0" />
              <stop offset="0.4" stopColor="#d8a64c" />
              <stop offset="1" stopColor="#8c5f22" />
            </linearGradient>
            <linearGradient id="heroFlame" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0" stopColor="#c97b4a" />
              <stop offset="0.45" stopColor="#d8a64c" />
              <stop offset="1" stopColor="#fdf4d8" />
            </linearGradient>
            <filter id="heroBlur" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="16" />
            </filter>
            <pattern id="heroDots" width="28" height="28" patternUnits="userSpaceOnUse">
              <circle cx="1.4" cy="1.4" r="1.1" fill="#d8a64c" opacity="0.3" />
            </pattern>
          </defs>

          <rect width="560" height="620" fill="url(#heroDots)" opacity="0.35" />
          <circle cx="280" cy="315" r="248" fill="url(#heroGlow)" />

          <path
            d="M92 578V286c0-118 84-202 188-202s188 84 188 202v292"
            fill="none"
            stroke="#d8a64c"
            strokeOpacity="0.36"
            strokeWidth="1.6"
          />
          <path
            d="M116 578V290c0-106 73-180 164-180s164 74 164 180v288"
            fill="none"
            stroke="#d8a64c"
            strokeOpacity="0.18"
            strokeWidth="1"
            strokeDasharray="2 9"
          />

          <g fill="#f0d79b">
            {[
              [96, 330], [98, 390], [104, 450], [116, 510],
              [464, 330], [462, 390], [456, 450], [444, 510],
            ].map(([cx, cy], index) => (
              <circle key={index} cx={cx} cy={cy} r={index % 2 ? 1.8 : 2.6} opacity={0.35 + (index % 3) * 0.18} />
            ))}
          </g>

          <Burst x={128} y={170} scale={1} seed={1} />
          <Burst x={442} y={132} scale={0.82} seed={2} color="#e8c982" accent="#c97b4a" />
          <Burst x={452} y={306} scale={0.5} seed={3} color="#c97b4a" accent="#d8a64c" />

          <g fontFamily="Georgia, serif" fill="#f0d79b" opacity="0.7">
            <path d="M280 118v10M280 190v10M224 154h10M326 154h10" stroke="#d8a64c" strokeWidth="1" opacity="0.5" />
          </g>

          <g transform="translate(280 470)">
            <ellipse cx="0" cy="96" rx="120" ry="18" fill="#02060f" opacity="0.4" />
            <ellipse cx="0" cy="76" rx="104" ry="20" fill="#8c5f22" opacity="0.35" />
            <path
              d="M-94 6 C-80 62 -44 84 0 84 C44 84 80 62 94 6 Z"
              fill="url(#heroBrass)"
            />
            <path
              d="M-94 6 C-80 18 -44 24 0 24 C44 24 80 18 94 6 C80 0 44 -4 0 -4 C-44 -4 -80 0 -94 6 Z"
              fill="#f0d79b"
              opacity="0.5"
            />
            <ellipse cx="0" cy="4" rx="82" ry="13" fill="#2b1a0e" opacity="0.55" />
            <path d="M0 6V-14" stroke="#2b1a0e" strokeWidth="3.2" strokeLinecap="round" />

            <circle cx="0" cy="-50" r="62" fill="url(#heroGlow)" filter="url(#heroBlur)" />
            <path
              d="M0 -122 C 24 -90 32 -62 21 -40 C 12 -22 -12 -22 -21 -40 C -32 -62 -24 -90 0 -122Z"
              fill="url(#heroFlame)"
            />
            <path
              d="M0 -94 C 12 -76 17 -57 11 -43 C 5 -31 -5 -31 -11 -43 C -17 -57 -12 -76 0 -94Z"
              fill="#fff6dd"
              opacity="0.92"
            />
            <g className="animate-twinkle">
              <circle cx="-46" cy="-58" r="2.2" fill="#f5e2b0" />
              <circle cx="40" cy="-38" r="1.7" fill="#f0d79b" />
              <circle cx="-24" cy="-108" r="1.5" fill="#f5e2b0" />
              <circle cx="26" cy="-96" r="2" fill="#f0d79b" />
            </g>

            <path d="M-66 48 Q0 72 66 48" stroke="#f0d79b" strokeWidth="1.6" fill="none" opacity="0.55" />
            <path d="M-42 64 Q0 80 42 64" stroke="#f0d79b" strokeWidth="1" fill="none" opacity="0.35" />
            <path d="M-18 78 Q0 84 18 78" stroke="#f0d79b" strokeWidth="1" fill="none" opacity="0.3" />
          </g>

          <g opacity="0.5" fill="#d8a64c">
            <circle cx="146" cy="530" r="2" />
            <circle cx="178" cy="556" r="1.4" />
            <circle cx="412" cy="536" r="1.8" />
            <circle cx="390" cy="568" r="1.2" />
            <circle cx="436" cy="560" r="2.2" />
          </g>

          <g stroke="#d8a64c" strokeOpacity="0.22" strokeWidth="1" fill="none">
            <path d="M150 592h260" strokeLinecap="round" />
            <path d="M186 602h188" strokeLinecap="round" />
          </g>
        </svg>

        <div className="absolute left-0 top-8 hidden animate-float items-center gap-3 rounded-2xl border border-cream-100/15 bg-ink-950/60 px-4 py-3 backdrop-blur-md sm:flex">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-gold-500/15 text-gold-300">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-gold-300">
              Handpicked
            </p>
            <p className="font-display text-sm text-cream-50">Diwali 2026 edit</p>
            <p className="text-[10px] text-cream-200/50">8 curated collections</p>
          </div>
        </div>

        <div className="absolute right-1 top-6 rounded-full border border-gold-500/40 bg-gold-500 px-4 py-2 text-center shadow-gold sm:right-4 sm:top-16">
          <p className="text-[8px] font-extrabold uppercase tracking-[0.16em] text-ink-950/70">
            Festive prices
          </p>
          <p className="font-display text-lg font-bold leading-none text-ink-950">Up to 34% off</p>
        </div>

        <div className="absolute bottom-4 left-1 hidden w-[205px] animate-float-slow items-center gap-3 rounded-2xl border border-ink-900/10 bg-cream-50 p-3 shadow-lift sm:flex">
          <img
            src="/products/golden-rain-fountain.svg"
            alt=""
            className="h-14 w-14 shrink-0 rounded-xl border border-gold-500/20 object-cover"
          />
          <div className="min-w-0">
            <p className="text-[8px] font-extrabold uppercase tracking-[0.16em] text-gold-700">
              Bestseller
            </p>
            <p className="truncate text-xs font-bold text-ink-900">Golden Rain Fountain</p>
            <p className="text-[11px] font-extrabold text-ink-900">
              ₹369 <span className="font-medium text-ink-400 line-through">₹520</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
