/**
 * Adaptive Soundtrack Configuration for EM PROCESSO.
 *
 * Maps the 8 emotional environments of the academic diary to the 8 real authorized
 * C418 Minecraft recordings bundled in /public/audio/music/.
 * Per-track gainAdjust factors are calibrated from measured RMS/mean_volume loudness
 * (via ffmpeg volumedetect) targeting a uniform -22.5 dB reference so quiet Volume Alpha
 * piano pieces and denser Volume Beta synth pieces transition with zero loudness jumps.
 */

export const C418_ALBUM_URLS = {
  volumeAlpha: 'https://c418.bandcamp.com/album/minecraft-volume-alpha',
  volumeBeta: 'https://c418.bandcamp.com/album/minecraft-volume-beta',
} as const;

export type SoundEnvironmentId =
  | 'descoberta'
  | 'memoria'
  | 'aprendizagem'
  | 'criatividade'
  | 'convivio'
  | 'exploracao'
  | 'adaptacao'
  | 'reflexao';

export type MinecraftTrackId =
  | 'aria-math'
  | 'wet-hands'
  | 'haggstrom'
  | 'biome-fest'
  | 'living-mice'
  | 'taswell'
  | 'subwoofer-lullaby'
  | 'sweden';

export type AudioEngineState =
  | 'HOME'
  | 'OPENING'
  | 'CHAPTER_ACTIVE'
  | 'CHAPTER_TRANSITION'
  | 'CLOSING'
  | 'AUDIO_PAUSED'
  | 'MUSIC_MUTED';

export interface MusicTrackConfig {
  id: MinecraftTrackId;
  environmentId: SoundEnvironmentId;
  environmentCode: string; // "01".."08"
  environmentName: string; // e.g. "DESCOBERTA"
  title: string;
  composer: 'C418';
  album: 'Minecraft – Volume Alpha' | 'Minecraft – Volume Beta';
  albumUrl: string;
  /** Served static local path inside /public/audio/music/ */
  filePath: string;
  /** Exact measured duration in seconds */
  durationSec: number;
  /** Assigned website contexts ("HOME" and/or "01".."13") */
  chapters: readonly string[];
  /** Human-readable chapter range label in European Portuguese */
  chapterRangeLabel: string;
  /** Emotional atmosphere description in European Portuguese */
  mood: string;
  /** Measured track mean loudness (dB) from volumedetect */
  measuredMeanDb: number;
  /** Calibrated linear gain multiplier normalizing all 8 tracks to uniform -22.5 dB reference */
  gainAdjust: number;
  /** Default equal-power crossfade duration when entering this environment (5.0–8.0s) */
  crossfadeSec: number;
  /** Natural breathing pause in seconds after the full track ends before gentle replay */
  naturalPauseSec: number;
}

/** Calm reading-level base gain on the Music Bus (keeps background gentle at ~22–28% perceived loudness) */
export const MUSIC_BUS_BASE_GAIN = 0.42;

/** Video ducking attenuation (~-15.9 dB) & smooth ramp times */
export const VIDEO_DUCK_GAIN = 0.16;
export const VIDEO_DUCK_DOWN_SEC = 0.55;
export const VIDEO_DUCK_UP_SEC = 2.0;

/** Default master volume persisted in localStorage (0..1) */
export const DEFAULT_MASTER_VOLUME = 0.72;

