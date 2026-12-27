"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function HeroScrollStage({ children }: { children: ReactNode }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const scene = sceneRef.current;
    if (!stage || !scene) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    const update = () => {
      frame = 0;
      stage.style.setProperty("--scene-stretch", String(1.5 * scene.clientHeight / Math.max(1, scene.clientWidth)));
      const travel = Math.max(1, stage.offsetHeight - scene.offsetHeight);
      const raw = Math.min(1, Math.max(0, -stage.getBoundingClientRect().top / travel));
      const progress = reducedMotion.matches ? (raw < 0.5 ? 0 : 1) : raw * raw * (3 - 2 * raw);
      stage.style.setProperty("--scene-progress", String(progress));
      const wheelOpacity = Math.min(1, Math.max(0, (progress - 0.08) / 0.72));
      stage.style.setProperty("--wheel-opacity", String(wheelOpacity));
    };

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reducedMotion.addEventListener("change", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reducedMotion.removeEventListener("change", schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="hero-scroll-stage" ref={stageRef}>
      <div className="hero-shell" ref={sceneRef}>{children}</div>
    </div>
  );
}
