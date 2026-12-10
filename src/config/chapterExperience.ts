/**
 * Central Audiovisual Configuration for EM PROCESSO (Chapters 01..13).
 * Unifies each chapter's cinematic diffused lighting palette, adaptive multi-layer
 * soundtrack mix, and gentle bounded media float parameters so illumination, music,
 * and motion always respond as a single coordinated experience.
 */

export interface ChapterLightingConfig {
  /** Primary user-specified luminous color hex */
  hex: string;
  /** Primary RGB tuple ("r, g, b") */
  primaryRgb: string;
  /** Harmonious companion RGB tuple for lateral/lower studio counter-light */
  secondaryRgb: string;
  /** Subtle warm/cool tertiary rim RGB tuple */
  tertiaryRgb: string;
  /** Clearly perceptible cinema-room dark-surface opacity (0.20–0.28) */
  darkOpacity: number;
  /** Subtle home-screen peripheral glow opacity around the 35mm film strip (0.09–0.13) */
  homeOpacity: number;
  /** Atmospheric mood description in European Portuguese */
  moodLabel: string;
}

export interface ChapterMusicMix {
  /** Warm felt piano — melodic anchor & breathing phrasing */
  piano: number;
  /** Delicate resonant marimba — playful curiosity & creativity */
  marimba: number;
  /** Warm analog harmonic pad — welcoming open-major foundation */
  warmPad: number;
  /** Small crystalline bells / celesta — happy nostalgia & clarity */
  bells: number;
  /** Acoustic plucked harp/guitar & soft natural air texture */
  acoustic: number;
  /** Gentle active synth pulse — subtle prototyping momentum */
  pulse: number;
  /** Subtle suspended / Lydian harmonic tension (Curveball Ch 10 only) */
  tension: number;
  /** Musical harmonic mode hint for subtle chord voicings */
  harmonicColor: 'open-major' | 'nostalgic-warm' | 'bright-lydian' | 'reflective-suspended' | 'resolving-warm';
  /** Descriptive atmosphere label in European Portuguese */
  atmosphereLabel: string;
}

export interface ChapterFloatProfile {
  /** Vertical sinusoidal amplitude in pixels (6–9px) */
  maxY: number;
  /** Horizontal sinusoidal amplitude in pixels (2–4px) */
  maxX: number;
  /** Subtle rotation amplitude in degrees (0–0.3deg) */
  maxRotateDeg: number;
  /** Base cycle duration in seconds (14–22s) */
  durationSec: number;
}

export interface ChapterExperienceConfig {
  id: string;
  lighting: ChapterLightingConfig;
  music: ChapterMusicMix;
  floatProfile: ChapterFloatProfile;
}

export function hexToRgbTuple(hex: string): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `${r}, ${g}, ${b}`;
}

