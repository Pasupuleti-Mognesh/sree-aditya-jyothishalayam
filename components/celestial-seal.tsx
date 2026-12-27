import Image from "next/image";

export function CelestialSeal({ className = "", transparent = false }: { className?: string; transparent?: boolean }) {
  return (
    <span className={`glass-zodiac-wheel ${transparent ? "is-transparent" : ""} ${className}`}>
      <Image
        alt="Traditional zodiac wheel with twelve signs"
        className="glass-zodiac-wheel-image"
        height={468}
        src={transparent ? "/vedic-zodiac-etching.webp" : "/vedic-zodiac-wheel.webp"}
        unoptimized
        width={468}
      />
    </span>
  );
}
