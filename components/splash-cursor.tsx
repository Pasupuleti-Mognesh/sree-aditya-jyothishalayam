"use client";

import SplashCursor from "@/components/SplashCursor";
import { useEffect, useState } from "react";

export function SiteSplashCursor() {
  const [hasFinePointer, setHasFinePointer] = useState(false);

  useEffect(() => {
    const pointer = window.matchMedia("(pointer: fine)");
    const updatePointer = () => setHasFinePointer(pointer.matches);
    updatePointer();
    pointer.addEventListener("change", updatePointer);
    return () => pointer.removeEventListener("change", updatePointer);
  }, []);

  if (!hasFinePointer) return null;

  return (
    <SplashCursor
      clickSplash
      colorSpeed={0}
      colors={["#ffffff"]}
      force={0.72}
      glow={0}
      intensity={0.58}
      intro={false}
      momentum={0.7}
      quality="low"
      rainbow={false}
      shading={0.3}
      size={0.78}
      swirl={2.4}
      theme="dark"
      trail={0.8}
      zIndex={2}
      style={{}}
    />
  );
}
