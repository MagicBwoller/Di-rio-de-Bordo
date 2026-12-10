import { PointerEvent, ReactNode, useEffect, useId, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { DiaryMediaItem } from '../data/diaryData';
import { useReadingMode } from '../context/ReadingModeContext';
import {
  createZeroGravityTrajectory,
  formatZeroGravityTransform,
  PointerInertiaState,
  sampleZeroGravityPose,
  stepPointerInertia,
  ZERO_GRAVITY_BOUNDS,
} from '../motion/zeroGravity';

export type FloatPhase = 0 | 1 | 2;

interface FloatingMediaFrameProps {
  children: ReactNode;
  /** Unique deterministic seed so every photo, sequence, and video has its own independent 3D trajectory */
  floatSeed?: string;
  /** Optional fallback phase index when no explicit floatSeed is passed */
  floatPhase?: FloatPhase;
  /** Optional chapter lighting RGB tuple ("r, g, b") for a soft diffused gallery halo behind the plate */
  glowRgb?: string;
  /** Disable float if needed (never applied to text; defaults to true for photos/videos) */
  enabled?: boolean;
  className?: string;
}

/**
 * Zero-Gravity 3D Organic Suspension Container for photographs, sequences, and videos:
 * - Fixed outer wrapper with `perspective: 1200px` and reserved safe padding (`px-4 py-6 sm:px-5 sm:py-7`)
 *   guaranteeing ±18px Y / ±8px X / ±2° pitch-yaw / ±1.5° roll / 0.99–1.015 scale NEVER clip or
 *   touch adjacent text, captions, or neighboring plates.
 * - Continuous requestAnimationFrame loop updating GPU transforms directly via refs (zero React re-renders).
 * - Smooth inertial 3D pointer hover tilt attached to the fixed outer zone so tracking never jitters.
 * - Subtle depth-coupled inverse-parallax halo behind the floating media plate.
 * - Automatically reduces amplitude on mobile (< 768px), pauses off-screen via IntersectionObserver,
 *   and disables motion completely under `prefers-reduced-motion: reduce`.
 */
export function FloatingMediaFrame({
  children,
  floatSeed,
  floatPhase = 0,
  glowRgb,
  enabled = true,
  className = '',
}: FloatingMediaFrameProps) {
  const { reduceMotion } = useReadingMode();
  const effectiveEnabled = enabled && !reduceMotion;
  const autoId = useId();
  const resolvedSeed = floatSeed ?? `phase-${floatPhase}-${autoId}`;
  const trajectory = useMemo(
    () => createZeroGravityTrajectory(resolvedSeed),
    [resolvedSeed],
  );

  const outerRef = useRef<HTMLDivElement>(null);
  const plateRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  const targetPointerRef = useRef<PointerInertiaState>({ x: 0, y: 0, presence: 0 });
  const currentPointerRef = useRef<PointerInertiaState>({ x: 0, y: 0, presence: 0 });
  const isInViewRef = useRef<boolean>(true);
  const isMobileRef = useRef<boolean>(false);
  const reducedMotionRef = useRef<boolean>(reduceMotion);

  useEffect(() => {
    reducedMotionRef.current = reduceMotion;
    if (reduceMotion) {
      if (plateRef.current) plateRef.current.style.transform = 'none';
      if (glowRef.current) {
        glowRef.current.style.transform = 'none';
        glowRef.current.style.opacity = '0.72';
      }
    }
  }, [reduceMotion]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mqReduced.matches || reduceMotion;

    const updateMobile = () => {
      isMobileRef.current = window.innerWidth < 768;
    };
    updateMobile();

    const onReducedChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
      if (e.matches) {
        if (plateRef.current) plateRef.current.style.transform = 'none';
        if (glowRef.current) {
          glowRef.current.style.transform = 'none';
          glowRef.current.style.opacity = '0.72';
        }
      }
    };

    mqReduced.addEventListener('change', onReducedChange);
    window.addEventListener('resize', updateMobile, { passive: true });

    let observer: IntersectionObserver | null = null;
    if (outerRef.current && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          isInViewRef.current = Boolean(entry && entry.isIntersecting);
        },
        { rootMargin: '120px 0px', threshold: 0.01 },
      );
      observer.observe(outerRef.current);
    }

    let rafId: number | null = null;
    let lastTimeMs = performance.now();

    const tick = (nowMs: number) => {
      const dtSec = Math.min(0.1, Math.max(0.001, (nowMs - lastTimeMs) / 1000));
      lastTimeMs = nowMs;

      if (!effectiveEnabled || reducedMotionRef.current) {
        if (plateRef.current) plateRef.current.style.transform = 'none';
        if (glowRef.current) {
          glowRef.current.style.transform = 'none';
          glowRef.current.style.opacity = '0.72';
        }
        rafId = requestAnimationFrame(tick);
        return;
      }

      if (isInViewRef.current) {
        currentPointerRef.current = stepPointerInertia(
          currentPointerRef.current,
          targetPointerRef.current,
          dtSec,
        );

        const pose = sampleZeroGravityPose(trajectory, nowMs / 1000, {
          amplitudeScale: isMobileRef.current ? 0.52 : 1,
          pointer: currentPointerRef.current,
        });

        if (plateRef.current) {
          plateRef.current.style.transform = formatZeroGravityTransform(pose);
        }

        if (glowRef.current) {
          glowRef.current.style.transform = `translate3d(${pose.glowX.toFixed(2)}px, ${pose.glowY.toFixed(2)}px, 0px) scale(${pose.glowScale.toFixed(4)})`;
          glowRef.current.style.opacity = pose.glowOpacity.toFixed(3);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      observer?.disconnect();
      mqReduced.removeEventListener('change', onReducedChange);
      window.removeEventListener('resize', updateMobile);
    };
  }, [effectiveEnabled, reduceMotion, trajectory]);

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!effectiveEnabled || reducedMotionRef.current || e.pointerType === 'touch') return;
    const rect = outerRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;

    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    targetPointerRef.current = {
      x: Math.max(-1, Math.min(1, nx)),
      y: Math.max(-1, Math.min(1, ny)),
      presence: 1,
    };
  };

  const handlePointerLeave = () => {
    targetPointerRef.current = { x: 0, y: 0, presence: 0 };
  };

  return (
    <div
      ref={outerRef}
      data-floating-media="true"
      data-float-seed={resolvedSeed}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative overflow-visible px-4 py-6 sm:px-6 sm:py-7 ${className}`}
      style={{
        perspective: `${ZERO_GRAVITY_BOUNDS.perspectivePx}px`,
        perspectiveOrigin: '50% 50%',
      }}
    >
      {glowRgb && (
        <div
          ref={glowRef}
          aria-hidden="true"
          className="pointer-events-none absolute -inset-3 -z-10 opacity-60 blur-2xl"
          style={{
            willChange: 'transform, opacity',
            background: `radial-gradient(ellipse 72% 66% at 50% 50%, rgba(${glowRgb}, 0.18) 0%, rgba(${glowRgb}, 0.05) 54%, rgba(9, 9, 9, 0) 82%)`,
          }}
        />
      )}
      <div
        ref={plateRef}
        data-floating-plate="true"
        style={{
          willChange: enabled ? 'transform' : undefined,
          transformStyle: 'preserve-3d',
        }}
      >
        {children}
      </div>
    </div>
  );
}

interface EditorialImageProps {
  item: DiaryMediaItem;
  accentColor: string;
  glowRgb?: string;
  floatPhase?: FloatPhase;
  floatSeed?: string;
  className?: string;
  maxHeightClass?: string;
  /** Optional explicit aspect ratio for symmetrical diptychs (only with compatible ratios) */
  frameAspectRatio?: string;
  /** Shows only the discreet editorial tag when a long caption is unnecessary */
  tagOnly?: boolean;
}

/**
 * Exhibition-grade photograph container:
 * - Zero rounded corners, subtle documentary color coherence, zero-gravity 3D organic suspension.
 * - Preserves original aspect ratio cleanly without unnecessary black sidebars.
 * - Static grounded monospaced identifier & European Portuguese caption below (never floating text).
 */
export function EditorialImage({
  item,
  accentColor,
  glowRgb,
  floatPhase = 0,
  floatSeed,
  className = '',
  maxHeightClass = 'max-h-[74vh]',
  frameAspectRatio,
  tagOnly = false,
}: EditorialImageProps) {
  const hasExplicitFrame = Boolean(frameAspectRatio);
  const ratio = frameAspectRatio ?? `${item.width} / ${item.height}`;

  return (
    <figure className={`flex flex-col ${className}`}>
      <FloatingMediaFrame
        floatSeed={floatSeed ?? `img:${item.sourcePath}`}
        floatPhase={floatPhase}
        glowRgb={glowRgb}
      >
        {hasExplicitFrame ? (
          <div
            className={`relative w-full overflow-hidden border border-[#262626]/90 bg-[#0E0E0E] ${maxHeightClass}`}
            style={{ aspectRatio: ratio }}
          >
            <img
              src={item.src}
              alt={item.caption}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              width={item.width}
              height={item.height}
              className="h-full w-full object-cover object-[50%_22%] saturate-[0.94] contrast-[1.03] brightness-[0.99]"
            />
          </div>
        ) : (
          <div className="relative flex w-full justify-center">
            <div className="relative inline-block max-w-full overflow-hidden border border-[#262626]/90 bg-[#0E0E0E]">
              <img
                src={item.src}
                alt={item.caption}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                width={item.width}
                height={item.height}
                className={`block h-auto w-full object-contain ${maxHeightClass} saturate-[0.94] contrast-[1.03] brightness-[0.99]`}
              />
            </div>
          </div>
        )}
      </FloatingMediaFrame>

      <figcaption className="mt-2 border-t border-[#1F1F1F] pt-3">
        <span
          className="font-mono-tech block text-[9.5px] font-medium tracking-[0.18em] uppercase"
          style={{ color: accentColor }}
        >
          {item.editorialTag}
        </span>
        {!tagOnly && (
          <span className="font-editorial mt-1.5 block text-[13.5px] leading-[1.6] text-[#A8A8A8]">
            {item.caption}
          </span>
        )}
      </figcaption>
    </figure>
  );
}

