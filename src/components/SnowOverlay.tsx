import React, { useMemo } from 'react';

interface Flake {
  id: number;
  left: number;
  size: number;
  duration: number;
  delay: number;
  drift: number;
  opacity: number;
  isCrystal: boolean;
  glyph: string;
}

const CRYSTAL_GLYPHS = ['❄', '❅', '❆'];

export function SnowOverlay({ enabled }: { enabled: boolean }) {
  const flakes = useMemo<Flake[]>(() => {
    const arr: Flake[] = [];
    for (let i = 0; i < 62; i++) {
      // Deterministic pseudo-random distribution so render is pure
      const seed = (i * 9301 + 49297) % 233280;
      const r1 = seed / 233280;
      const r2 = ((seed * 7 + 13) % 233280) / 233280;
      const r3 = ((seed * 3 + 97) % 233280) / 233280;
      const isCrystal = i % 3 === 0;
      arr.push({
        id: i,
        left: r1 * 100,
        size: isCrystal ? 11 + r2 * 11 : 2 + r2 * 4.2,
        duration: isCrystal ? 9 + r3 * 10 : 6.5 + r3 * 8.5,
        delay: -r1 * 14,
        drift: (r2 - 0.5) * 110,
        opacity: isCrystal ? 0.5 + r3 * 0.42 : 0.32 + r3 * 0.52,
        isCrystal,
        glyph: CRYSTAL_GLYPHS[i % CRYSTAL_GLYPHS.length],
      });
    }
    return arr;
  }, []);

  if (!enabled) return null;

  return (
    <div className="mm-snow-layer" aria-hidden="true">
      {flakes.map((f) =>
        f.isCrystal ? (
          <span
            key={f.id}
            className="mm-snowflake-crystal"
            style={
              {
                left: `${f.left}%`,
                fontSize: `${f.size}px`,
                '--sf-d': `${f.duration}s`,
                '--sf-delay': `${f.delay}s`,
                '--sf-drift': `${f.drift}px`,
                '--sf-o': `${f.opacity}`,
              } as React.CSSProperties
            }
          >
            {f.glyph}
          </span>
        ) : (
          <span
            key={f.id}
            className="mm-snowflake"
            style={
              {
                left: `${f.left}%`,
                width: `${f.size}px`,
                height: `${f.size}px`,
                '--sf-d': `${f.duration}s`,
                '--sf-delay': `${f.delay}s`,
                '--sf-drift': `${f.drift}px`,
                '--sf-o': `${f.opacity}`,
              } as React.CSSProperties
            }
          />
        ),
      )}
    </div>
  );
}
