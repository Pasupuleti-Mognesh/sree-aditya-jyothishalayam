const signs = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];

// Original pictograms in zodiac order, paired with the standard glyphs below.
const zodiacFigures = [
  "M-9-6q-13-1-10-10 4-8 12-1M9-6q13-1 10-10-4-8-12-1M-8-9q8-5 16 0l-2 15-6 10-6-10zM-6-2l3 2m9-2-3 2M-3 9h6",
  "M-8-7q-10-1-12-12 6 7 14 6M8-7q10-1 12-12-6 7-14 6M-8-10q8-5 16 0l-2 15-6 10-6-10zM-6-2l3 2m9-2-3 2M-4 9q4 3 8 0",
  "M-8-13a4 4 0 1 0 0 8 4 4 0 1 0 0-8M8-13a4 4 0 1 0 0 8 4 4 0 1 0 0-8M-14 1q6-7 12 0v8l-4 8m-4-10-4 10M2 1q6-7 12 0v8l-4 8m-4-10-4 10M-2 1h4",
  "M-12 0q12-10 24 0l-3 9H-9zM-12 0l-5-7 4-5 5 5M12 0l5-7-4-5-5 5M-10 4l-8 4m9 0-7 7m26-11 8 4m-9 0 7 7M-5-5v-4m10 4v-4",
  "M-10-12l5-5 5 3 5-3 5 5 3 7-2 8-6 5-5 2-7-3-5-6-1-7zM-6-7q6-6 12 0v8L0 6-6 1zM-4-4h1m6 0h1M-2 1h4M-10 8l-3 8m23-8 3 8",
  "M0-15a5 5 0 1 0 0 10 5 5 0 1 0 0-10M-7-8q-5-12 7-12 12 0 8 13M-5-4l-6 10-3 10h28L9 5 5-4M-8 4l-7 4m23-4 7 4M-3 0q3 5 6 0M-5 10l-2 6m12-6 2 6",
  "M0-17v32M-15-9h30M-11-9l-7 13h14zM11-9 4 4h14zM-8 16h16M-4-13l4-4 4 4",
  "M-8 0q6-7 13 0l-2 8H-6zM-8 0l-8-7-4 3 3 6 8 2M4 0q10-1 10-10-1-7-8-7l-4 4 6 2M-6 5l-8 7m11-5-4 9m10-9 6 8M-12-5l-4-7",
  "M-13 14l26-29M2-15h11v11M-10-1l10 9M-5 9l-7 8m15-15 7 8 5 2M-2 1q-4-6-1-10l5-3",
  "M-15-5q-1-12 8-13 8 1 8 10L-3-1q-2 10 8 12 12 2 12-9 0-7-6-8-5 0-5 5M-13-11l-6-5m13 2 5-5M-12-6l5 2M8 12l6 6 5-7",
  "M-5-15a4 4 0 1 0 0 8 4 4 0 1 0 0-8M-8-5l-5 11 8 4 5-9 7 3M-3-4l7 5 4-7M8-8q8-3 10 4 0 7-9 9zM-17 12q5-4 10 0t10 0 10 0M-17 17q5-4 10 0t10 0 10 0",
  "M-17-11q10-8 19 3l-7 1q-6 7-12-4zM2-8l6-7v12zM17 11q-10 8-19-3l7-1q6-7 12 4zM-2 8l-6 7V3zM-9-10h1m17 20h1",
];

