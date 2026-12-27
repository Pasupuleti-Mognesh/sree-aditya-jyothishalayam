import { CelestialSeal } from "@/components/celestial-seal";

export type ArtKind = "seal" | "constellation" | "compass";

export function GalleryArt({ kind }: { kind: ArtKind }) {
  if (kind === "seal") return <CelestialSeal className="gallery-seal" />;
  if (kind === "constellation") return <svg className="gallery-illustration" viewBox="0 0 320 220" role="img" aria-label="Decorative constellation map">
    <g fill="none" stroke="#d9ad60" strokeWidth="1" opacity=".7">
      {Array.from({ length: 5 }, (_, i) => <ellipse key={i} cx="160" cy="110" rx={38 + i * 25} ry={30 + i * 18} />)}
      <path d="M35 139 77 96 115 117 156 61 205 89 251 48 286 88" strokeWidth="2"/>
    </g>
    {[[35,139],[77,96],[115,117],[156,61],[205,89],[251,48],[286,88],[66,42],[111,54],[222,152],[170,177],[270,160]].map(([x,y]) => <g key={x}><circle cx={x} cy={y} r="5" fill="#eac679" opacity=".25"/><circle cx={x} cy={y} r="2.8" fill="#fff0b6"/></g>)}
  </svg>;
  return <svg className="gallery-illustration" viewBox="0 0 320 220" role="img" aria-label="Decorative directional compass">
    <g transform="translate(160 110)" fill="none" stroke="#d9ad60">
      {[88,81,64,39,17].map(r => <circle key={r} r={r} strokeWidth={r === 88 ? 2 : 1}/>)}
      {Array.from({ length: 48 }, (_, i) => <path key={i} d="M0 -81 V-72" transform={`rotate(${i * 7.5})`}/>)}
      {Array.from({ length: 8 }, (_, i) => <path key={i} d="M0 -63 L9 0 L0 -8 L-9 0Z" fill={i % 2 ? "#a57934" : "#e9c979"} transform={`rotate(${i * 45})`}/>)}
      <circle r="8" fill="#f4d38a"/>
    </g>
    <g fill="#f3d48b" fontFamily="Georgia, serif" fontSize="11" textAnchor="middle"><text x="160" y="15">N</text><text x="160" y="215">S</text><text x="60" y="114">W</text><text x="260" y="114">E</text></g>
  </svg>;
}

