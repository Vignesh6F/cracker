/**
 * Generates the product artwork used across the storefront.
 * Run: node scripts/generate-art.mjs
 * Artwork is deterministic, self-contained SVG so the catalogue never depends
 * on third-party image hosting.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, '../public/products');
mkdirSync(OUT, { recursive: true });

const NAVY = '#0b1730';
const NAVY_2 = '#1e2f4f';
const MAROON = '#4a0e1e';
const MAROON_2 = '#6e1a33';
const GOLD = '#d8a64c';
const GOLD_LIGHT = '#f0d79b';
const CREAM = '#faf4e6';
const RUBY = '#b23a48';
const COPPER = '#c97b4a';

function mulberry32(seed) {
  return function random() {
    // eslint-disable-next-line no-param-reassign
    seed |= 0;
    // eslint-disable-next-line no-param-reassign
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const starPath = (cx, cy, r) => {
  let d = '';
  for (let i = 0; i < 8; i += 1) {
    const angle = (Math.PI / 4) * i - Math.PI / 2;
    const radius = i % 2 === 0 ? r : r * 0.3;
    const x = cx + radius * Math.cos(angle);
    const y = cy + radius * Math.sin(angle);
    d += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return `${d}Z`;
};

function sprinkles(seed, accent) {
  const rand = mulberry32(seed);
  let out = '';
  for (let i = 0; i < 32; i += 1) {
    const x = 45 + rand() * 710;
    const y = 55 + rand() * 640;
    const r = 0.9 + rand() * 2.2;
    const fill = i % 4 === 0 ? accent : '#0b1730';
    out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="${fill}" opacity="${(0.07 + rand() * 0.16).toFixed(2)}"/>`;
  }
  for (let i = 0; i < 7; i += 1) {
    const x = 70 + rand() * 660;
    const y = 70 + rand() * 590;
    const r = 4 + rand() * 6;
    out += `<path d="${starPath(x, y, r)}" fill="${i % 2 ? accent : GOLD}" opacity="${(0.22 + rand() * 0.3).toFixed(2)}"/>`;
  }
  return out;
}

function frame({ label, seed, accent, accentSoft, art }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" role="img" aria-label="${label}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fdfaf3"/>
      <stop offset="0.55" stop-color="#f7eeda"/>
      <stop offset="1" stop-color="#eddcbc"/>
    </linearGradient>
    <radialGradient id="halo" cx="50%" cy="45%" r="55%">
      <stop offset="0" stop-color="${accentSoft}" stop-opacity="0.75"/>
      <stop offset="0.6" stop-color="${accentSoft}" stop-opacity="0.22"/>
      <stop offset="1" stop-color="${accentSoft}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="accentGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="${accent}" stop-opacity="0.85"/>
      <stop offset="1" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${GOLD_LIGHT}"/>
      <stop offset="0.5" stop-color="${GOLD}"/>
      <stop offset="1" stop-color="#9a6b25"/>
    </linearGradient>
    <linearGradient id="goldSoft" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${GOLD_LIGHT}"/>
      <stop offset="1" stop-color="${accent}"/>
    </linearGradient>
    <linearGradient id="navy" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${NAVY_2}"/>
      <stop offset="1" stop-color="${NAVY}"/>
    </linearGradient>
    <linearGradient id="maroon" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${MAROON_2}"/>
      <stop offset="1" stop-color="${MAROON}"/>
    </linearGradient>
    <linearGradient id="flame" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stop-color="${COPPER}"/>
      <stop offset="0.55" stop-color="${GOLD}"/>
      <stop offset="1" stop-color="${GOLD_LIGHT}"/>
    </linearGradient>
    <filter id="softBlur" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="16"/>
    </filter>
    <filter id="tinyBlur" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="5"/>
    </filter>
  </defs>

  <rect width="800" height="800" fill="url(#bg)"/>
  <circle cx="400" cy="365" r="310" fill="url(#halo)"/>

  <g fill="none" stroke="${NAVY}" stroke-opacity="0.07">
    <circle cx="400" cy="365" r="296" stroke-width="1.5"/>
    <circle cx="400" cy="365" r="264" stroke-width="1"/>
  </g>
  <circle cx="400" cy="365" r="232" fill="none" stroke="${GOLD}" stroke-opacity="0.28" stroke-width="1" stroke-dasharray="2 11"/>
  <g fill="none" stroke="${GOLD}" stroke-opacity="0.22">
    <path d="M66 66h64M66 66v64" stroke-width="2" stroke-linecap="round"/>
    <path d="M734 66h-64M734 66v64" stroke-width="2" stroke-linecap="round"/>
    <path d="M66 734h64M66 734v-64" stroke-width="2" stroke-linecap="round"/>
    <path d="M734 734h-64M734 734v-64" stroke-width="2" stroke-linecap="round"/>
  </g>
  ${sprinkles(seed, accent)}
  ${art}
  <text x="400" y="742" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="14" letter-spacing="9" fill="${NAVY}" opacity="0.34">AGNIYA</text>
  <text x="400" y="764" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="8" letter-spacing="4.5" fill="${NAVY}" opacity="0.26">FESTIVE CRACKERS</text>
</svg>`;
}

function plume({ cx = 400, baseY = 520, spread = 240, height = 290, count = 17, accent, accent2 }) {
  let out = `<circle cx="${cx}" cy="${baseY - 26}" r="54" fill="url(#accentGlow)" opacity="0.6" filter="url(#softBlur)"/>`;
  for (let i = 0; i < count; i += 1) {
    const t = i / (count - 1) - 0.5;
    const endX = cx + t * spread * 2 + Math.sin(i * 1.8) * 8;
    const endY = baseY - height + Math.abs(t) * height * 0.6 + (i % 2 ? 14 : -8);
    const ctrlX = cx + t * spread * 0.55;
    const ctrlY = baseY - height * 0.52;
    const stroke = i % 2 ? accent : accent2;
    out += `<path d="M${cx} ${baseY} Q ${ctrlX} ${ctrlY} ${endX} ${endY}" fill="none" stroke="${stroke}" stroke-width="${i % 5 === 0 ? 3 : 2}" stroke-linecap="round" opacity="${0.45 + (i % 3) * 0.16}"/>`;
    out += `<circle cx="${endX.toFixed(1)}" cy="${endY.toFixed(1)}" r="${i % 4 === 0 ? 3.4 : 2.1}" fill="${i % 3 ? accent : accent2}" opacity="0.9"/>`;
    if (i % 4 === 0) out += `<path d="${starPath(endX, endY, 6)}" fill="${GOLD_LIGHT}" opacity="0.85"/>`;
  }
  return out;
}

function flowerPot({ accent, accent2, twin = false }) {
  const pot = (cx, scale = 1) => `
    <g transform="translate(${cx} 0) scale(${scale}) translate(${-400} 0)">
      <ellipse cx="400" cy="655" rx="138" ry="22" fill="${NAVY}" opacity="0.1"/>
      <path d="M334 532 H466 L444 646 Q441 661 426 661 H374 Q359 661 356 646 Z" fill="url(#maroon)"/>
      <path d="M334 532 H466 L460 566 H340 Z" fill="${MAROON_2}" opacity="0.55"/>
      <rect x="322" y="514" width="156" height="24" rx="11" fill="url(#gold)"/>
      <rect x="348" y="586" width="104" height="2" rx="1" fill="${GOLD}" opacity="0.55"/>
      <path d="M400 566 l17 15 -17 15 -17 -15 Z" fill="${GOLD}" opacity="0.8"/>
      <path d="M362 606 q38 16 76 0" fill="none" stroke="${GOLD}" stroke-width="2" opacity="0.5"/>
    </g>`;

  const leftPot = pot(400, 1);
  const twinLeft = pot(296, 0.68);
  const twinRight = pot(504, 0.68);
  const leftPlume = plume({ cx: twin ? 296 : 400, baseY: twin ? 400 : 520, spread: twin ? 128 : 210, height: twin ? 190 : 280, count: twin ? 13 : 17, accent, accent2 });
  const rightPlume = twin
    ? plume({ cx: 504, baseY: 400, spread: 128, height: 200, count: 13, accent: accent2, accent2: accent })
    : '';
  return `${twin ? twinLeft + twinRight : leftPot}
    ${leftPlume}${rightPlume}
    <path d="${starPath(228, 210, 11)}" fill="${GOLD}" opacity="0.65"/>
    <path d="${starPath(576, 250, 8)}" fill="${accent}" opacity="0.6"/>
    <circle cx="596" cy="196" r="3" fill="${accent}" opacity="0.7"/>`;
}

function sparklers({ accent, accent2, twin = false }) {
  const stick = (x1, y1, x2, y2, hue) => {
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    return `
      <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#3b3126" stroke-width="7" stroke-linecap="round"/>
      <line x1="${x1}" y1="${y1}" x2="${mx}" y2="${my}" stroke="${GOLD}" stroke-width="3" stroke-linecap="round" opacity="0.7"/>
      <circle cx="${x2}" cy="${y2}" r="34" fill="url(#accentGlow)" filter="url(#tinyBlur)"/>
      <circle cx="${x2}" cy="${y2}" r="7" fill="${GOLD_LIGHT}"/>
      ${Array.from({ length: 22 })
        .map((_, i) => {
          const angle = (Math.PI * 2 * i) / 22 + 0.15;
          const len = 26 + (i % 5) * 16;
          const sx = x2 + Math.cos(angle) * 12;
          const sy = y2 + Math.sin(angle) * 12;
          const ex = x2 + Math.cos(angle) * len;
          const ey = y2 + Math.sin(angle) * len;
          const stroke = i % 3 === 0 ? hue : GOLD;
          return `<line x1="${sx.toFixed(1)}" y1="${sy.toFixed(1)}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="${stroke}" stroke-width="${i % 6 === 0 ? 2.4 : 1.4}" stroke-linecap="round" opacity="${0.5 + (i % 3) * 0.15}"/>
            ${i % 4 === 0 ? `<circle cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="2.6" fill="${GOLD_LIGHT}" opacity="0.9"/>` : ''}`;
        })
        .join('')}`;
  };

  if (!twin) {
    return `${stick(250, 660, 500, 290, accent)}
      <path d="${starPath(220, 250, 9)}" fill="${accent2}" opacity="0.55"/>
      <path d="${starPath(600, 560, 7)}" fill="${GOLD}" opacity="0.5"/>
      <circle cx="608" cy="300" r="4" fill="${accent}" opacity="0.6"/>
      <circle cx="190" cy="470" r="3" fill="${GOLD}" opacity="0.6"/>`;
  }

  return `${stick(220, 640, 560, 320, accent)}
    ${stick(580, 660, 250, 300, accent2)}
    <path d="${starPath(660, 250, 9)}" fill="${GOLD}" opacity="0.5"/>`;
}

function chakkar({ accent, accent2, deluxe = false }) {
  const cx = 400;
  const cy = 385;
  let spiral = '';
  const turns = 3.4;
  const points = 160;
  for (let i = 0; i <= points; i += 1) {
    const t = i / points;
    const angle = t * Math.PI * 2 * turns;
    const radius = 18 + t * 150;
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius;
    spiral += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
  }

  const spokes = Array.from({ length: deluxe ? 28 : 20 })
    .map((_, i) => {
      const angle = (Math.PI * 2 * i) / (deluxe ? 28 : 20);
      const x1 = cx + Math.cos(angle) * 158;
      const y1 = cy + Math.sin(angle) * 158;
      const x2 = cx + Math.cos(angle) * 188;
      const y2 = cy + Math.sin(angle) * 188;
      const dotX = cx + Math.cos(angle) * 205;
      const dotY = cy + Math.sin(angle) * 205;
      return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${i % 2 ? accent : accent2}" stroke-width="3" stroke-linecap="round" opacity="0.75"/>
        <circle cx="${dotX.toFixed(1)}" cy="${dotY.toFixed(1)}" r="${i % 3 === 0 ? 4.2 : 2.6}" fill="${i % 2 ? GOLD : accent}" opacity="0.85"/>`;
    })
    .join('');

  return `
    <ellipse cx="400" cy="635" rx="190" ry="24" fill="${NAVY}" opacity="0.08"/>
    <circle cx="${cx}" cy="${cy}" r="218" fill="url(#accentGlow)" opacity="0.35" filter="url(#softBlur)"/>
    <circle cx="${cx}" cy="${cy}" r="190" fill="none" stroke="${NAVY}" stroke-width="2" stroke-opacity="0.22"/>
    <circle cx="${cx}" cy="${cy}" r="176" fill="none" stroke="${GOLD}" stroke-width="1" stroke-opacity="0.5" stroke-dasharray="4 8"/>
    ${spokes}
    <path d="${spiral}" fill="none" stroke="url(#maroon)" stroke-width="${deluxe ? 11 : 9}" stroke-linecap="round"/>
    <path d="${spiral}" fill="none" stroke="url(#gold)" stroke-width="2" stroke-linecap="round" opacity="0.55"/>
    <circle cx="${cx}" cy="${cy}" r="20" fill="url(#gold)"/>
    <circle cx="${cx}" cy="${cy}" r="8" fill="${CREAM}"/>
    ${deluxe ? `<circle cx="${cx}" cy="${cy}" r="146" fill="none" stroke="${accent2}" stroke-width="2" opacity="0.4"/>` : ''}
    <path d="${starPath(166, 214, 9)}" fill="${accent}" opacity="0.55"/>
    <path d="${starPath(642, 540, 7)}" fill="${GOLD}" opacity="0.5"/>`;
}

function rocket({ accent, accent2, pack = false }) {
  const single = (offsetX = 0, scale = 1, tilt = -14) => `
    <g transform="translate(${offsetX} 0) scale(${scale}) rotate(${tilt} 400 420)">
      <ellipse cx="400" cy="690" rx="120" ry="20" fill="${NAVY}" opacity="0.1"/>
      <path d="M400 140 C455 205 470 265 470 330 L470 500 Q470 525 445 525 H355 Q330 525 330 500 L330 330 C330 265 345 205 400 140 Z" fill="url(#navy)"/>
      <path d="M400 140 C455 205 470 265 470 330 L470 360 H330 L330 330 C330 265 345 205 400 140 Z" fill="url(#maroon)"/>
      <path d="M400 140 C420 166 435 190 445 214 L355 214 C365 190 380 166 400 140 Z" fill="url(#gold)" opacity="0.9"/>
      <rect x="330" y="356" width="140" height="10" fill="${GOLD}" opacity="0.7"/>
      <circle cx="400" cy="420" r="30" fill="${CREAM}" stroke="url(#gold)" stroke-width="6"/>
      <circle cx="400" cy="420" r="16" fill="${accent}" opacity="0.75"/>
      <path d="M330 450 L286 520 Q330 512 336 490 Z" fill="url(#maroon)"/>
      <path d="M470 450 L514 520 Q470 512 464 490 Z" fill="url(#maroon)"/>
      <path d="M330 450 L286 520 Q330 512 336 490 Z" fill="none" stroke="${GOLD}" stroke-width="2" opacity="0.5"/>
      <path d="M470 450 L514 520 Q470 512 464 490 Z" fill="none" stroke="${GOLD}" stroke-width="2" opacity="0.5"/>
      <path d="M372 528 Q400 646 428 528 Z" fill="url(#flame)" opacity="0.95"/>
      <path d="M386 528 Q400 596 414 528 Z" fill="${GOLD_LIGHT}"/>
      ${Array.from({ length: 14 })
        .map((_, i) => {
          const x = 400 + (i % 2 ? 1 : -1) * (20 + i * 5);
          const y = 560 + i * 9;
          return `<circle cx="${x}" cy="${y}" r="${2 + (i % 3)}" fill="${i % 2 ? accent : GOLD}" opacity="${0.75 - i * 0.04}"/>`;
        })
        .join('')}
    </g>`;

  if (!pack) {
    return `${single()}
      <path d="M170 610 Q 250 520 300 470" fill="none" stroke="${GOLD}" stroke-width="2" stroke-dasharray="3 9" opacity="0.55"/>
      <path d="${starPath(612, 240, 9)}" fill="${accent}" opacity="0.55"/>
      <circle cx="620" cy="510" r="4" fill="${GOLD}" opacity="0.6"/>`;
  }

  return `${single(-95, 0.62, -20)}
    ${single(85, 0.72, -8)}
    ${single(0, 0.9, -14)}
    <path d="${starPath(630, 220, 8)}" fill="${GOLD}" opacity="0.55"/>
    <path d="${starPath(180, 250, 7)}" fill="${accent}" opacity="0.5"/>`;
}

function fountain({ accent, accent2, tall = false, fan = false }) {
  const baseY = tall ? 555 : 560;
  return `
    <ellipse cx="400" cy="682" rx="${fan ? 170 : 135}" ry="22" fill="${NAVY}" opacity="0.1"/>
    ${plume({
      cx: 400,
      baseY,
      spread: fan ? 260 : tall ? 140 : 190,
      height: fan ? 300 : tall ? 340 : 270,
      count: fan ? 19 : 15,
      accent,
      accent2,
    })}
    <path d="M348 568 H452 L436 660 Q434 672 421 672 H379 Q366 672 364 660 Z" fill="url(#navy)"/>
    <path d="M348 568 H452 L447 596 H353 Z" fill="${GOLD}" opacity="0.85"/>
    <rect x="340" y="556" width="120" height="18" rx="9" fill="url(#gold)"/>
    <path d="M380 616 h40" stroke="${GOLD}" stroke-width="2" opacity="0.5"/>
    <circle cx="${fan ? 214 : 246}" cy="${fan ? 330 : 300}" r="3.4" fill="${accent}" opacity="0.7"/>
    <circle cx="${fan ? 588 : 556}" cy="${fan ? 350 : 320}" r="3" fill="${GOLD}" opacity="0.7"/>
    <path d="${starPath(190, 500, 6)}" fill="${GOLD}" opacity="0.4"/>`;
}

function fancy({ accent, accent2, peony = false }) {
  const cx = 400;
  const cy = 380;
  const rays = Array.from({ length: peony ? 34 : 28 })
    .map((_, i) => {
      const angle = (Math.PI * 2 * i) / (peony ? 34 : 28) + 0.08;
      const inner = peony ? 96 : 80;
      const outer = (i % 2 ? 200 : 240) - (i % 5) * 8;
      const x1 = cx + Math.cos(angle) * inner;
      const y1 = cy + Math.sin(angle) * inner;
      const x2 = cx + Math.cos(angle) * outer;
      const y2 = cy + Math.sin(angle) * outer;
      return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${i % 3 === 0 ? accent2 : accent}" stroke-width="${i % 4 === 0 ? 3 : 1.6}" stroke-linecap="round" opacity="0.7"/>
        <circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="${i % 3 === 0 ? 4 : 2.3}" fill="${i % 2 ? GOLD_LIGHT : accent}" opacity="0.9"/>`;
    })
    .join('');

  const petals = Array.from({ length: 12 })
    .map((_, i) => {
      const angle = (360 / 12) * i;
      return `<ellipse cx="${cx}" cy="${cy - 66}" rx="26" ry="62" fill="none" stroke="${i % 2 ? accent : GOLD}" stroke-width="2.4" opacity="0.5" transform="rotate(${angle} ${cx} ${cy})"/>`;
    })
    .join('');

  return `
    <circle cx="${cx}" cy="${cy}" r="255" fill="url(#accentGlow)" opacity="0.4" filter="url(#softBlur)"/>
    <circle cx="${cx}" cy="${cy}" r="86" fill="url(#gold)" opacity="0.16"/>
    <circle cx="${cx}" cy="${cy}" r="62" fill="none" stroke="${accent}" stroke-width="2" opacity="0.5" stroke-dasharray="3 7"/>
    ${petals}
    ${rays}
    <circle cx="${cx}" cy="${cy}" r="30" fill="url(#gold)"/>
    <circle cx="${cx}" cy="${cy}" r="14" fill="${CREAM}"/>
    <circle cx="${cx}" cy="${cy}" r="6" fill="${accent2}"/>
    <path d="${starPath(168, 220, 10)}" fill="${GOLD}" opacity="0.6"/>
    <path d="${starPath(636, 560, 8)}" fill="${accent}" opacity="0.55"/>
    <path d="${starPath(600, 200, 6)}" fill="${accent2}" opacity="0.45"/>`;
}

function giftBox({ accent, accent2, grand = false }) {
  return `
    <ellipse cx="400" cy="668" rx="200" ry="26" fill="${NAVY}" opacity="0.1"/>
    <circle cx="400" cy="440" r="250" fill="url(#accentGlow)" opacity="0.25" filter="url(#softBlur)"/>
    <rect x="252" y="420" width="296" height="216" rx="16" fill="url(#navy)"/>
    <rect x="232" y="372" width="336" height="70" rx="14" fill="url(#maroon)"/>
    <rect x="232" y="372" width="336" height="12" rx="6" fill="${GOLD}" opacity="0.45"/>
    <rect x="378" y="372" width="44" height="264" fill="url(#gold)"/>
    <rect x="378" y="372" width="44" height="264" fill="${GOLD_LIGHT}" opacity="0.18"/>
    <rect x="252" y="512" width="296" height="26" fill="${GOLD}" opacity="0.45"/>
    <rect x="252" y="512" width="296" height="4" fill="${GOLD_LIGHT}" opacity="0.7"/>
    ${grand ? `<path d="M296 618 h208" stroke="${GOLD}" stroke-width="2" opacity="0.6"/><path d="M330 632 h140" stroke="${GOLD}" stroke-width="1" opacity="0.4"/>` : ''}
    <g transform="translate(400 372)">
      <path d="M-6 0 C -74 -8 -112 -70 -54 -88 C -12 -100 4 -44 0 -2 Z" fill="url(#gold)" opacity="0.92"/>
      <path d="M6 0 C 74 -8 112 -70 54 -88 C 12 -100 -4 -44 0 -2 Z" fill="url(#gold)" opacity="0.92"/>
      <path d="M-4 0 C -44 -4 -66 -40 -34 -50 C -10 -57 -2 -22 0 -2 Z" fill="${accent}" opacity="0.38"/>
      <path d="M4 0 C 44 -4 66 -40 34 -50 C 10 -57 2 -22 0 -2 Z" fill="${accent}" opacity="0.38"/>
      <circle cx="0" cy="0" r="18" fill="${GOLD}" stroke="${GOLD_LIGHT}" stroke-width="3"/>
      <circle cx="0" cy="0" r="8" fill="${MAROON}"/>
      <path d="M-14 22 q-26 44 -40 62 M14 22 q26 44 40 62" stroke="${GOLD}" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.75"/>
    </g>
    <g opacity="0.65">
      <path d="${starPath(220, 300, 8)}" fill="${GOLD}"/>
      <path d="${starPath(590, 320, 10)}" fill="${accent}"/>
      <path d="${starPath(620, 170, 6)}" fill="${GOLD}"/>
      <path d="${starPath(170, 480, 6)}" fill="${accent2}"/>
      <circle cx="185" cy="365" r="3" fill="${GOLD}"/>
      <circle cx="610" cy="470" r="3.4" fill="${accent}"/>
    </g>
    ${grand ? `<path d="M270 404 h260" stroke="${GOLD_LIGHT}" stroke-width="1" opacity="0.5"/>` : ''}`;
}

function familyPack({ accent, accent2 }) {
  const burstRays = Array.from({ length: 26 })
    .map((_, i) => {
      const angle = (Math.PI * 2 * i) / 26;
      const inner = 54;
      const outer = i % 3 === 0 ? 175 : 120;
      const cx = 400;
      const cy = 232;
      return `<line x1="${cx + Math.cos(angle) * inner}" y1="${cy + Math.sin(angle) * inner}" x2="${cx + Math.cos(angle) * outer}" y2="${cy + Math.sin(angle) * outer}" stroke="${i % 2 ? accent : GOLD}" stroke-width="${i % 4 === 0 ? 2.6 : 1.5}" stroke-linecap="round" opacity="0.7"/>
        <circle cx="${cx + Math.cos(angle) * outer}" cy="${cy + Math.sin(angle) * outer}" r="${i % 4 === 0 ? 3.4 : 2}" fill="${i % 3 ? GOLD_LIGHT : accent}" opacity="0.85"/>`;
    })
    .join('');

  return `
    <circle cx="400" cy="225" r="190" fill="url(#accentGlow)" opacity="0.35" filter="url(#softBlur)"/>
    ${burstRays}
    <circle cx="400" cy="232" r="46" fill="url(#gold)" opacity="0.4"/>
    <path d="${starPath(400, 232, 24)}" fill="${GOLD_LIGHT}"/>

    <ellipse cx="400" cy="676" rx="215" ry="24" fill="${NAVY}" opacity="0.1"/>

    <g>
      <rect x="238" y="470" width="324" height="190" rx="14" fill="url(#navy)"/>
      <rect x="238" y="470" width="324" height="22" rx="10" fill="${GOLD}" opacity="0.55"/>
      <rect x="300" y="470" width="200" height="190" fill="none" stroke="${GOLD}" stroke-width="2" opacity="0.35"/>
      <rect x="238" y="536" width="324" height="32" fill="${GOLD}" opacity="0.28"/>
      <rect x="238" y="536" width="324" height="3" fill="${GOLD_LIGHT}" opacity="0.6"/>
      <rect x="360" y="510" width="80" height="34" rx="8" fill="${CREAM}" opacity="0.92"/>
      <text x="400" y="532" text-anchor="middle" font-family="Georgia, serif" font-size="14" letter-spacing="3" fill="${NAVY}">FAMILY</text>
      <g transform="translate(300 615)" opacity="0.8">
        <circle r="18" fill="none" stroke="${GOLD}" stroke-width="2"/>
        <path d="M0 -10 L4 0 L0 10 L-4 0 Z" fill="${GOLD}"/>
      </g>
      <g transform="translate(500 615)" opacity="0.8">
        <path d="${starPath(0, 0, 16)}" fill="${accent}"/>
      </g>
      <g transform="translate(400 617)" opacity="0.8">
        <path d="M-16 8 Q0 -12 16 8" fill="none" stroke="${GOLD}" stroke-width="2"/>
      </g>
    </g>

    <g transform="translate(196 520)">
      <ellipse cx="0" cy="104" rx="52" ry="9" fill="${NAVY}" opacity="0.1"/>
      <path d="M-38 0 Q0 -168 38 0" fill="none" stroke="${accent}" stroke-width="2.4" opacity="0.65"/>
      <path d="M-52 20 Q0 -200 52 20" fill="none" stroke="${GOLD}" stroke-width="2" opacity="0.55"/>
      <circle cx="0" cy="-160" r="4" fill="${GOLD_LIGHT}"/>
      <path d="M-30 26 H30 L22 94 Q21 102 13 102 H-13 Q-21 102 -22 94 Z" fill="url(#maroon)"/>
      <rect x="-36" y="18" width="72" height="12" rx="6" fill="url(#gold)"/>
    </g>

    <g transform="translate(612 540)">
      <line x1="0" y1="88" x2="-26" y2="-58" stroke="#3b3126" stroke-width="6" stroke-linecap="round"/>
      <circle cx="-26" cy="-58" r="24" fill="url(#accentGlow)" filter="url(#tinyBlur)"/>
      <circle cx="-26" cy="-58" r="5" fill="${GOLD_LIGHT}"/>
      ${Array.from({ length: 14 })
        .map((_, i) => {
          const angle = (Math.PI * 2 * i) / 14;
          return `<line x1="${-26 + Math.cos(angle) * 8}" y1="${-58 + Math.sin(angle) * 8}" x2="${-26 + Math.cos(angle) * (26 + (i % 3) * 8)}" y2="${-58 + Math.sin(angle) * (26 + (i % 3) * 8)}" stroke="${i % 3 === 0 ? accent2 : GOLD}" stroke-width="1.6" stroke-linecap="round" opacity="0.8"/>`;
        })
        .join('')}
    </g>

    <path d="M220 420 q -40 -30 -22 -66 q 34 14 30 66 Z" fill="${accent}" opacity="0.35"/>
    <path d="${starPath(650, 390, 7)}" fill="${GOLD}" opacity="0.55"/>`;
}

const catalogue = [
  { slug: 'golden-bloom-flower-pot', label: 'Golden Bloom Flower Pot', kind: 'pot', accent: GOLD, accentSoft: '#f2dda9', seed: 11 },
  { slug: 'twin-bloom-deluxe-pot', label: 'Twin Bloom Deluxe Pot', kind: 'pot', accent: GOLD, accentSoft: '#f2dda9', seed: 12, twin: true },
  { slug: 'electric-sparklers-7cm', label: 'Electric Sparklers', kind: 'sparkler', accent: GOLD, accentSoft: '#f9efd6', seed: 21 },
  { slug: 'colour-sparklers-15cm', label: 'Colour Sparklers', kind: 'sparkler', accent: COPPER, accentSoft: '#f6dcc4', seed: 22, twin: true, accent2: RUBY },
  { slug: 'classic-whirling-chakkar', label: 'Classic Whirling Chakkar', kind: 'chakkar', accent: GOLD, accentSoft: '#f2dda9', seed: 31, accent2: MAROON_2 },
  { slug: 'colour-wheel-deluxe', label: 'Colour Wheel Deluxe', kind: 'chakkar', accent: RUBY, accentSoft: '#f3cfd3', seed: 32, accent2: GOLD, deluxe: true },
  { slug: 'silver-streak-rocket', label: 'Silver Streak Rocket', kind: 'rocket', accent: GOLD, accentSoft: '#eceff7', seed: 41 },
  { slug: 'sky-whisper-rocket-pack', label: 'Sky Whisper Rocket Pack', kind: 'rocket', accent: COPPER, accentSoft: '#f6ddc9', seed: 42, pack: true, accent2: RUBY },
  { slug: 'golden-rain-fountain', label: 'Golden Rain Fountain', kind: 'fountain', accent: GOLD, accentSoft: '#f4e3b8', seed: 51 },
  { slug: 'peacock-plume-fountain', label: 'Peacock Plume Fountain', kind: 'fountain', accent: '#8fae8a', accentSoft: '#dbe7d4', seed: 52, fan: true, accent2: GOLD },
  { slug: 'ruby-peony-fancy-cracker', label: 'Ruby Peony Fancy Cracker', kind: 'fancy', accent: RUBY, accentSoft: '#f2cdd1', seed: 61, peony: true, accent2: MAROON_2 },
  { slug: 'starfall-fancy-assortment', label: 'Starfall Fancy Assortment', kind: 'fancy', accent: GOLD, accentSoft: '#f2dda9', seed: 62, accent2: RUBY },
  { slug: 'diwali-glow-gift-box', label: 'Diwali Glow Gift Box', kind: 'gift', accent: GOLD, accentSoft: '#f2dda9', seed: 71, accent2: MAROON },
  { slug: 'celebration-treasure-box', label: 'Celebration Treasure Box', kind: 'gift', accent: RUBY, accentSoft: '#f2cdd1', seed: 72, grand: true, accent2: GOLD },
  { slug: 'family-joy-celebration-pack', label: 'Family Joy Celebration Pack', kind: 'family', accent: GOLD, accentSoft: '#f2dda9', seed: 81, accent2: RUBY },
  { slug: 'grand-festive-family-pack', label: 'Grand Festive Family Pack', kind: 'family', accent: RUBY, accentSoft: '#f2cdd1', seed: 82, accent2: GOLD },
];

function renderArt(item) {
  switch (item.kind) {
    case 'pot':
      return flowerPot({ accent: item.accent, accent2: item.accent2 || COPPER, twin: item.twin });
    case 'sparkler':
      return sparklers({ accent: item.accent, accent2: item.accent2 || RUBY, twin: item.twin });
    case 'chakkar':
      return chakkar({ accent: item.accent, accent2: item.accent2 || GOLD, deluxe: item.deluxe });
    case 'rocket':
      return rocket({ accent: item.accent, accent2: item.accent2 || GOLD, pack: item.pack });
    case 'fountain':
      return fountain({ accent: item.accent, accent2: item.accent2 || COPPER, tall: item.tall, fan: item.fan });
    case 'fancy':
      return fancy({ accent: item.accent, accent2: item.accent2 || GOLD, peony: item.peony });
    case 'gift':
      return giftBox({ accent: item.accent, accent2: item.accent2 || RUBY, grand: item.grand });
    case 'family':
      return familyPack({ accent: item.accent, accent2: item.accent2 || RUBY });
    default:
      return '';
  }
}

for (const item of catalogue) {
  const svg = frame({
    label: item.label,
    seed: item.seed,
    accent: item.accent,
    accentSoft: item.accentSoft,
    art: renderArt(item),
  });
  writeFileSync(resolve(OUT, `${item.slug}.svg`), svg);
}

writeFileSync(
  resolve(OUT, 'placeholder.svg'),
  frame({
    label: 'Agniya festive crackers',
    seed: 99,
    accent: GOLD,
    accentSoft: '#f2dda9',
    art: `<circle cx="400" cy="380" r="150" fill="url(#accentGlow)" opacity="0.4" filter="url(#softBlur)"/>
      <path d="${starPath(400, 355, 110)}" fill="url(#gold)" opacity="0.45"/>
      <path d="${starPath(400, 355, 70)}" fill="${CREAM}" opacity="0.9"/>
      <path d="${starPath(400, 355, 26)}" fill="${MAROON}"/>`,
  })
);

console.log(`Generated ${catalogue.length + 1} SVG artworks in ${OUT}`);
