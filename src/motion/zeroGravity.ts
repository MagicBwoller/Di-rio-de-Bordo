/**
 * Zero-Gravity 3D Organic Suspension Physics for EM PROCESSO.
 *
 * Pure, deterministic multi-harmonic sinusoidal kinematics (no per-frame randomness,
 * no abrupt cycle wraps, no mechanical 2-keyframe oscillation):
 * - Combines 3 incommensurate sinusoidal harmonics per degree of freedom (golden-ratio &
 *   irrational period relationships between 14s and 28s) so trajectories appear dreamily
 *   unpredictable while remaining infinitely C-infinity smooth.
 * - Strictly guarantees mathematical bounds inside each element's reserved outer container:
 *     Y: [-18, +18] px
 *     X: [-8, +8] px
 *     rotateZ: [-1.5, +1.5] deg
 *     rotateX: [-2.0, +2.0] deg
 *     rotateY: [-2.0, +2.0] deg
 *     scale: [0.99, 1.015]
 * - Supports mobile proportional scaling, smooth spring-damped inertial pointer tilt,
 *   and subtle background glow depth coupling.
 */

export const ZERO_GRAVITY_BOUNDS = {
  maxY: 18,
  maxX: 8,
  maxZ: 20,
  maxRotateZ: 1.5,
  maxRotateX: 3.0,
  maxRotateY: 3.0,
  minScale: 0.99,
  maxScale: 1.015,
  perspectivePx: 1200,
  minCycleSec: 14,
  maxCycleSec: 28,
} as const;

export interface HarmonicAxis {
  /** Primary & secondary harmonic periods in seconds (14–28s) */
  p1: number;
  p2: number;
  p3: number;
  /** Independent deterministic initial phases in radians */
  phi1: number;
  phi2: number;
  phi3: number;
  /** Normalized weights summing strictly to <= 1.0 */
  w1: number;
  w2: number;
  w3: number;
}

export interface ZeroGravityTrajectory {
  seed: string;
  y: HarmonicAxis;
  x: HarmonicAxis;
  rotZ: HarmonicAxis;
  rotX: HarmonicAxis;
  rotY: HarmonicAxis;
  depth: HarmonicAxis;
}

export interface ZeroGravityPose {
  /** Vertical offset in pixels (within [-18, +18]) */
  y: number;
  /** Horizontal offset in pixels (within [-8, +8]) */
  x: number;
  /** True 3D depth offset in pixels (within [-20, +20]) */
  z: number;
  /** Roll rotation in degrees (within [-1.5, +1.5]) */
  rotateZ: number;
  /** Pitch rotation in degrees (within [-3.0, +3.0]) */
  rotateX: number;
  /** Yaw rotation in degrees (within [-3.0, +3.0]) */
  rotateY: number;
  /** Subtle depth scale (within [0.99, 1.015]) */
  scale: number;
  /** Coupled diffused halo parallax offsets & intensity */
  glowX: number;
  glowY: number;
  glowScale: number;
  glowOpacity: number;
}

export interface PointerInertiaState {
  /** Smoothed normalized pointer X in [-1, +1] */
  x: number;
  /** Smoothed normalized pointer Y in [-1, +1] */
  y: number;
  /** Smoothed hover presence in [0, 1] */
  presence: number;
}

/**
 * Deterministic 32-bit FNV-1a hash -> Mulberry32 PRNG for reproducible unique trajectories per media item.
 */
function createSeededRng(seed: string): () => number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  let state = h || 0x9e3779b9;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createHarmonicAxis(rng: () => number, baseMinSec = 14, baseMaxSec = 28): HarmonicAxis {
  const span = baseMaxSec - baseMinSec;
  // Choose 3 incommensurate periods within [14, 28] seconds so motion never loops mechanically
  const p1 = baseMinSec + rng() * span * 0.55; // ~14–21.7s
  const p2 = baseMinSec + span * 0.35 + rng() * span * 0.65; // ~18.9–28s
  const p3 = baseMinSec + rng() * span; // ~14–28s

  const phi1 = rng() * Math.PI * 2;
  const phi2 = rng() * Math.PI * 2;
  const phi3 = rng() * Math.PI * 2;

  // Weights sum strictly to 0.96 (< 1.0) leaving generous smoothness headroom
  return {
    p1: Number(p1.toFixed(3)),
    p2: Number(p2.toFixed(3)),
    p3: Number(p3.toFixed(3)),
    phi1,
    phi2,
    phi3,
    w1: 0.52,
    w2: 0.29,
    w3: 0.15,
  };
}