export function SolarArtwork() {
  return (
    <svg aria-hidden="true" className="solar-art" viewBox="0 0 600 600">
      <defs>
        <radialGradient id="solar-halo">
          <stop offset="0" stopColor="#ffba42" stopOpacity="0" />
          <stop offset=".64" stopColor="#ffb33c" stopOpacity="0" />
          <stop offset=".72" stopColor="#ffdc79" stopOpacity=".8" />
          <stop offset=".82" stopColor="#ff861d" stopOpacity=".24" />
          <stop offset="1" stopColor="#ee6a0b" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="solar-body" cx="43%" cy="34%" r="68%">
          <stop offset="0" stopColor="#ffdc80" />
          <stop offset=".32" stopColor="#ed922c" />
          <stop offset=".68" stopColor="#a6420c" />
          <stop offset=".9" stopColor="#f68b1e" />
          <stop offset="1" stopColor="#ffe29a" />
        </radialGradient>
        <filter id="solar-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency=".035 .07" numOctaves="5" seed="12" />
          <feColorMatrix type="matrix" values="1.8 0 0 0 -.35  0 .9 0 0 -.12  0 0 .35 0 -.13  0 0 0 1 0" />
        </filter>
        <clipPath id="solar-clip"><circle cx="300" cy="300" r="210" /></clipPath>
      </defs>
      <circle cx="300" cy="300" r="300" fill="url(#solar-halo)" />
      <g stroke="#ffbe54" strokeLinecap="round">
        {Array.from({ length: 180 }, (_, i) => (
          <line key={i} x1="300" y1={87 - (i % 3) * 2} x2="300" y2={76 - ((i * 17) % 36)} opacity={.25 + (i % 5) * .12} strokeWidth={i % 5 === 0 ? 2 : .8} transform={`rotate(${i * 2} 300 300)`} />
        ))}
      </g>
      <circle cx="300" cy="300" r="210" fill="url(#solar-body)" />
      <g clipPath="url(#solar-clip)" opacity=".56" style={{ mixBlendMode: "screen" }}>
        <rect x="90" y="90" width="420" height="420" filter="url(#solar-grain)" />
      </g>
      <circle cx="300" cy="300" r="210" fill="none" stroke="#ffe6a3" strokeWidth="3" />
    </svg>
  );
}

export function ZodiacWheel() {
  return (
    <svg aria-hidden="true" className="zodiac-wheel" viewBox="0 0 600 600">
      <defs>
        <radialGradient id="wheel-metal">
          <stop offset="0" stopColor="#ffe4a0" />
          <stop offset=".35" stopColor="#916128" />
          <stop offset=".7" stopColor="#e0b66b" />
          <stop offset="1" stopColor="#6f471c" />
        </radialGradient>
        <radialGradient id="wheel-ground">
          <stop offset="0" stopColor="#d58a2b" />
          <stop offset=".35" stopColor="#edaf39" />
          <stop offset=".72" stopColor="#f5c24c" />
          <stop offset=".94" stopColor="#c98121" />
          <stop offset="1" stopColor="#76400f" />
        </radialGradient>
      </defs>
      <circle cx="300" cy="300" r="292" fill="url(#wheel-ground)" stroke="url(#wheel-metal)" strokeWidth="5" />
      <g fill="none" stroke="#854218">
        {[284, 274, 265, 207, 199, 151, 143, 102, 96, 62, 55, 30].map((r) => <circle key={r} cx="300" cy="300" r={r} strokeWidth={r % 2 ? 1.5 : 2.4} />)}
        {Array.from({ length: 180 }, (_, i) => (
          <line key={i} x1="300" y1="277" x2="300" y2={i % 5 === 0 ? 268 : 272} transform={`rotate(${i * 2} 300 300)`} strokeWidth={i % 5 === 0 ? 2 : 1} />
        ))}
        {signs.map((_, i) => (
          <g key={i} transform={`rotate(${i * 30 + 15} 300 300)`}>
            <path d="M300 36V93 M300 101V157 M300 165V205 M300 210V237" strokeWidth="2" />
            <path d="M300 151l-5 8 5 8 5-8z M300 213l-4 6 4 6 4-6z" fill="#c2944d" />
          </g>
        ))}
        {Array.from({ length: 24 }, (_, i) => (
          <path key={i} d="M300 241Q288 264 300 285Q312 264 300 241Z" transform={`rotate(${i * 15} 300 300)`} strokeWidth="1.7" />
        ))}
      </g>
      <g fill="none" stroke="#45290e" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        {zodiacFigures.map((path, i) => (
          <g key={path} transform={`rotate(${i * 30 + 15} 300 300) translate(300 65)`}>
            <path d={path} />
          </g>
        ))}
      </g>
      <g fill="#47270d" fontFamily="Segoe UI Symbol, Noto Sans Symbols, serif" fontSize="30" textAnchor="middle" dominantBaseline="central">
        {signs.map((sign, i) => <text key={sign} x="300" y="125" transform={`rotate(${i * 30 + 15} 300 300)`}>{sign + "\uFE0E"}</text>)}
      </g>
      <g fill="none" stroke="#9a421e" strokeWidth="1.8">
        {Array.from({ length: 12 }, (_, i) => (
          <g key={i} transform={`rotate(${i * 30} 300 300)`}>
            <path d="M300 205q-18 13 0 35 18-22 0-35Z M300 216v19" />
            <circle cx="300" cy="196" r="2.8" fill="#c97635" />
          </g>
        ))}
      </g>
      <circle cx="300" cy="300" r="24" fill="url(#wheel-metal)" stroke="#ffdb8a" strokeWidth="2" />
      <circle cx="300" cy="300" r="9" fill="#ffe7a1" />
    </svg>
  );
}

