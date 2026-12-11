import { useEffect, useRef } from 'react';

// Barely visible champagne-gold specks. Each dot is a 1.5px to 2px core inside
// an 18px invisible hit box, so the pointer can find it on hover.
const DOTS = Array.from({ length: 85 }, (_, i) => {
  const seed1 = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  const seed2 = Math.sin(i * 93.9898 + 19.133) * 24634.6345;
  const x = (seed1 - Math.floor(seed1)) * 96 + 2;
  const y = (seed2 - Math.floor(seed2)) * 94 + 3;
  const size = i % 4 === 0 ? 2 : 1.5;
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
              backgroundColor: 'rgba(196, 149, 58, 0.16)',
            }}
          />
        </span>
      ))}
    </div>
  );
}
