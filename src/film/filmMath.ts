/**
 * Pure mathematical engine for the 35mm deformable film ribbon, scroll inertia,
 * shared-element transition state machine, and semantic cosine similarity.
 * Zero Three.js or DOM dependencies so every function is fast and unit-testable.
 */

export const PROJECT_COUNT = 13;

// Authentic 35mm film strip geometry constants in world units
export const FILM_HEIGHT = 2.42; // 35mm full strip height
export const FRAME_WIDTH = 2.46; // 36mm image gate width (3:2 ratio)
export const FRAME_HEIGHT = 1.64; // 24mm image gate height (3:2 ratio)
export const FRAME_GAP = 0.14; // 2mm inter-frame divider
export const FRAME_PITCH = FRAME_WIDTH + FRAME_GAP; // 2.60 world units per frame
export const VISIBLE_SLOTS = 11; // Renders -5..+5 around central slot so strip extends far past viewport edges

// Inner 3:2 photographic window bounds in per-slot UV space [0..1]
export const APERTURE_U_MIN = (FRAME_GAP * 0.5) / FRAME_PITCH; // ~0.0269
export const APERTURE_U_MAX = 1 - APERTURE_U_MIN; // ~0.9731
export const APERTURE_V_MIN = (FILM_HEIGHT - FRAME_HEIGHT) / (2 * FILM_HEIGHT); // ~0.1612
export const APERTURE_V_MAX = 1 - APERTURE_V_MIN; // ~0.8388

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface CrossSection {
  center: Vec3;
  tangent: Vec3;
  up: Vec3; // cross-section vertical vector along film height
  normal: Vec3; // front-facing surface normal
  roll: number;
}

export interface ScrollState {
  target: number; // in frame pitch units (unbounded float)
  current: number; // smoothly interpolated scroll position
  velocity: number; // smoothed signed velocity (frames/sec)
}

export type AppInteractionState = 'HOME' | 'OPENING' | 'PROJECT' | 'CLOSING';

export type TransitionEvent =
  | { type: 'START_OPEN'; slot: number; projectIndex: number }
  | { type: 'FINISH_OPEN' }
  | { type: 'SWITCH_PROJECT'; projectIndex: number; slotDelta: number }
  | { type: 'START_CLOSE' }
  | { type: 'FINISH_CLOSE' };

export interface InteractionMachineState {
  phase: AppInteractionState;
  selectedSlot: number | null;
  selectedProjectIndex: number;
}

export function createInitialMachineState(): InteractionMachineState {
  return {
    phase: 'HOME',
    selectedSlot: null,
    selectedProjectIndex: 0,
  };
}

/**
 * Explicit interaction state machine guarding against conflicting animations or double-clicks.
 */
export function transitionStateReducer(
  state: InteractionMachineState,
  event: TransitionEvent,
): InteractionMachineState {
  switch (event.type) {
    case 'START_OPEN':
      if (state.phase !== 'HOME') return state;
      return {
        phase: 'OPENING',
        selectedSlot: event.slot,
        selectedProjectIndex: wrapProjectIndex(event.projectIndex),
      };
    case 'FINISH_OPEN':
      if (state.phase !== 'OPENING') return state;
      return {
        ...state,
        phase: 'PROJECT',
      };
    case 'SWITCH_PROJECT':
      if (state.phase !== 'PROJECT') return state;
      return {
        ...state,
        selectedSlot:
          state.selectedSlot !== null ? state.selectedSlot + event.slotDelta : null,
        selectedProjectIndex: wrapProjectIndex(event.projectIndex),
      };
    case 'START_CLOSE':
      if (state.phase !== 'PROJECT') return state;
      return {
        ...state,
        phase: 'CLOSING',
      };
    case 'FINISH_CLOSE':
      if (state.phase !== 'CLOSING') return state;
      return {
        ...state,
        phase: 'HOME',
        selectedSlot: null,
      };
    default:
      return state;
  }
}

/**
 * Infinite seamless modulo mapping from any integer slot (positive or negative) to 0..12.
 */
