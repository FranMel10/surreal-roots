"use client";

import { useMemo } from "react";

const BULB_COLORS = ["#E24B4B", "#E8C98A", "#3E8F5A", "#F7F3EC", "#C45C26"];

const FLAKES = Array.from({ length: 36 }, (_, i) => ({
  id: i,
  left: `${(i * 47 + 3) % 100}%`,
  delay: `${-((i * 0.47) % 12)}s`,
  duration: `${11 + (i % 8)}s`,
  size: 3 + (i % 4),
  opacity: 0.4 + (i % 5) * 0.1,
  drift: `${i % 2 === 0 ? 14 : -12}px`,
}));

const BULBS = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${4 + i * (92 / 17)}%`,
  top: 8 + (i % 3 === 1 ? 8 : i % 3 === 2 ? 2 : 5),
  color: BULB_COLORS[i % BULB_COLORS.length],
  delay: `${(i % 5) * 0.35}s`,
}));

export function SeasonDecor() {
  const wire = useMemo(
    () =>
      "M0 8 C 80 8, 120 22, 200 16 S 320 4, 400 14 S 520 26, 600 12 S 760 2, 880 16 S 1040 24, 1200 10",
    [],
  );

  return (
    <div className="sr-season" aria-hidden>
      <div className="sr-lights">
        <svg viewBox="0 0 1200 36" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-9 w-full">
          <path d={wire} fill="none" stroke="#3A281E" strokeWidth="2" />
        </svg>
        {BULBS.map((bulb) => (
          <span
            key={bulb.id}
            className="sr-bulb"
            style={{
              left: bulb.left,
              top: bulb.top,
              background: bulb.color,
              color: bulb.color,
              animationDelay: bulb.delay,
            }}
          />
        ))}
      </div>
      <div className="sr-snow">
        {FLAKES.map((flake) => (
          <span
            key={flake.id}
            className="sr-flake"
            style={{
              left: flake.left,
              width: flake.size,
              height: flake.size,
              opacity: flake.opacity,
              animationDelay: flake.delay,
              animationDuration: flake.duration,
              ["--sr-drift" as string]: flake.drift,
            }}
          />
        ))}
      </div>
    </div>
  );
}
