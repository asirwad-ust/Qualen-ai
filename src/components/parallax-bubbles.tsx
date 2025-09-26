"use client";

import React, { useEffect, useState } from "react";

type Layer = {
  size: number; // in px
  color: string; // any css color
  opacity?: number;
  blurPx?: number; // blur radius
  offset: number; // movement multiplier (larger = more movement)
  top: string; // e.g. "20%"
  left: string; // e.g. "10%"
};

interface ParallaxBubblesProps {
  className?: string;
  layers?: Layer[];
}

export const ParallaxBubbles: React.FC<ParallaxBubblesProps> = ({
  className,
  layers = [
    { size: 240, color: "var(--accent)", opacity: 0.35, blurPx: 30, offset: 1.2, top: "18%", left: "12%" },
    { size: 180, color: "var(--muted)", opacity: 0.45, blurPx: 20, offset: 1.6, top: "65%", left: "20%" },
    { size: 300, color: "var(--accent)", opacity: 0.25, blurPx: 40, offset: 0.9, top: "35%", left: "78%" },
    { size: 120, color: "var(--muted)", opacity: 0.5, blurPx: 16, offset: 2.0, top: "72%", left: "72%" },
  ],
}) => {
  const [pos, setPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handle = (e: MouseEvent) => {
      const { innerWidth, innerHeight } = window;
      const x = (e.clientX - innerWidth / 2) / innerWidth;
      const y = (e.clientY - innerHeight / 2) / innerHeight;
      setPos({ x, y });
    };
    window.addEventListener("mousemove", handle);
    return () => window.removeEventListener("mousemove", handle);
  }, []);

  return (
    <div className={"pointer-events-none absolute inset-0 overflow-hidden " + (className || "")}> {/* decorative only */}
      {layers.map((l, i) => {
        const tx = pos.x * l.offset * 40;
        const ty = pos.y * l.offset * 40;
        return (
          <span
            key={i}
            aria-hidden
            className="absolute rounded-full"
            style={{
              width: l.size,
              height: l.size,
              top: l.top,
              left: l.left,
              background: l.color,
              opacity: l.opacity ?? 0.4,
              filter: l.blurPx ? `blur(${l.blurPx}px)` : undefined,
              transform: `translate(${tx}px, ${ty}px)`,
              transition: "transform 0.08s ease-out",
            }}
          />
        );
      })}
    </div>
  );
};

export default ParallaxBubbles;