export function TempleColumn({ side }: { side: "left" | "right" }) {
  return (
    <svg aria-hidden="true" className={`temple-column temple-column-${side}`} viewBox="0 0 130 600" preserveAspectRatio="none">
      <defs>
        <linearGradient id={`stone-${side}`}>
          <stop stopColor="#120d08" /><stop offset=".45" stopColor="#62411e" /><stop offset=".65" stopColor="#302012" /><stop offset="1" stopColor="#0d0a07" />
        </linearGradient>
      </defs>
      <g fill={`url(#stone-${side})`} stroke="#9d7035" strokeWidth="1.5">
        <path d="M0 0h130v24l-13 10H12L0 24z M8 36h110l-9 20H20z M21 58h87l-8 29H28z M30 90h68l-5 365H35z M26 456h75l8 24H18z M15 482h97l7 20H8z M5 506h120v25H0z M0 535h130v65H0z" />
        {[40, 49, 58, 67, 76, 85].map((x) => <path key={x} d={`M${x} 103v338`} opacity=".55" />)}
        {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M32 ${110 + i * 27}l32 13 32-13 M36 ${119 + i * 27}l28 12 28-12`} fill="none" opacity=".55" />)}
        {[12, 22, 34, 47, 62].map((y) => <path key={y} d={`M0 ${y}h130`} fill="none" opacity=".65" />)}
      </g>
    </svg>
  );
}

export function HeroOrnaments() {
  return (
    <div aria-hidden="true" className="hero-ornaments">
      <svg className="cloud-horizon" viewBox="0 0 1440 440" preserveAspectRatio="none">
        <defs>
          <filter id="cloud-texture" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency=".008 .024" numOctaves="5" seed="7" />
            <feColorMatrix type="matrix" values="0 0 0 0 .72  0 0 0 0 .48  0 0 0 0 .23  1.8 .4 .2 0 -1.05" />
          </filter>
          <linearGradient id="cloud-edges">
            <stop stopColor="white" /><stop offset=".32" stopColor="white" stopOpacity=".7" />
            <stop offset=".48" stopColor="white" stopOpacity="0" /><stop offset=".52" stopColor="white" stopOpacity="0" />
            <stop offset=".68" stopColor="white" stopOpacity=".7" /><stop offset="1" stopColor="white" />
          </linearGradient>
          <mask id="cloud-mask"><rect width="1440" height="440" fill="url(#cloud-edges)" /></mask>
        </defs>
        <rect width="1440" height="440" filter="url(#cloud-texture)" mask="url(#cloud-mask)" />
      </svg>
      <div className="sun-position"><SolarArtwork /></div>
      <TempleColumn side="left" /><TempleColumn side="right" />
      <div className="wheel-position"><ZodiacWheel /></div>
    </div>
  );
}