export function wrapProjectIndex(slot: number): number {
  const m = slot % PROJECT_COUNT;
  const wrapped = m < 0 ? m + PROJECT_COUNT : m;
  return wrapped === 0 ? 0 : wrapped;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Frame-rate-independent exponential damping step for continuous film scrolling.
 */
export function stepScrollPhysics(
  state: ScrollState,
  dt: number,
  options?: { dampPos?: number; dampVel?: number },
): ScrollState {
  const safeDt = clamp(dt, 0.0001, 0.05);
  const dampPos = options?.dampPos ?? 5.0;
  const dampVel = options?.dampVel ?? 5.8;

  const alphaPos = 1 - Math.exp(-dampPos * safeDt);
  const prevCurrent = state.current;
  const nextCurrent = prevCurrent + (state.target - prevCurrent) * alphaPos;

  const instantVel = (nextCurrent - prevCurrent) / safeDt;
  const alphaVel = 1 - Math.exp(-dampVel * safeDt);
  const nextVelocity = state.velocity + (instantVel - state.velocity) * alphaVel;

  return {
    target: state.target,
    current: nextCurrent,
    velocity: Math.abs(nextVelocity) < 0.0005 ? 0 : nextVelocity,
  };
}

/**
 * Evaluates the 3D centerline P(s) of the flexible analog film ribbon.
 * `s` is the horizontal arc coordinate relative to the screen center (in world units).
 * Engineered to reproduce the organic, fluid, water-like 3D spatial curvature of HOLMCHROME
 * both at rest and under scroll inertia.
 */
export function evaluateCenterline(
  s: number,
  scrollPos: number,
  velocity: number,
  time: number,
  responsiveScale = 1,
): Vec3 {
  const velAbs = Math.min(Math.abs(velocity), 3.8);
  const velSigned = clamp(velocity, -3.8, 3.8);

  // Traveling organic phase linked to film progression + calm continuous water-like breathing
  const phase = scrollPos * 0.56;
  const drift = time * 0.34;

  // Sculptural resting 3D wave + fluid elastic amplification driven smoothly by scroll velocity
  const ampY = (0.50 + velAbs * 0.28) * responsiveScale;
  const ampZ = (1.36 + velAbs * 0.52) * responsiveScale;

  // Multi-frequency compound organic wave (vertical + depth) for fluid ribbon motion
  const y =
    ampY *
      (0.64 * Math.sin(0.35 * s + phase + drift) +
        0.26 * Math.cos(0.63 * s - phase * 0.52 + 0.85 - drift * 0.45) +
        0.10 * Math.sin(0.92 * s + phase * 0.35 + drift * 0.65)) +
    velSigned * 0.08 * Math.sin(0.48 * s + 0.35) * responsiveScale;

  const zWave =
    ampZ *
    (0.62 * Math.cos(0.32 * s + phase * 0.82 + 0.44 + drift * 0.52) +
      0.28 * Math.sin(0.58 * s + phase * 0.46 - 0.48 - drift * 0.38) +
      0.10 * Math.cos(0.86 * s - phase * 0.32 + drift * 0.42));

  // Panoramic spatial depth arc so outer frames curve away naturally in perspective
  const edgeCurve = -0.0165 * s * s;
  const z = zWave + edgeCurve;

  // Gentle elastic horizontal compression coupled to wave slope & scroll momentum
  const x = s * 0.945 - 0.11 * velSigned * Math.sin(0.35 * s + phase) * responsiveScale;

  return { x, y, z };
}

function normalizeVec3(v: Vec3): Vec3 {
  const len = Math.hypot(v.x, v.y, v.z);
  if (len < 1e-8) return { x: 0, y: 0, z: 1 };
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

function crossVec3(a: Vec3, b: Vec3): Vec3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

/**
 * Computes the complete orthonormal cross-section frame (center, tangent, up, normal)
 * with fluid velocity-responsive 3D torsion along the film's horizontal axis.
 */
export function evaluateRibbonCrossSection(
  s: number,
  scrollPos: number,
  velocity: number,
  time: number,
  responsiveScale = 1,
): CrossSection {
  const eps = 0.025;
  const p = evaluateCenterline(s, scrollPos, velocity, time, responsiveScale);
  const pPrev = evaluateCenterline(s - eps, scrollPos, velocity, time, responsiveScale);
  const pNext = evaluateCenterline(s + eps, scrollPos, velocity, time, responsiveScale);

  const tangent = normalizeVec3({
    x: pNext.x - pPrev.x,
    y: pNext.y - pPrev.y,
    z: pNext.z - pPrev.z,
  });

  // Base vertical vector orthogonal to tangent using world up (0, 1, 0)
  const dotUp = tangent.y;
  const baseUp = normalizeVec3({
    x: -tangent.x * dotUp,
    y: 1 - tangent.y * dotUp,
    z: -tangent.z * dotUp,
  });

  // Base front normal pointing toward +Z viewer: tangent × baseUp
  const baseNormal = normalizeVec3(crossVec3(tangent, baseUp));

  // Organic fluid torsion/roll around the local tangent axis
  const velAbs = Math.min(Math.abs(velocity), 3.8);
  const velSigned = clamp(velocity, -3.8, 3.8);
  const phase = scrollPos * 0.56;
  const roll =
    (0.22 + velAbs * 0.16) * Math.sin(0.39 * s + phase * 0.88 + 1.05 + time * 0.28) +
    0.055 * Math.cos(0.71 * s - phase * 0.42 + time * 0.19) +
    velSigned * 0.085 * Math.cos(0.32 * s + 0.28);

  const cosR = Math.cos(roll);
  const sinR = Math.sin(roll);

  // Rotate baseUp and baseNormal around tangent by roll
  const up: Vec3 = {
    x: baseUp.x * cosR + baseNormal.x * sinR,
    y: baseUp.y * cosR + baseNormal.y * sinR,
    z: baseUp.z * cosR + baseNormal.z * sinR,
  };

  const normal: Vec3 = {
    x: baseNormal.x * cosR - baseUp.x * sinR,
    y: baseNormal.y * cosR - baseUp.y * sinR,
    z: baseNormal.z * cosR - baseUp.z * sinR,
  };

  return {
    center: p,
    tangent,
    up,
    normal,
    roll,
  };
}

/**
 * Evaluates a point on the continuous 35mm film surface for longitudinal coordinate `s`
 * and normalized vertical coordinate `vNorm ∈ [0, 1]` (0 = bottom edge, 1 = top edge).
 */
export function evaluateFilmSurfacePoint(
  s: number,
  vNorm: number,
  scrollPos: number,
  velocity: number,
  time: number,
  responsiveScale = 1,
): { position: Vec3; normal: Vec3 } {
  const cs = evaluateRibbonCrossSection(s, scrollPos, velocity, time, responsiveScale);
  const vOffset = (vNorm - 0.5) * FILM_HEIGHT * responsiveScale;
  return {
    position: {
      x: cs.center.x + cs.up.x * vOffset,
      y: cs.center.y + cs.up.y * vOffset,
      z: cs.center.z + cs.up.z * vOffset,
    },
    normal: cs.normal,
  };
}

/**
 * Evaluates a vertex inside a specific frame slot's 3:2 photographic aperture.
 * `uAper ∈ [0, 1]` spans left-to-right across the #B8B8B8 window.
 * `vAper ∈ [0, 1]` spans bottom-to-top across the #B8B8B8 window.
 */
export function evaluateApertureVertex(
  slot: number,
  uAper: number,
  vAper: number,
  scrollPos: number,
  velocity: number,
  time: number,
  responsiveScale = 1,
): { position: Vec3; normal: Vec3 } {
  const uSlot = lerp(APERTURE_U_MIN, APERTURE_U_MAX, uAper);
  const vSlot = lerp(APERTURE_V_MIN, APERTURE_V_MAX, vAper);
  const slotCenterS = (slot - scrollPos) * FRAME_PITCH;
  const s = slotCenterS + (uSlot - 0.5) * FRAME_PITCH;
  return evaluateFilmSurfacePoint(s, vSlot, scrollPos, velocity, time, responsiveScale);
}

/**
 * Checks whether a per-slot UV point falls inside the selectable 3:2 photographic aperture.
 */
export function isInsideAperture(uSlot: number, vSlot: number): boolean {
  return (
    uSlot >= APERTURE_U_MIN &&
    uSlot <= APERTURE_U_MAX &&
    vSlot >= APERTURE_V_MIN &&
    vSlot <= APERTURE_V_MAX
  );
}

/**
 * Smoothly interpolates per-frame interactive color blend factors [0..1] over ~420ms.
 * A frame transitions toward its interactive color (1) when hovered, scroll-active, or selected,
 * and smoothly restores its default matte color (0) otherwise without interruption.
 */
export function stepFrameColorMixes(
  mixes: Float32Array,
  activeProjectIndex: number,
  hoveredProjectIndex: number | null,
  selectedProjectIndex: number | null,
  dt: number,
  rate = 7.4, // ~420ms smooth exponential settle (e^(-7.4 * 0.42) ≈ 0.045)
): void {
  const safeDt = clamp(dt, 0.0001, 0.05);
  const alpha = 1 - Math.exp(-rate * safeDt);
  for (let i = 0; i < mixes.length; i++) {
    const isInteractive =
      i === activeProjectIndex ||
      i === hoveredProjectIndex ||
      i === selectedProjectIndex;
    const target = isInteractive ? 1 : 0;
    const next = mixes[i] + (target - mixes[i]) * alpha;
    mixes[i] = Math.abs(target - next) < 0.0008 ? target : next;
  }
}

/**
 * Computes exact cosine similarity between two embedding vectors (for gemini-embedding-2 ranking).
 */
export function cosineSimilarity(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  if (len === 0) return 0;
  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (let i = 0; i < len; i++) {
    const va = a[i];
    const vb = b[i];
    dot += va * vb;
    magA += va * va;
    magB += vb * vb;
  }
  const denom = Math.sqrt(magA) * Math.sqrt(magB);
  if (denom < 1e-12) return 0;
  return dot / denom;
}
