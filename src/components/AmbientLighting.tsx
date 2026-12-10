import { useEffect, useRef, useState } from 'react';
import { ChapterLightingProfile } from '../data/diaryData';

interface AmbientLightingProps {
  profile: ChapterLightingProfile;
  /** 'dark' for chapter & archive galleries, 'light' for subtle home film ambient halo */
  surface: 'dark' | 'light';
  /** Active chapter identifier ("01".."13") triggering smooth atmospheric cross-dissolve */
  chapterId: string;
  /** Optional 0..1 intensity multiplier synced with opening/closing transitions */
  intensityScale?: number;
}

interface LightingLayer {
  chapterId: string;
  profile: ChapterLightingProfile;
}

/**
 * Multi-Source Animated Cinema / Exhibition Ambient Lighting System for EM PROCESSO.
 * - Placed strictly behind reading and photographic planes (`pointer-events-none`).
 * - Renders 3 wide diffused elliptical radial washes (upper, lateral, lower) at clearly
 *   perceptible cinema-room intensities (24–30% dark-surface peak) with organic 28–38s drift.
 * - Cross-dissolves cleanly over 1250ms when switching chapters so every transition is felt visually.
 * - Never flickers, never washes out typography, and disables drift under `prefers-reduced-motion`.
 */
export function AmbientLighting({
  profile,
  surface,
  chapterId,
  intensityScale = 1,
}: AmbientLightingProps) {
  const activeRef = useRef<LightingLayer>({ chapterId, profile });
  const [current, setCurrent] = useState<LightingLayer>({ chapterId, profile });
  const [outgoing, setOutgoing] = useState<LightingLayer | null>(null);
  const [phase, setPhase] = useState<'settled' | 'transitioning'>('settled');

  useEffect(() => {
    const prev = activeRef.current;
    if (prev.chapterId === chapterId && prev.profile.hex === profile.hex) {
      return;
    }

    const next: LightingLayer = { chapterId, profile };
    activeRef.current = next;

    setOutgoing(prev);
    setCurrent(next);
    setPhase('transitioning');

    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        setPhase('settled');
      });
    });

    const clearTimer = window.setTimeout(() => {
      setOutgoing(null);
    }, 1350);

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      window.clearTimeout(clearTimer);
    };
  }, [chapterId, profile]);

  const clampedScale = Math.max(0, Math.min(1, intensityScale));

  if (surface === 'light') {
    // Subtle, wide architectural daylight tint on Home — never neon, never competes with the matte 35mm film
    const homeAlpha = Math.min(0.095, current.profile.homeOpacity * 0.86) * clampedScale;
    return (
      <div
        aria-hidden="true"
        data-testid="home-ambient-lighting"
        data-lighting-chapter={chapterId}
        data-lighting-hex={current.profile.hex}
        className="pointer-events-none fixed inset-0 z-[1] overflow-hidden"
        style={{ opacity: clampedScale, transition: 'opacity 600ms ease-out' }}
      >
        <div
          className="hc-light-drift-a absolute -inset-[12%] transition-[background] duration-[1300ms] ease-out motion-reduce:transition-none"
          style={{
            background: `radial-gradient(ellipse 84% 72% at 50% 48%, rgba(${current.profile.primaryRgb}, ${homeAlpha.toFixed(3)}) 0%, rgba(${current.profile.primaryRgb}, ${(homeAlpha * 0.58).toFixed(3)}) 28%, rgba(${current.profile.secondaryRgb}, ${(homeAlpha * 0.28).toFixed(3)}) 54%, rgba(243, 243, 243, 0) 84%)`,
          }}
        />
      </div>
    );
  }

  const renderDarkLightSources = (layer: LightingLayer, opacityMultiplier: number) => {
    // Soft museum-gallery indirect wash (20–25% peak) with smooth multi-stop exponential decay
    const base = Math.min(0.255, layer.profile.darkOpacity * 0.96);
    return (
      <div
        key={layer.chapterId}
        className="absolute inset-0 transition-opacity duration-[1350ms] ease-in-out motion-reduce:transition-none"
        style={{ opacity: opacityMultiplier * clampedScale }}
      >
        {/* Source 1: Expansive indirect upper gallery skylight wash (zero sharp spotlight ring) */}
        <div
          className="hc-light-drift-a absolute -inset-x-[20%] -top-[24%] h-[104vh]"
          style={{
            background: `radial-gradient(ellipse 82% 68% at 50% 24%, rgba(${layer.profile.primaryRgb}, ${base.toFixed(3)}) 0%, rgba(${layer.profile.primaryRgb}, ${(base * 0.64).toFixed(3)}) 22%, rgba(${layer.profile.primaryRgb}, ${(base * 0.28).toFixed(3)}) 48%, rgba(${layer.profile.primaryRgb}, ${(base * 0.08).toFixed(3)}) 68%, rgba(9, 9, 9, 0) 86%)`,
          }}
        />

        {/* Source 2: Soft lateral architectural bounce light */}
        <div
          className="hc-light-drift-b absolute -right-[20%] top-[6%] h-[96vh] w-[88vw]"
          style={{
            background: `radial-gradient(ellipse 76% 68% at 64% 44%, rgba(${layer.profile.secondaryRgb}, ${(base * 0.72).toFixed(3)}) 0%, rgba(${layer.profile.secondaryRgb}, ${(base * 0.38).toFixed(3)}) 28%, rgba(${layer.profile.secondaryRgb}, ${(base * 0.14).toFixed(3)}) 54%, rgba(9, 9, 9, 0) 84%)`,
          }}
        />

        {/* Source 3: Gentle lower-left atmospheric floor reflection for deep scroll continuity */}
        <div
          className="hc-light-drift-c absolute -bottom-[24%] -left-[18%] h-[92vh] w-[92vw]"
          style={{
            background: `radial-gradient(ellipse 78% 66% at 34% 62%, rgba(${layer.profile.tertiaryRgb}, ${(base * 0.64).toFixed(3)}) 0%, rgba(${layer.profile.tertiaryRgb}, ${(base * 0.32).toFixed(3)}) 30%, rgba(${layer.profile.tertiaryRgb}, ${(base * 0.1).toFixed(3)}) 58%, rgba(9, 9, 9, 0) 84%)`,
          }}
        />
      </div>
    );
  };

  const incomingOpacity = phase === 'settled' ? 1 : 0;
  const outgoingOpacity = phase === 'settled' ? 0 : 1;

  return (
    <div
      aria-hidden="true"
      data-testid="chapter-ambient-lighting"
      data-lighting-chapter={chapterId}
      data-lighting-hex={current.profile.hex}
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#090909]"
    >
      {/* Outgoing chapter lighting smoothly dissolving out */}
      {outgoing && renderDarkLightSources(outgoing, outgoingOpacity)}

      {/* Current chapter multi-source matte gallery atmosphere dissolving in */}
      {renderDarkLightSources(current, incomingOpacity)}

      {/* Subtle architectural vignette preserving OLED deep blacks & high editorial legibility */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 94% 90% at 50% 44%, rgba(9, 9, 9, 0) 44%, rgba(5, 5, 5, 0.56) 100%)',
        }}
      />
    </div>
  );
}