interface EditorialPhotoSequenceProps {
  items: DiaryMediaItem[];
  accentColor: string;
  glowRgb?: string;
  floatPhase?: FloatPhase;
  floatSeed?: string;
  /** Shared clean frame aspect ratio (defaults automatically from first item orientation) */
  frameAspectRatio?: string;
  /** Interval between slow crossfades in milliseconds (default 6500ms) */
  intervalMs?: number;
  className?: string;
  maxHeightClass?: string;
}

/**
 * Calm Editorial Crossfade Sequence for visually similar consecutive photographs:
 * - Displays ONE photograph at a time inside a single exhibition frame with a 1400ms smooth crossfade.
 * - Eliminates visual repetition while honoring ALL 23 original authorized photographs.
 * - Includes discreet monospaced counter (`01 / 04`) and understated manual Prev / Next / Pause controls.
 * - Automatically pauses when scrolled out of view or when `prefers-reduced-motion: reduce` is enabled.
 */
export function EditorialPhotoSequence({
  items,
  accentColor,
  glowRgb,
  floatPhase = 0,
  floatSeed,
  frameAspectRatio,
  intervalMs = 6500,
  className = '',
  maxHeightClass = '',
}: EditorialPhotoSequenceProps) {
  const { reduceMotion } = useReadingMode();
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isInView, setIsInView] = useState(true);

  const safeIndex = items.length > 0 ? activeIndex % items.length : 0;
  const activeItem = items[safeIndex];

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setIsInView(Boolean(entry && entry.isIntersecting));
      },
      { threshold: 0.1 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (items.length <= 1 || isPaused || !isInView || reduceMotion) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % items.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [items.length, isPaused, isInView, reduceMotion, intervalMs]);

  if (items.length === 0 || !activeItem) return null;

  if (items.length === 1) {
    return (
      <EditorialImage
        item={items[0]}
        accentColor={accentColor}
        glowRgb={glowRgb}
        floatPhase={floatPhase}
        frameAspectRatio={frameAspectRatio}
        className={className}
        maxHeightClass={maxHeightClass || 'max-h-[74vh]'}
      />
    );
  }

  const ratio =
    frameAspectRatio ??
    (activeItem.width >= activeItem.height ? '4 / 3' : '3 / 4');

  const formatTwo = (n: number) => String(n).padStart(2, '0');

  return (
    <figure
      ref={containerRef}
      data-photo-sequence="true"
      data-sequence-count={items.length}
      className={`flex flex-col ${className}`}
    >
      <FloatingMediaFrame
        floatSeed={floatSeed ?? `seq:${items[0].sourcePath}`}
        floatPhase={floatPhase}
        glowRgb={glowRgb}
      >
        <div
          className={`relative w-full overflow-hidden border border-[#262626]/90 bg-[#0E0E0E] ${maxHeightClass}`}
          style={{ aspectRatio: ratio }}
        >
          {items.map((item, idx) => {
            const isCurrent = idx === safeIndex;
            return (
              <img
                key={item.sourcePath}
                src={item.src}
                alt={item.caption}
                loading={idx === 0 ? 'eager' : 'lazy'}
                decoding="async"
                referrerPolicy="no-referrer"
                width={item.width}
                height={item.height}
                aria-hidden={!isCurrent}
                className={`absolute inset-0 h-full w-full object-cover object-[50%_24%] saturate-[0.94] contrast-[1.03] brightness-[0.99] transition-opacity duration-[1400ms] ease-in-out motion-reduce:transition-none ${
                  isCurrent ? 'z-10 opacity-100' : 'z-0 opacity-0'
                }`}
              />
            );
          })}

          {/* Discreet sequence counter anchored in bottom-right corner */}
          <div className="font-mono-tech pointer-events-none absolute right-3 bottom-3 z-20 border border-[#2C2C2C]/85 bg-[#0A0A0A]/80 px-2.5 py-1 text-[9.5px] tracking-[0.18em] text-[#E5E5E5] backdrop-blur-xs">
            {formatTwo(safeIndex + 1)} / {formatTwo(items.length)}
          </div>
        </div>
      </FloatingMediaFrame>

      {/* Static Caption & Subtle Manual Sequence Controls */}
      <div className="mt-2.5 flex flex-wrap items-start justify-between gap-3 border-t border-[#1F1F1F] pt-3">
        <figcaption className="min-w-0 flex-1">
          <span
            className="font-mono-tech block text-[9.5px] font-medium tracking-[0.18em] uppercase"
            style={{ color: accentColor }}
          >
            {activeItem.editorialTag} · SEQUÊNCIA ({formatTwo(safeIndex + 1)}/{formatTwo(items.length)})
          </span>
          <span className="font-editorial mt-1.5 block text-[13.5px] leading-[1.6] text-[#A8A8A8]">
            {activeItem.caption}
          </span>
        </figcaption>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveIndex((prev) => (prev - 1 + items.length) % items.length)}
            aria-label="Fotografia anterior da sequência"
            className="inline-flex h-7 w-7 items-center justify-center border border-[#2C2C2C] bg-[#111111] text-[#CFCFCF] transition-colors hover:border-[#787878] hover:text-white focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#EBEBEB]"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setIsPaused((prev) => !prev)}
            aria-label={isPaused ? 'Retomar transição da sequência' : 'Pausar transição da sequência'}
            className="inline-flex h-7 w-7 items-center justify-center border border-[#2C2C2C] bg-[#111111] text-[#CFCFCF] transition-colors hover:border-[#787878] hover:text-white focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#EBEBEB]"
          >
            {isPaused ? (
              <Play className="h-3 w-3" aria-hidden="true" />
            ) : (
              <Pause className="h-3 w-3" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveIndex((prev) => (prev + 1) % items.length)}
            aria-label="Fotografia seguinte da sequência"
            className="inline-flex h-7 w-7 items-center justify-center border border-[#2C2C2C] bg-[#111111] text-[#CFCFCF] transition-colors hover:border-[#787878] hover:text-white focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#EBEBEB]"
          >
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </figure>
  );
}