export const MUSIC_ENVIRONMENTS: readonly MusicTrackConfig[] = [
  {
    id: 'aria-math',
    environmentId: 'descoberta',
    environmentCode: '01',
    environmentName: 'DESCOBERTA',
    title: 'Aria Math',
    composer: 'C418',
    album: 'Minecraft – Volume Beta',
    albumUrl: C418_ALBUM_URLS.volumeBeta,
    filePath: '/audio/music/aria-math.mp3',
    durationSec: 310.1,
    chapters: ['HOME', '01'],
    chapterRangeLabel: 'Início · Cap. 01',
    mood: 'Abertura luminosa, curiosidade e descoberta',
    measuredMeanDb: -15.2,
    gainAdjust: 0.432,
    crossfadeSec: 6.5,
    naturalPauseSec: 3.0,
  },
  {
    id: 'wet-hands',
    environmentId: 'memoria',
    environmentCode: '02',
    environmentName: 'MEMÓRIA',
    title: 'Wet Hands',
    composer: 'C418',
    album: 'Minecraft – Volume Alpha',
    albumUrl: C418_ALBUM_URLS.volumeAlpha,
    filePath: '/audio/music/wet-hands.mp3',
    durationSec: 90.25,
    chapters: ['02'],
    chapterRangeLabel: 'Cap. 02',
    mood: 'Piano intimista, infância e memória afetiva',
    measuredMeanDb: -27.2,
    gainAdjust: 1.72,
    crossfadeSec: 6.0,
    naturalPauseSec: 3.2,
  },
  {
    id: 'haggstrom',
    environmentId: 'aprendizagem',
    environmentCode: '03',
    environmentName: 'APRENDIZAGEM',
    title: 'Haggstrom',
    composer: 'C418',
    album: 'Minecraft – Volume Alpha',
    albumUrl: C418_ALBUM_URLS.volumeAlpha,
    filePath: '/audio/music/haggstrom.mp3',
    durationSec: 204.2,
    chapters: ['03', '04'],
    chapterRangeLabel: 'Caps. 03–04',
    mood: 'Clareza metodológica, investigação e aprendizagem',
    measuredMeanDb: -28.1,
    gainAdjust: 1.91,
    crossfadeSec: 6.5,
    naturalPauseSec: 3.0,
  },
  {
    id: 'biome-fest',
    environmentId: 'criatividade',
    environmentCode: '04',
    environmentName: 'CRIATIVIDADE',
    title: 'Biome Fest',
    composer: 'C418',
    album: 'Minecraft – Volume Beta',
    albumUrl: C418_ALBUM_URLS.volumeBeta,
    filePath: '/audio/music/biome-fest.mp3',
    durationSec: 378.12,
    chapters: ['05', '06'],
    chapterRangeLabel: 'Caps. 05–06',
    mood: 'Imaginação, ideação responsável e prototipagem',
    measuredMeanDb: -16.1,
    gainAdjust: 0.479,
    crossfadeSec: 7.0,
    naturalPauseSec: 3.0,
  },
  {
    id: 'living-mice',
    environmentId: 'convivio',
    environmentCode: '05',
    environmentName: 'CONVÍVIO',
    title: 'Living Mice',
    composer: 'C418',
    album: 'Minecraft – Volume Alpha',
    albumUrl: C418_ALBUM_URLS.volumeAlpha,
    filePath: '/audio/music/living-mice.mp3',
    durationSec: 177.71,
    chapters: ['07'],
    chapterRangeLabel: 'Cap. 07',
    mood: 'Proximidade humana, colaboração e quotidiano',
    measuredMeanDb: -28.6,
    gainAdjust: 2.02,
    crossfadeSec: 6.5,
    naturalPauseSec: 3.0,
  },
  {
    id: 'taswell',
    environmentId: 'exploracao',
    environmentCode: '06',
    environmentName: 'EXPLORAÇÃO',
    title: 'Taswell',
    composer: 'C418',
    album: 'Minecraft – Volume Beta',
    albumUrl: C418_ALBUM_URLS.volumeBeta,
    filePath: '/audio/music/taswell.mp3',
    durationSec: 515.55,
    chapters: ['08', '09'],
    chapterRangeLabel: 'Caps. 08–09',
    mood: 'Horizonte aberto, estratégia e internacionalização',
    measuredMeanDb: -16.0,
    gainAdjust: 0.473,
    crossfadeSec: 7.5,
    naturalPauseSec: 3.4,
  },
  {
    id: 'subwoofer-lullaby',
    environmentId: 'adaptacao',
    environmentCode: '07',
    environmentName: 'ADAPTAÇÃO',
    title: 'Subwoofer Lullaby',
    composer: 'C418',
    album: 'Minecraft – Volume Alpha',
    albumUrl: C418_ALBUM_URLS.volumeAlpha,
    filePath: '/audio/music/subwoofer-lullaby.mp3',
    durationSec: 208.77,
    chapters: ['10', '11'],
    chapterRangeLabel: 'Caps. 10–11',
    mood: 'Serenidade analítica, resposta ao Curveball e adaptação',
    measuredMeanDb: -27.6,
    gainAdjust: 1.8,
    crossfadeSec: 7.0,
    naturalPauseSec: 3.2,
  },
  {
    id: 'sweden',
    environmentId: 'reflexao',
    environmentCode: '08',
    environmentName: 'REFLEXÃO',
    title: 'Sweden',
    composer: 'C418',
    album: 'Minecraft – Volume Alpha',
    albumUrl: C418_ALBUM_URLS.volumeAlpha,
    filePath: '/audio/music/sweden.mp3',
    durationSec: 215.72,
    chapters: ['12', '13'],
    chapterRangeLabel: 'Caps. 12–13',
    mood: 'Nostalgia serena, síntese do percurso e conclusão',
    measuredMeanDb: -25.8,
    gainAdjust: 1.46,
    crossfadeSec: 7.5,
    naturalPauseSec: 3.5,
  },
] as const;