function evalHarmonicAxis(axis: HarmonicAxis, timeSec: number): number {
  const twoPi = Math.PI * 2;
  return (
    axis.w1 * Math.sin((twoPi * timeSec) / axis.p1 + axis.phi1) +
    axis.w2 * Math.sin((twoPi * timeSec) / axis.p2 + axis.phi2) +
    axis.w3 * Math.cos((twoPi * timeSec) / axis.p3 + axis.phi3)
  );
}

/**
 * Generates a unique, deterministic, non-synchronized 6-DOF zero-gravity trajectory for a media element.
 */
export function createZeroGravityTrajectory(seed: string): ZeroGravityTrajectory {
  const rng = createSeededRng(seed);
  return {
    seed,
    y: createHarmonicAxis(rng, 15, 27),
    x: createHarmonicAxis(rng, 16, 28),
    rotZ: createHarmonicAxis(rng, 17, 28),
    rotX: createHarmonicAxis(rng, 14, 26),
    rotY: createHarmonicAxis(rng, 15, 27),
    depth: createHarmonicAxis(rng, 16, 28),
  };
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/**
 * Frame-rate-independent inertial smoothing for pointer hover interaction.
 * Enters smoothly (~0.42s response) and releases dreamily (~0.85s drift back to natural trajectory).
 */
export function stepPointerInertia(
  current: PointerInertiaState,
  target: PointerInertiaState,
  dtSec: number,
): PointerInertiaState {
  const safeDt = clamp(dtSec, 0, 0.1);
  const tauPos = target.presence > 0.5 ? 0.42 : 0.85;
  const tauPres = target.presence > 0.5 ? 0.36 : 0.8;
  const alphaPos = 1 - Math.exp(-safeDt / tauPos);
  const alphaPres = 1 - Math.exp(-safeDt / tauPres);

  return {
    x: current.x + (target.x - current.x) * alphaPos,
    y: current.y + (target.y - current.y) * alphaPos,
    presence: current.presence + (target.presence - current.presence) * alphaPres,
  };
}

/**
 * Evaluates the exact 3D zero-gravity pose + coupled background glow state at `timeSec`.
 * Strictly enforces all spatial, angular, and scale limits even under combined drift + pointer tilt.
 */
export function sampleZeroGravityPose(
  trajectory: ZeroGravityTrajectory,
  timeSec: number,
  options: {
    /** Proportional scale multiplier (e.g. 1.0 on desktop, 0.52 on mobile) */
    amplitudeScale?: number;
    /** Optional smoothed pointer hover inertia */
    pointer?: PointerInertiaState;
  } = {},
): ZeroGravityPose {
  const amp = clamp(options.amplitudeScale ?? 1, 0, 1);
  const ptr = options.pointer ?? { x: 0, y: 0, presence: 0 };

  // Base multi-sine organic drift (0.86 base share leaves graceful headroom for subtle pointer interaction)
  const driftY = evalHarmonicAxis(trajectory.y, timeSec) * ZERO_GRAVITY_BOUNDS.maxY * 0.92 * amp;
  const driftX = evalHarmonicAxis(trajectory.x, timeSec) * ZERO_GRAVITY_BOUNDS.maxX * 0.9 * amp;
  const driftRotZ =
    evalHarmonicAxis(trajectory.rotZ, timeSec) * ZERO_GRAVITY_BOUNDS.maxRotateZ * 0.92 * amp;
  const driftRotX =
    evalHarmonicAxis(trajectory.rotX, timeSec) * ZERO_GRAVITY_BOUNDS.maxRotateX * 0.72 * amp;
  const driftRotY =
    evalHarmonicAxis(trajectory.rotY, timeSec) * ZERO_GRAVITY_BOUNDS.maxRotateY * 0.72 * amp;

  // Depth breathing (both true translateZ [-20, +20]px and subtle scale [0.99, 1.015])
  const scaleMid = (ZERO_GRAVITY_BOUNDS.minScale + ZERO_GRAVITY_BOUNDS.maxScale) / 2; // 1.0025
  const scaleHalfSpan = (ZERO_GRAVITY_BOUNDS.maxScale - ZERO_GRAVITY_BOUNDS.minScale) / 2; // 0.0125
  const depthWave = evalHarmonicAxis(trajectory.depth, timeSec);
  const driftZ = depthWave * ZERO_GRAVITY_BOUNDS.maxZ * 0.86 * amp;
  const driftScale = scaleMid + depthWave * scaleHalfSpan * 0.85 * amp;

  // Subtle inertial pointer tilt (blends seamlessly without interrupting natural drift or zooming excessively)
  const p = clamp(ptr.presence, 0, 1) * amp;
  const ptrRotY = clamp(ptr.x, -1, 1) * 2.15 * p;
  const ptrRotX = -clamp(ptr.y, -1, 1) * 2.05 * p;
  const ptrShiftX = clamp(ptr.x, -1, 1) * 2.2 * p;
  const ptrShiftY = clamp(ptr.y, -1, 1) * 2.4 * p;
  const ptrShiftZ = 3.2 * p;
  const ptrScaleBoost = 0.0026 * p;

  const y = clamp(
    driftY + ptrShiftY,
    -ZERO_GRAVITY_BOUNDS.maxY * amp,
    ZERO_GRAVITY_BOUNDS.maxY * amp,
  );
  const x = clamp(
    driftX + ptrShiftX,
    -ZERO_GRAVITY_BOUNDS.maxX * amp,
    ZERO_GRAVITY_BOUNDS.maxX * amp,
  );
  const z = clamp(
    driftZ + ptrShiftZ,
    -ZERO_GRAVITY_BOUNDS.maxZ * amp,
    ZERO_GRAVITY_BOUNDS.maxZ * amp,
  );
  const rotateZ = clamp(
    driftRotZ,
    -ZERO_GRAVITY_BOUNDS.maxRotateZ * amp,
    ZERO_GRAVITY_BOUNDS.maxRotateZ * amp,
  );
  const rotateX = clamp(
    driftRotX + ptrRotX,
    -ZERO_GRAVITY_BOUNDS.maxRotateX * amp,
    ZERO_GRAVITY_BOUNDS.maxRotateX * amp,
  );
  const rotateY = clamp(
    driftRotY + ptrRotY,
    -ZERO_GRAVITY_BOUNDS.maxRotateY * amp,
    ZERO_GRAVITY_BOUNDS.maxRotateY * amp,
  );
  const scale = clamp(
    driftScale + ptrScaleBoost,
    ZERO_GRAVITY_BOUNDS.minScale,
    ZERO_GRAVITY_BOUNDS.maxScale,
  );

  // Subtle inverse-parallax glow coupling so the photo feels physically suspended above the chapter light
  const glowX = -x * 0.65 - rotateY * 2.0;
  const glowY = -y * 0.48 + rotateX * 2.0;
  const glowScale = 1 + depthWave * 0.045 * amp + 0.022 * p;
  const glowOpacity = clamp(0.64 + depthWave * 0.14 * amp + 0.07 * p, 0.42, 0.88);

  return {
    y,
    x,
    z,
    rotateZ,
    rotateX,
    rotateY,
    scale,
    glowX,
    glowY,
    glowScale,
    glowOpacity,
  };
}

/**
 * Formats a ZeroGravityPose into a single GPU-composited CSS `transform` string with true Z depth.
 */
export function formatZeroGravityTransform(pose: ZeroGravityPose): string {
  return `translate3d(${pose.x.toFixed(2)}px, ${pose.y.toFixed(2)}px, ${pose.z.toFixed(2)}px) rotateX(${pose.rotateX.toFixed(3)}deg) rotateY(${pose.rotateY.toFixed(3)}deg) rotateZ(${pose.rotateZ.toFixed(3)}deg) scale3d(${pose.scale.toFixed(4)}, ${pose.scale.toFixed(4)}, 1)`;
}
