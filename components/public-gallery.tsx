"use client";

import { useRef, useState } from "react";
import { GalleryArt, type ArtKind } from "@/components/gallery-art";

const artwork: { kind: ArtKind; title: string; description: string }[] = [
  { kind: "seal", title: "Traditional zodiac wheel", description: "A traditional zodiac wheel with twelve signs and a decorative center." },
  { kind: "constellation", title: "Celestial constellation", description: "An illustrated star map with orbital lines." },
  { kind: "compass", title: "Directional compass", description: "A decorative compass rose showing the cardinal directions." },
];

export function PublicGallery() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<number | null>(null);
  return <>
    <div className="public-card-grid">
      {artwork.map((art, index) => <button className="public-gallery-card gallery-button" type="button" key={art.kind} onClick={() => { setSelected(index); dialog.current?.showModal(); }}>
        <span className={`gallery-art gallery-art-${index}`}><GalleryArt kind={art.kind} /></span>
        <span className="gallery-caption">{art.title} <span aria-hidden="true">↗</span></span>
      </button>)}
    </div>
    <dialog className="gallery-dialog" ref={dialog} onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }} aria-label="Artwork preview">
      {selected !== null && <div className="gallery-dialog-inner">
        <button className="gallery-close" type="button" onClick={() => dialog.current?.close()} aria-label="Close artwork preview">×</button>
        <div className={`gallery-art gallery-art-${selected}`}><GalleryArt kind={artwork[selected].kind} /></div>
        <h2>{artwork[selected].title}</h2><p>{artwork[selected].description}</p>
      </div>}
    </dialog>
  </>;
}