export const CHAPTER_SOUNDTRACK_MAP: Record<string, MinecraftTrackId> = {
  HOME: 'aria-math',
  '01': 'aria-math',
  '02': 'wet-hands',
  '03': 'haggstrom',
  '04': 'haggstrom',
  '05': 'biome-fest',
  '06': 'biome-fest',
  '07': 'living-mice',
  '08': 'taswell',
  '09': 'taswell',
  '10': 'subwoofer-lullaby',
  '11': 'subwoofer-lullaby',
  '12': 'sweden',
  '13': 'sweden',
};

const TRACK_BY_ID = new Map<MinecraftTrackId, MusicTrackConfig>(
  MUSIC_ENVIRONMENTS.map((entry) => [entry.id, entry]),
);

export function getTrackById(id: MinecraftTrackId): MusicTrackConfig {
  return TRACK_BY_ID.get(id) ?? MUSIC_ENVIRONMENTS[0];
}

export function getTrackForContext(contextId: string): MusicTrackConfig {
  const trackId = CHAPTER_SOUNDTRACK_MAP[contextId] ?? 'aria-math';
  return getTrackById(trackId);
}

/**
 * Generates an equal-power gain curve for Web Audio `AudioParam.setValueCurveAtTime`:
 * - 'out': smooth cosine falloff from `startGain` to `0`
 * - 'in':  smooth sine rise from `0` to `targetGain`
 * Preserves constant perceived energy across the transition (`cos² + sin² = 1`).
 */
export function buildEqualPowerCurve(
  direction: 'in' | 'out',
  peakGain: number,
  steps = 64,
): Float32Array {
  const count = Math.max(8, steps);
  const curve = new Float32Array(count);
  const safePeak = Math.max(0, peakGain);
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const weight =
      direction === 'out'
        ? Math.cos(t * Math.PI * 0.5)
        : Math.sin(t * Math.PI * 0.5);
    curve[i] = safePeak * weight;
  }
  return curve;
}

/**
 * Pure helper: computes normalized equal-power crossfade weights [outgoing, incoming] for progress t in [0, 1].
 */
export function computeEqualPowerCrossfade(progress: number): {
  outgoing: number;
  incoming: number;
} {
  const t = Math.max(0, Math.min(1, progress));
  return {
    outgoing: Math.cos(t * Math.PI * 0.5),
    incoming: Math.sin(t * Math.PI * 0.5),
  };
}

/**
 * Computes the calibrated crossfade duration (strictly within 5–8 seconds) between two environments.
 */
export function computeCrossfadeDurationSec(
  fromTrack: MusicTrackConfig | null,
  toTrack: MusicTrackConfig,
): number {
  if (!fromTrack) return Math.min(8, Math.max(5, toTrack.crossfadeSec));
  const avg = (fromTrack.crossfadeSec + toTrack.crossfadeSec) * 0.5;
  return Number(Math.min(8.0, Math.max(5.0, avg)).toFixed(2));
}

/**
 * Computes a musical session-memory resume position so returning to a previously visited
 * environment continues smoothly instead of restarting abruptly from 0:00.
 */
export function computeResumeTime(savedTimeSec: number, durationSec: number): number {
  if (!Number.isFinite(savedTimeSec) || savedTimeSec <= 1.5) return 0;
  if (Number.isFinite(durationSec) && durationSec > 20 && savedTimeSec >= durationSec - 12) {
    return 0;
  }
  return Number(Math.max(0, savedTimeSec - 0.35).toFixed(2));
}

/**
 * Returns the 1–2 neighboring track IDs for selective lazy preloading without loading all 8 files upfront.
 */
export function getNeighborTrackIds(contextId: string): MinecraftTrackId[] {
  const current = getTrackForContext(contextId);
  const idx = MUSIC_ENVIRONMENTS.findIndex((e) => e.id === current.id);
  if (idx < 0) return ['aria-math'];

  const neighbors: MinecraftTrackId[] = [];
  const next = MUSIC_ENVIRONMENTS[(idx + 1) % MUSIC_ENVIRONMENTS.length];
  const prev = MUSIC_ENVIRONMENTS[(idx - 1 + MUSIC_ENVIRONMENTS.length) % MUSIC_ENVIRONMENTS.length];
  if (next && next.id !== current.id) neighbors.push(next.id);
  if (prev && prev.id !== current.id && !neighbors.includes(prev.id)) neighbors.push(prev.id);
  return neighbors;
}
