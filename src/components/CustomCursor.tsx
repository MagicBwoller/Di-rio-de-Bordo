import { useEffect, useRef, useState } from 'react';
import { PROJECTS } from '../data/projectData';
import { AppInteractionState } from '../film/filmMath';

interface CustomCursorProps {
  hoveredProjectIndex: number | null;
  phase: AppInteractionState;
  isDarkTheme: boolean;
  disabled: boolean;
}

/**
 * Minimalist interpolated desktop cursor matching HOLMCHROME:
 * - Small dot outside selectable frames
 * - Smoothly expands into a large thin transparent outlined circle (~112px) with project number on 3D frame hover
 * - Automatically disabled on touch / coarse-pointer devices
 */
export function CustomCursor({
  hoveredProjectIndex,
  phase,
  isDarkTheme,
  disabled,
}: CustomCursorProps) {
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  const outerRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const posRef = useRef({
    targetX: -200,
    targetY: -200,
    x: -200,
    y: -200,
  });

  useEffect(() => {
    const coarse = window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window && navigator.maxTouchPoints > 0 && !window.matchMedia('(pointer: fine)').matches;
    setIsTouchDevice(coarse);
  }, []);

  useEffect(() => {
    if (isTouchDevice) return;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      posRef.current.targetX = e.clientX;
      posRef.current.targetY = e.clientY;
      if (!isVisible) {
        posRef.current.x = e.clientX;
        posRef.current.y = e.clientY;
        setIsVisible(true);
      }
    };

    const onLeave = () => setIsVisible(false);

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    let rafId = 0;
    let last = performance.now();

    const animate = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const alpha = 1 - Math.exp(-16 * dt);

      posRef.current.x += (posRef.current.targetX - posRef.current.x) * alpha;
      posRef.current.y += (posRef.current.targetY - posRef.current.y) * alpha;

      const x = posRef.current.x;
      const y = posRef.current.y;

      if (outerRef.current) {
        outerRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [isTouchDevice, isVisible]);

  if (isTouchDevice || disabled) return null;

  const isExpanded = phase === 'HOME' && hoveredProjectIndex !== null;
  const project = hoveredProjectIndex !== null ? PROJECTS[hoveredProjectIndex] : null;
  const strokeColor = isDarkTheme ? '#E8E8E8' : '#0A0A0A';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      style={{ opacity: isVisible ? 1 : 0, transition: 'opacity 180ms ease' }}
    >
      {/* Large thin transparent circle that expands when hovering over a curved 3D film frame */}
      <div
        ref={outerRef}
        className="fixed top-0 left-0 will-change-transform"
        style={{ marginLeft: '-58px', marginTop: '-58px' }}
      >
        <div
          className="relative flex items-center justify-center rounded-full"
          style={{
            width: '116px',
            height: '116px',
            border: `1px solid ${strokeColor}`,
            backgroundColor: 'transparent',
            transform: isExpanded ? 'scale(1)' : 'scale(0.18)',
            opacity: isExpanded ? 1 : 0,
            transition:
              'transform 340ms cubic-bezier(0.16, 1, 0.3, 1), opacity 220ms ease, border-color 300ms ease',
          }}
        >
          <span
            className="font-mono-tech select-none text-[10px] tracking-[0.2em] uppercase"
            style={{
              color: strokeColor,
              position: 'absolute',
              right: '-24px',
              top: '50%',
              transform: 'translateY(-50%)',
              opacity: isExpanded ? 0.92 : 0,
              transition: 'opacity 220ms ease 60ms',
            }}
          >
            {project ? project.code : ''}
          </span>
        </div>
      </div>

      {/* Minimal pointer center dot */}
      <div
        ref={dotRef}
        className="fixed top-0 left-0 will-change-transform"
        style={{ marginLeft: '-3px', marginTop: '-3px' }}
      >
        <div
          className="rounded-full"
          style={{
            width: '6px',
            height: '6px',
            backgroundColor: strokeColor,
            transform: isExpanded ? 'scale(0.55)' : 'scale(1)',
            opacity: isExpanded ? 0.4 : 0.85,
            transition:
              'transform 240ms cubic-bezier(0.16, 1, 0.3, 1), opacity 200ms ease, background-color 300ms ease',
          }}
        />
      </div>
    </div>
  );
}