export const CHAPTER_EXPERIENCE_CONFIG: Record<string, ChapterExperienceConfig> = {
  '01': {
    id: '01',
    lighting: {
      hex: '#D5B895',
      primaryRgb: hexToRgbTuple('#D5B895'),
      secondaryRgb: '216, 173, 119',
      tertiaryRgb: '196, 152, 116',
      darkOpacity: 0.24,
      homeOpacity: 0.11,
      moodLabel: 'Bege quente e champanhe · Abertura',
    },
    music: {
      piano: 0.92,
      marimba: 0.16,
      warmPad: 0.62,
      bells: 0.24,
      acoustic: 0.42,
      pulse: 0.0,
      tension: 0.0,
      harmonicColor: 'open-major',
      atmosphereLabel: 'Piano suave, abertura e descoberta',
    },
    floatProfile: { maxY: 7, maxX: 3, maxRotateDeg: 0.24, durationSec: 18 },
  },
  '02': {
    id: '02',
    lighting: {
      hex: '#E0A64E',
      primaryRgb: hexToRgbTuple('#E0A64E'),
      secondaryRgb: '213, 168, 108',
      tertiaryRgb: '188, 134, 88',
      darkOpacity: 0.25,
      homeOpacity: 0.11,
      moodLabel: 'Âmbar dourado · Identidade e infância',
    },
    music: {
      piano: 0.95,
      marimba: 0.22,
      warmPad: 0.68,
      bells: 0.72,
      acoustic: 0.52,
      pulse: 0.0,
      tension: 0.0,
      harmonicColor: 'nostalgic-warm',
      atmosphereLabel: 'Piano quente, pequenos sinos e nostalgia positiva',
    },
    floatProfile: { maxY: 7.5, maxX: 3.2, maxRotateDeg: 0.28, durationSec: 17 },
  },
  '03': {
    id: '03',
    lighting: {
      hex: '#679EC5',
      primaryRgb: hexToRgbTuple('#679EC5'),
      secondaryRgb: '112, 164, 198',
      tertiaryRgb: '132, 158, 186',
      darkOpacity: 0.25,
      homeOpacity: 0.11,
      moodLabel: 'Azul suave · Design Thinking',
    },
    music: {
      piano: 0.78,
      marimba: 0.48,
      warmPad: 0.56,
      bells: 0.58,
      acoustic: 0.45,
      pulse: 0.18,
      tension: 0.0,
      harmonicColor: 'bright-lydian',
      atmosphereLabel: 'Notas luminosas, curiosidade e movimento delicado',
    },
    floatProfile: { maxY: 7, maxX: 3, maxRotateDeg: 0.24, durationSec: 18 },
  },
  '04': {
    id: '04',
    lighting: {
      hex: '#68AFB2',
      primaryRgb: hexToRgbTuple('#68AFB2'),
      secondaryRgb: '98, 166, 174',
      tertiaryRgb: '136, 174, 164',
      darkOpacity: 0.24,
      homeOpacity: 0.1,
      moodLabel: 'Turquesa dessaturado · Investigação',
    },
    music: {
      piano: 0.72,
      marimba: 0.2,
      warmPad: 0.48,
      bells: 0.26,
      acoustic: 0.68,
      pulse: 0.08,
      tension: 0.0,
      harmonicColor: 'open-major',
      atmosphereLabel: 'Texturas limpas, tranquilas e concentradas',
    },
    floatProfile: { maxY: 6.5, maxX: 2.6, maxRotateDeg: 0.2, durationSec: 20 },
  },
  '05': {
    id: '05',
    lighting: {
      hex: '#AF86CD',
      primaryRgb: hexToRgbTuple('#AF86CD'),
      secondaryRgb: '188, 146, 206',
      tertiaryRgb: '166, 134, 194',
      darkOpacity: 0.25,
      homeOpacity: 0.11,
      moodLabel: 'Violeta quente · Criatividade',
    },
    music: {
      piano: 0.76,
      marimba: 0.88,
      warmPad: 0.58,
      bells: 0.54,
      acoustic: 0.46,
      pulse: 0.22,
      tension: 0.0,
      harmonicColor: 'bright-lydian',
      atmosphereLabel: 'Marimba delicada, notas melódicas e otimismo',
    },
    floatProfile: { maxY: 7.5, maxX: 3.4, maxRotateDeg: 0.28, durationSec: 16 },
  },
  '06': {
    id: '06',
    lighting: {
      hex: '#78B58A',
      primaryRgb: hexToRgbTuple('#78B58A'),
      secondaryRgb: '132, 184, 142',
      tertiaryRgb: '148, 176, 138',
      darkOpacity: 0.25,
      homeOpacity: 0.11,
      moodLabel: 'Verde suave · Prototipagem',
    },
    music: {
      piano: 0.7,
      marimba: 0.52,
      warmPad: 0.64,
      bells: 0.34,
      acoustic: 0.4,
      pulse: 0.68,
      tension: 0.0,
      harmonicColor: 'bright-lydian',
      atmosphereLabel: 'Sintetizadores suaves e ritmo delicadamente ativo',
    },
    floatProfile: { maxY: 6.5, maxX: 2.5, maxRotateDeg: 0.18, durationSec: 17 },
  },
  '07': {
    id: '07',
    lighting: {
      hex: '#D5A36D',
      primaryRgb: hexToRgbTuple('#D5A36D'),
      secondaryRgb: '204, 142, 102',
      tertiaryRgb: '196, 158, 122',
      darkOpacity: 0.25,
      homeOpacity: 0.11,
      moodLabel: 'Âmbar e terracota · Colaboração',
    },
    music: {
      piano: 0.86,
      marimba: 0.44,
      warmPad: 0.74,
      bells: 0.4,
      acoustic: 0.72,
      pulse: 0.16,
      tension: 0.0,
      harmonicColor: 'nostalgic-warm',
      atmosphereLabel: 'Harmonias acolhedoras e proximidade',
    },
    floatProfile: { maxY: 7.5, maxX: 3.2, maxRotateDeg: 0.26, durationSec: 18 },
  },
  '08': {
    id: '08',
    lighting: {
      hex: '#97AB73',
      primaryRgb: hexToRgbTuple('#97AB73'),
      secondaryRgb: '144, 168, 118',
      tertiaryRgb: '166, 174, 132',
      darkOpacity: 0.24,
      homeOpacity: 0.1,
      moodLabel: 'Verde-oliva · Modelo de negócio',
    },
    music: {
      piano: 0.8,
      marimba: 0.32,
      warmPad: 0.58,
      bells: 0.24,
      acoustic: 0.64,
      pulse: 0.22,
      tension: 0.0,
      harmonicColor: 'open-major',
      atmosphereLabel: 'Música equilibrada, organizada e serena',
    },
    floatProfile: { maxY: 6.5, maxX: 2.5, maxRotateDeg: 0.2, durationSec: 20 },
  },
  '09': {
    id: '09',
    lighting: {
      hex: '#718FCB',
      primaryRgb: hexToRgbTuple('#718FCB'),
      secondaryRgb: '112, 154, 208',
      tertiaryRgb: '142, 162, 198',
      darkOpacity: 0.26,
      homeOpacity: 0.11,
      moodLabel: 'Azul profundo · Internacionalização',
    },
    music: {
      piano: 0.82,
      marimba: 0.46,
      warmPad: 0.78,
      bells: 0.48,
      acoustic: 0.56,
      pulse: 0.28,
      tension: 0.0,
      harmonicColor: 'bright-lydian',
      atmosphereLabel: 'Harmonias abertas e sensação de exploração',
    },
    floatProfile: { maxY: 7, maxX: 3, maxRotateDeg: 0.22, durationSec: 19 },
  },
  '10': {
    id: '10',
    lighting: {
      hex: '#C35E54',
      primaryRgb: hexToRgbTuple('#C35E54'),
      secondaryRgb: '188, 104, 86',
      tertiaryRgb: '162, 96, 104',
      darkOpacity: 0.27,
      homeOpacity: 0.11,
      moodLabel: 'Vermelho terracota · Curveball e diagnóstico',
    },
    music: {
      piano: 0.78,
      marimba: 0.12,
      warmPad: 0.62,
      bells: 0.18,
      acoustic: 0.36,
      pulse: 0.14,
      tension: 0.68,
      harmonicColor: 'reflective-suspended',
      atmosphereLabel: 'Ligeira tensão harmónica e foco analítico',
    },
    floatProfile: { maxY: 6, maxX: 2.2, maxRotateDeg: 0.18, durationSec: 21 },
  },
  '11': {
    id: '11',
    lighting: {
      hex: '#D69561',
      primaryRgb: hexToRgbTuple('#D69561'),
      secondaryRgb: '216, 162, 108',
      tertiaryRgb: '196, 146, 118',
      darkOpacity: 0.25,
      homeOpacity: 0.11,
      moodLabel: 'Laranja suave · Adaptação e resolução',
    },
    music: {
      piano: 0.88,
      marimba: 0.42,
      warmPad: 0.72,
      bells: 0.56,
      acoustic: 0.58,
      pulse: 0.2,
      tension: 0.12,
      harmonicColor: 'resolving-warm',
      atmosphereLabel: 'Regresso progressivo à luminosidade e resolução',
    },
    floatProfile: { maxY: 7, maxX: 3, maxRotateDeg: 0.24, durationSec: 18 },
  },
  '12': {
    id: '12',
    lighting: {
      hex: '#BA92B8',
      primaryRgb: hexToRgbTuple('#BA92B8'),
      secondaryRgb: '196, 152, 184',
      tertiaryRgb: '176, 146, 178',
      darkOpacity: 0.25,
      homeOpacity: 0.11,
      moodLabel: 'Lavanda e rosa acinzentado · Reflexão pessoal',
    },
    music: {
      piano: 0.98,
      marimba: 0.18,
      warmPad: 0.66,
      bells: 0.48,
      acoustic: 0.58,
      pulse: 0.0,
      tension: 0.0,
      harmonicColor: 'nostalgic-warm',
      atmosphereLabel: 'Piano expressivo, calma e nostalgia positiva',
    },
    floatProfile: { maxY: 8, maxX: 3.4, maxRotateDeg: 0.28, durationSec: 20 },
  },
  '13': {
    id: '13',
    lighting: {
      hex: '#D9C6A0',
      primaryRgb: hexToRgbTuple('#D9C6A0'),
      secondaryRgb: '216, 192, 146',
      tertiaryRgb: '188, 174, 144',
      darkOpacity: 0.24,
      homeOpacity: 0.11,
      moodLabel: 'Dourado e creme · Conclusão',
    },
    music: {
      piano: 0.96,
      marimba: 0.34,
      warmPad: 0.74,
      bells: 0.64,
      acoustic: 0.62,
      pulse: 0.08,
      tension: 0.0,
      harmonicColor: 'resolving-warm',
      atmosphereLabel: 'Reinterpretação luminosa do tema inicial e encerramento',
    },
    floatProfile: { maxY: 7.5, maxX: 3.2, maxRotateDeg: 0.26, durationSec: 19 },
  },
};

export function getChapterExperience(chapterId: string): ChapterExperienceConfig {
  return CHAPTER_EXPERIENCE_CONFIG[chapterId] ?? CHAPTER_EXPERIENCE_CONFIG['01'];
}
