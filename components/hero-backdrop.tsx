"use client";

import { useEffect, useRef, useState } from "react";

export function HeroBackdrop() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [motionAllowed, setMotionAllowed] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const source =
    process.env.NEXT_PUBLIC_CELESTIAL_VIDEO || "/celestial-hero.mp4";

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setMotionAllowed(!preference.matches);

    updatePreference();
    preference.addEventListener("change", updatePreference);
    return () => preference.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = 0.5;
    }
  }, [motionAllowed, source]);

  return (
    <div aria-hidden="true" className="hero-backdrop">
      <div className="celestial-fallback" />
      {source && motionAllowed && !videoFailed && (
        <video
          autoPlay
          className="hero-video"
          loop
          muted
          onError={() => setVideoFailed(true)}
          onLoadedMetadata={(event) => {
            event.currentTarget.playbackRate = 0.5;
          }}
          playsInline
          preload="auto"
          ref={videoRef}
          src={source}
          tabIndex={-1}
        />
      )}
    </div>
  );
}
