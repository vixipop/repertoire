/**
 * Two hand-drawn tarot cards for /thebirthday, in the card's own ink and paper:
 * The Moon (XVIII — the party is on the 18th) and The Star (XVII).
 * Plain SVG, drawn on a 140 × 240 card.
 */

const INK = "#3b2415";
const PAPER = "#efe2c4";
const GOLD = "#c9a24a";
const WINE = "#7a2630";
const WATER = "#5f7f86";

/** An n-pointed star centred on (cx, cy), as a polygon's points. */
function star(cx: number, cy: number, outer: number, inner: number, n = 8) {
  const pts: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? inner : outer;
    const a = (Math.PI * i) / n - Math.PI / 2;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(" ");
}

/** Gentle waves across the card, from y downwards. */
function waves(y: number, rows: number) {
  return Array.from({ length: rows }, (_, i) => {
    const yy = y + i * 7;
    return `M14 ${yy} q7 -4 14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0`;
  });
}

function Frame({ numeral, title, font, children }: { numeral: string; title: string; font: string; children: React.ReactNode }) {
  return (
    <>
      <rect x="1.5" y="1.5" width="137" height="237" rx="7" fill={PAPER} stroke={INK} strokeWidth="2" />
      <rect x="8" y="8" width="124" height="224" rx="3" fill="none" stroke={INK} strokeWidth="0.8" />
      <text x="70" y="27" textAnchor="middle" fontFamily={font} fontSize="13" fill={INK} letterSpacing="1.5">
        {numeral}
      </text>
      {children}
      <line x1="22" y1="211" x2="118" y2="211" stroke={INK} strokeWidth="0.6" />
      <text x="70" y="226" textAnchor="middle" fontFamily={font} fontSize="12.5" fill={INK} letterSpacing="1.8">
        {title}
      </text>
    </>
  );
}

export function MoonCard({ font, className, ...rest }: { font: string; className?: string; "data-edit"?: string }) {
  const rays = Array.from({ length: 24 }, (_, i) => {
    const a = (Math.PI * 2 * i) / 24;
    const r1 = 37;
    const r2 = i % 2 ? 43 : 49;
    return { x1: 70 + r1 * Math.cos(a), y1: 88 + r1 * Math.sin(a), x2: 70 + r2 * Math.cos(a), y2: 88 + r2 * Math.sin(a) };
  });
  const drops = [
    [28, 150], [44, 142], [96, 142], [112, 150], [36, 160], [104, 160], [70, 146],
  ];
  return (
    <svg className={className} viewBox="0 0 140 240" aria-hidden="true" {...rest}>
      <Frame numeral="XVIII" title="THE MOON" font={font}>
        {rays.map((r, i) => (
          <line key={i} {...r} stroke={GOLD} strokeWidth="1.4" strokeLinecap="round" />
        ))}
        <circle cx="70" cy="88" r="34" fill="#f6ecc9" stroke={INK} strokeWidth="1.2" />
        {/* the crescent, with a sleeping face in profile */}
        <path d="M78 58 a34 34 0 1 0 0 60 a27 27 0 1 1 0 -60z" fill={GOLD} opacity="0.55" />
        <path d="M60 80 q4 3 8 0" fill="none" stroke={INK} strokeWidth="1.1" strokeLinecap="round" />
        <path d="M57 92 q3 3 2 6" fill="none" stroke={INK} strokeWidth="1" strokeLinecap="round" />
        <path d="M58 104 q5 3 10 0" fill="none" stroke={INK} strokeWidth="1" strokeLinecap="round" />
        {drops.map(([x, y], i) => (
          <path key={i} d={`M${x} ${y - 5} q3 4 0 7 q-3 -3 0 -7z`} fill={WINE} />
        ))}
        {/* the two towers */}
        {[18, 104].map((x) => (
          <g key={x} fill={PAPER} stroke={INK} strokeWidth="1">
            <path d={`M${x} 196 v-26 h3 v-4 h4 v4 h4 v-4 h4 v4 h3 v26z`} />
            <rect x={x + 7} y="178" width="4" height="6" rx="2" fill={INK} />
          </g>
        ))}
        {/* the path, and the pool */}
        <path d="M70 168 q-10 10 0 18 q10 8 -2 14" fill="none" stroke={INK} strokeWidth="0.8" strokeDasharray="2 2" />
        {waves(196, 2).map((d, i) => (
          <path key={i} d={d} fill="none" stroke={WATER} strokeWidth="1.1" />
        ))}
      </Frame>
    </svg>
  );
}

export function StarCard({ font, className, ...rest }: { font: string; className?: string; "data-edit"?: string }) {
  const small = [
    [30, 52], [110, 52], [22, 92], [118, 92], [38, 128], [102, 128], [70, 136],
  ];
  return (
    <svg className={className} viewBox="0 0 140 240" aria-hidden="true" {...rest}>
      <Frame numeral="XVII" title="THE STAR" font={font}>
        <polygon points={star(70, 86, 34, 12)} fill={GOLD} stroke={INK} strokeWidth="1" strokeLinejoin="round" />
        <polygon points={star(70, 86, 20, 8)} fill="#f6ecc9" stroke={INK} strokeWidth="0.6" strokeLinejoin="round" />
        {small.map(([x, y], i) => (
          <polygon key={i} points={star(x, y, 8, 3)} fill={PAPER} stroke={INK} strokeWidth="0.8" strokeLinejoin="round" />
        ))}
        {/* a hill with a small tree, and a bird */}
        <path d="M14 178 q30 -22 62 -6 q30 14 50 4 v8 h-112z" fill="#d9caa4" stroke={INK} strokeWidth="0.9" />
        <path d="M100 170 v-16" stroke={INK} strokeWidth="1" />
        <circle cx="100" cy="150" r="7" fill={PAPER} stroke={INK} strokeWidth="0.9" />
        <path d="M95 146 q2 -3 5 -1 q3 -2 5 1" fill="none" stroke={WINE} strokeWidth="1" />
        {/* the jug pouring into the pool */}
        <path d="M40 160 q-2 8 4 10 h6 q5 -2 3 -10z" fill={PAPER} stroke={INK} strokeWidth="0.9" />
        <path d="M44 172 q-4 10 2 20" fill="none" stroke={WATER} strokeWidth="1.2" strokeLinecap="round" />
        {waves(192, 2).map((d, i) => (
          <path key={i} d={d} fill="none" stroke={WATER} strokeWidth="1.1" />
        ))}
      </Frame>
    </svg>
  );
}
