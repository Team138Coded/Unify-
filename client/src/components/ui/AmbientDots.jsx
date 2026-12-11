import { useEffect, useRef } from 'react';

// Delicate champagne-gold specks. Each dot is a 1.5px to 2.2px core inside
// an 18px invisible hit box, so the pointer can find it on hover.
//
// 420 dots sit on a jittered 21 x 20 grid: one dot per cell, nudged off centre
// by a small, repeatable amount. This keeps the field even and airy instead of
// clumping like pure random placement would. The warm gold reads as a faint
// fleck on cream and as night-sky stardust over the forest-green sections.
const COLUMNS = 21;
const ROWS = 20;

const jitter = (seed) => {
  const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return value - Math.floor(value);
};

const DOTS = Array.from({ length: COLUMNS * ROWS }, (_, i) => {
  const column = i % COLUMNS;
  const row = Math.floor(i / COLUMNS);
  const offsetX = (jitter(i + 1) - 0.5) * (100 / COLUMNS) * 0.72;
  const offsetY = (jitter(i + 91) - 0.5) * (100 / ROWS) * 0.72;
  const x = Math.min(Math.max(((column + 0.5) * 100) / COLUMNS + offsetX, 1.5), 98.5);
  const y = Math.min(Math.max(((row + 0.5) * 100) / ROWS + offsetY, 2), 97);
  const size = i % 4 === 0 ? 2.2 : 1.5;
  const speed = 0.05 + (i % 5) * 0.03;
  return { id: i, x, y, size, speed };
});

export default function AmbientDots() {
  const dotRefs = useRef([]);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = Math.max(
        window.scrollY || 0,
        document.documentElement.scrollTop || 0,
        document.body.scrollTop || 0
      );
      dotRefs.current.forEach((el, idx) => {
        if (!el) return;
        const offset = -((scrollTop * DOTS[idx].speed) % window.innerHeight);
        el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      });
    };
    document.addEventListener('scroll', onScroll, { capture: true, passive: true });
    return () => document.removeEventListener('scroll', onScroll, { capture: true });
  }, []);

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      {DOTS.map((dot, idx) => (
        <span
          key={dot.id}
          ref={(el) => (dotRefs.current[idx] = el)}
          className="unify-spark-dot"
          style={{
            position: 'absolute',
            left: `${dot.x}%`,
            top: `${dot.y}%`,
            width: '18px',
            height: '18px',
            marginLeft: '-9px',
            marginTop: '-9px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'auto',
            cursor: 'default',
          }}
        >
          <span
            className="unify-spark-core"
            style={{
              width: `${dot.size}px`,
              height: `${dot.size}px`,
              borderRadius: '50%',
              backgroundColor: 'rgba(244, 208, 120, 0.28)',
            }}
          />
        </span>
      ))}
    </div>
  );
}