interface EditorialVideoProps {
  item: DiaryMediaItem;
  accentColor: string;
  glowRgb?: string;
  floatPhase?: FloatPhase;
  floatSeed?: string;
  className?: string;
  maxHeightClass?: string;
  /** Optional explicit container aspect ratio for symmetrical Photo + Video pairings */
  frameAspectRatio?: string;
  /** Flagship exhibition presentation for the AlibiJá Prototype Demonstration */
  featured?: boolean;
  /** Retained for prop compatibility; all videos now play continuously muted without interactive controls */
  silentOnly?: boolean;
}

/**
 * Ambient continuous looping video element integrated into the editorial composition:
 * - Strictly non-interactive: pointer-events: none, zero buttons, zero overlays, zero click listeners,
 *   no controls, no fullscreen, no picture-in-picture, no external player.
 * - Enforces autoplay, loop, muted, playsInline, webkit-playsinline, disablePictureInPicture,
 *   and disableRemotePlayback for Chrome & Safari (desktop and mobile).
 * - Preserves the outer FloatingMediaFrame zero-gravity 3D animation completely untouched.
 * - Uses deferred loading for off-screen videos and pauses/resumes seamlessly via IntersectionObserver
 *   and visibilitychange without performance overhead.
 */
export function EditorialVideo({
  item,
  accentColor,
  glowRgb,
  floatPhase = 1,
  floatSeed,
  className = '',
  maxHeightClass = 'max-h-[68vh]',
  frameAspectRatio,
  featured = false,
}: EditorialVideoProps) {
  const { reduceMotion } = useReadingMode();
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [isNearViewport, setIsNearViewport] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const isInViewRef = useRef(false);
  const reduceMotionRef = useRef(reduceMotion);

  useEffect(() => {
    reduceMotionRef.current = reduceMotion;
  }, [reduceMotion]);

  // Ensure Safari / iOS / Chrome muted & inline DOM attributes are set imperatively on mount
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    video.defaultMuted = true;
    video.loop = true;
    video.playsInline = true;
    video.controls = false;
    video.setAttribute('muted', '');
    video.setAttribute('autoplay', '');
    video.setAttribute('loop', '');
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', 'true');
    video.setAttribute('disablepictureinpicture', '');
    video.setAttribute('disableremoteplayback', '');
    video.setAttribute('controlslist', 'nodownload nofullscreen noremoteplayback noplaybackrate');
  }, [item.src]);

  // Deferred loading observer: begin buffering when within 450px of viewport
  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setIsNearViewport(true);
      return;
    }

    const prefetchObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setIsNearViewport(true);
          prefetchObserver.disconnect();
        }
      },
      { rootMargin: '450px 0px', threshold: 0.01 },
    );

    prefetchObserver.observe(node);
    return () => prefetchObserver.disconnect();
  }, []);

  // Active playback visibility observer: pause off-screen, auto-resume seamlessly when back in view
  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      isInViewRef.current = true;
      setIsInView(true);
      return;
    }

    const playbackObserver = new IntersectionObserver(
      (entries) => {
        const visible = Boolean(entries[0]?.isIntersecting);
        isInViewRef.current = visible;
        setIsInView(visible);
      },
      { rootMargin: '80px 0px', threshold: 0.05 },
    );

    playbackObserver.observe(node);
    return () => playbackObserver.disconnect();
  }, []);

  // Manage playback cleanly across viewport entry/exit, tab visibility, and reading mode
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const ensurePlaying = () => {
      if (!isInViewRef.current || reduceMotionRef.current) return;
      video.muted = true;
      video.defaultMuted = true;
      if (video.paused) {
        const playPromise = video.play();
        if (playPromise !== undefined) {
          playPromise.catch(() => {
            // Browser autoplay policy may defer until first user gesture; retry silently on next event
          });
        }
      }
    };

    if (!isInView || reduceMotion) {
      if (!video.paused) {
        video.pause();
      }
      return;
    }

    if (video.readyState === 0 && isNearViewport) {
      video.load();
    }
    ensurePlaying();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        ensurePlaying();
      } else if (!video.paused) {
        video.pause();
      }
    };

    const handleGestureRetry = () => {
      ensurePlaying();
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pointerdown', handleGestureRetry, { passive: true, once: true });
    window.addEventListener('touchstart', handleGestureRetry, { passive: true, once: true });

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pointerdown', handleGestureRetry);
      window.removeEventListener('touchstart', handleGestureRetry);
    };
  }, [isInView, isNearViewport, reduceMotion]);

  const handleCanPlay = () => {
    const video = videoRef.current;
    if (!video || !isInViewRef.current || reduceMotionRef.current) return;
    video.muted = true;
    if (video.paused) {
      video.play().catch(() => {});
    }
  };

  // Seamless loop safety net for browsers where native loop can occasionally pause at boundary
  const handleEnded = () => {
    const video = videoRef.current;
    if (!video || !isInViewRef.current || reduceMotionRef.current) return;
    video.currentTime = 0;
    video.muted = true;
    video.play().catch(() => {});
  };

  const ratio = frameAspectRatio ?? `${item.width} / ${item.height}`;
  const useCoverFill = Boolean(frameAspectRatio);

  return (
    <figure className={`flex flex-col ${className}`} data-ambient-video-figure="true">
      <FloatingMediaFrame
        floatSeed={floatSeed ?? `vid:${item.sourcePath}`}
        floatPhase={floatPhase}
        glowRgb={glowRgb}
      >
        <div
          ref={containerRef}
          data-ambient-video-frame="true"
          className={`pointer-events-none relative mx-auto w-full select-none overflow-hidden border bg-[#0C0C0C] ${
            featured ? 'border-[#303030]' : 'border-[#262626]/90'
          }`}
        >
          <div
            className={`pointer-events-none relative mx-auto w-full select-none overflow-hidden bg-[#080808] ${maxHeightClass}`}
            style={{ aspectRatio: ratio }}
          >
            <video
              ref={videoRef}
              src={item.src}
              autoPlay
              loop
              muted
              playsInline
              disablePictureInPicture
              disableRemotePlayback
              controls={false}
              preload={isNearViewport ? 'auto' : 'none'}
              tabIndex={-1}
              aria-hidden="true"
              onLoadedData={handleCanPlay}
              onCanPlay={handleCanPlay}
              onEnded={handleEnded}
              style={{ pointerEvents: 'none' }}
              className={`pointer-events-none h-full w-full select-none ${
                useCoverFill ? 'object-cover object-center' : 'object-contain'
              }`}
            />
          </div>
        </div>
      </FloatingMediaFrame>

      {/* Discreet static editorial caption cleanly aligned below video (zero interactive controls) */}
      <figcaption className="mt-2.5 border-t border-[#1F1F1F] pt-3">
        <span
          className="font-mono-tech block text-[9.5px] font-medium tracking-[0.18em] uppercase"
          style={{ color: accentColor }}
        >
          {item.editorialTag} · REGISTO EM MOVIMENTO CONTÍNUO
        </span>
        <span className="font-editorial mt-1.5 block text-[13.5px] leading-[1.6] text-[#A8A8A8]">
          {item.caption}
        </span>
      </figcaption>
    </figure>
  );
}
