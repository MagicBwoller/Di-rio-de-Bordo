import rawDiary from './capitulos.json';
import {
  CHAPTER_EXPERIENCE_CONFIG,
  ChapterExperienceConfig,
  ChapterLightingConfig,
  getChapterExperience,
} from '../config/chapterExperience';

export interface FrameColorPair {
  default: string;
  interactive: string;
  ink: string;
}

export type ChapterLightingProfile = ChapterLightingConfig;

export interface DiaryBlock {
  type: 'heading' | 'text' | 'table';
  text?: string;
  rows?: string[][];
}

export interface DiarySection {
  sourceSlide: number;
  blocks: DiaryBlock[];
}

export interface DiaryMediaItem {
  src: string; // Resolved public URL (/assets/aistudio/...)
  sourcePath: string; // Original JSON relative path (media/...)
  originalFile: string;
  type: 'image' | 'video';
  /** Editorial caption in European Portuguese (accurate, never misidentifying colleagues as author) */
  caption: string;
  /** Discreet monospaced editorial identifier (e.g. ARQUIVO PESSOAL — INFÂNCIA) */
  editorialTag: string;
  /** Strictly distinguishes author childhood archive vs. colleagues vs. teacher vs. prototype */
  subjectCategory:
    | 'author-childhood'
    | 'teacher'
    | 'colleagues'
    | 'prototype'
    | 'classroom';
  /** True for all 28 authorized photographs and 8 original videos */
  curated: boolean;
  /** Groups visually similar consecutive photos into a single calm crossfade sequence */
  sequenceGroup?: string;
  role: string;
  width: number;
  height: number;
}

export interface DiaryChapter {
  id: string; // "01".."13"
  index: number; // 1..13
  secondaryCode: string; // "1A".."13A"
  title: string;
  kicker: string;
  summary: string;
  sourceSlides: number[];
  sections: DiarySection[];
  /** All original media entries linked in capitulos.json */
  media: DiaryMediaItem[];
  /** All authorized media assigned cleanly to this chapter without cross-chapter duplication */
  curatedMedia: DiaryMediaItem[];
  colors: FrameColorPair;
  lighting: ChapterLightingConfig;
  experience: ChapterExperienceConfig;
}

export interface DiaryMetadata {
  title: string;
  subtitle: string;
  author: string;
  studentNumber: string;
  className: string;
  course: string;
  institution: string;
  curricularUnit: string;
  teacher: string;
  academicYear: string;
  semesterStart: string;
  groupProject: string;
  language: string;
}

/**
 * Exact approved matte pigment color pairs for chapters 01..13 (preserved untouched for the 3D film strip).
 */
export const CHAPTER_COLOR_PALETTE: Record<string, FrameColorPair> = {
  '01': { default: '#BC8275', interactive: '#D1AD86', ink: '#1E1E1E' },
  '02': { default: '#8D9F83', interactive: '#B3A0B7', ink: '#1E1E1E' },
  '03': { default: '#8099B2', interactive: '#C59480', ink: '#1E1E1E' },
  '04': { default: '#C7B177', interactive: '#8A9F9B', ink: '#1E1E1E' },
  '05': { default: '#A48CB2', interactive: '#CDA6A1', ink: '#1E1E1E' },
  '06': { default: '#B78A73', interactive: '#A1AD84', ink: '#1E1E1E' },
  '07': { default: '#789E98', interactive: '#BD9DAF', ink: '#1E1E1E' },
  '08': { default: '#C39CA7', interactive: '#929FBA', ink: '#1E1E1E' },
  '09': { default: '#9DA782', interactive: '#CBA180', ink: '#1E1E1E' },
  '10': { default: '#8B94B3', interactive: '#C6B38C', ink: '#1E1E1E' },
  '11': { default: '#BE8D7D', interactive: '#9FAABD', ink: '#1E1E1E' },
  '12': { default: '#AD9F8B', interactive: '#B498AA', ink: '#1E1E1E' },
  '13': { default: '#B5A5C2', interactive: '#8DAA9F', ink: '#1E1E1E' },
};

/**
 * Re-exported per-chapter cinematic lighting map synced directly with chapterExperience.ts.
 */
export const CHAPTER_LIGHTING_PROFILES: Record<string, ChapterLightingConfig> = Object.fromEntries(
  Object.entries(CHAPTER_EXPERIENCE_CONFIG).map(([id, cfg]) => [id, cfg.lighting]),
);

const CHAPTER_EDITORIAL_META: Record<string, { kicker: string; summary: string }> = {
  '01': {
    kicker: 'ABERTURA / ENQUADRAMENTO',
    summary:
      'Identificação académica, enquadramento do diário de bordo e índice integral de treze capítulos.',
  },
  '02': {
    kicker: 'PERCURSO / IDENTIDADE',
    summary:
      'Identidade pessoal da autora, criatividade aplicada, objetivos na unidade curricular e quotidiano académico.',
  },
  '03': {
    kicker: 'PROJETO / METODOLOGIA',
    summary:
      'A AlibiJá, proposta de valor, da teoria à prática em sala de aula e o ciclo iterativo do Design Thinking.',
  },
  '04': {
    kicker: 'EMPATIA / DEFINIÇÃO',
    summary:
      'Entrevistas exploratórias no IPAM, guião integral de 10 perguntas, crítica metodológica e definição do problema.',
  },
  '05': {
    kicker: 'IDEAÇÃO / ÉTICA',
    summary:
      'Proposta individual de modo SOS, distinção em dois níveis e exigências técnicas, jurídicas e éticas.',
  },
  '06': {
    kicker: 'PROTÓTIPO / ITERAÇÃO',
    summary:
      'Demonstração académica do protótipo coletivo da AlibiJá, feedback recebido, validação e próximos testes.',
  },
  '07': {
    kicker: 'PROCESSO / COLABORAÇÃO',
    summary:
      'Dinâmica de grupo, contributo individual face ao trabalho coletivo, evidências e ferramentas metodológicas.',
  },
  '08': {
    kicker: 'ESTRATÉGIA / FINANCIAMENTO',
    summary:
      'Sustentabilidade, Business Model Canvas, Lean Canvas e hipóteses de acesso gratuito com apoio institucional.',
  },
  '09': {
    kicker: 'MERCADOS / VIABILIDADE',
    summary:
      'Preparação de mercado, diferenças culturais, B2B/B2C, simulação económica para Espanha e simulador interativo.',
  },
  '10': {
    kicker: 'CURVEBALL / DIAGNÓSTICO',
    summary:
      'Cenário individual de 08/12/2026, impacto reputacional, Design Thinking na crise e quatro alternativas.',
  },
  '11': {
    kicker: 'CURVEBALL / ADAPTAÇÃO',
    summary:
      'Reposicionamento da marca, plano operacional de 14 dias, comunicado hipotético, parceiro e indicadores.',
  },
  '12': {
    kicker: 'BALANÇO / EVOLUÇÃO',
    summary:
      'Crescimento pessoal e profissional, análise retrospetiva, memórias do quotidiano académico e objetivos futuros.',
  },
  '13': {
    kicker: 'ARQUIVO / CONCLUSÃO',
    summary:
      'Registos de encerramento, inventário de evidências, referências APA 7, fontes estatísticas e conclusão.',
  },
};

/**
 * Exact static mapping from capitulos.json relative media paths to public /assets/aistudio/ files.
 * All 23 original photographs and 6 original videos are utilized once across the 13 chapters.
 */
export const MEDIA_PATH_MAP: Record<string, string> = {
  'media/P3130392.JPG': '/assets/aistudio/P3130392.JPG_30fd16b9.jpg',
  'media/P3130432.JPG': '/assets/aistudio/P3130432.JPG_0e156dab.jpg',
  'media/014.JPG': '/assets/aistudio/014.JPG_c043842f.jpg',
  'media/034.JPG': '/assets/aistudio/034.JPG_84245fef.jpg',
  'media/DSCN0085.JPG': '/assets/aistudio/DSCN0085.JPG_fb43e5d8.jpg',
  'media/paloma_infancia_loop.mp4': '/assets/aistudio/paloma_infancia_loop.mp4',
  'media/SAM_0124.jpg': '/assets/aistudio/SAM_0124_74d49921.jpg',
  'media/SAM_0125.jpg': '/assets/aistudio/SAM_0125_345a1134.jpg',
  'media/P3140489.jpg': '/assets/aistudio/P3140489_c6c42974.jpg',
  'media/P3140490.jpg': '/assets/aistudio/P3140490_8b0687dc.jpg',
  'media/P3130442.jpg': '/assets/aistudio/P3130442_a598e482.jpg',
  'media/WhatsApp-Image-2026-12-08-at-16.21.56.jpeg':
    '/assets/aistudio/WhatsApp-Image-2026-12-08-at-16.21.56_b794ccab.jpeg',
  'media/WhatsApp-Image-2026-12-08-at-16.21.57.jpeg':
    '/assets/aistudio/WhatsApp-Image-2026-12-08-at-16.21.57_8c38e447.jpeg',
  'media/WhatsApp-Image-2026-12-08-at-16.22.30.jpeg':
    '/assets/aistudio/WhatsApp-Image-2026-12-08-at-16.22.30_52843766.jpeg',
  'media/WhatsApp-Image-2026-12-08-at-16.22.31.jpeg':
    '/assets/aistudio/WhatsApp-Image-2026-12-08-at-16.22.31_c6c136c0.jpeg',
  'media/WhatsApp-Image-2026-12-08-at-16.22.36-2.jpeg':
    '/assets/aistudio/WhatsApp-Image-2026-12-08-at-16.22.36-2_10801a59.jpeg',
  'media/WhatsApp-Image-2026-12-08-at-16.22.36-3.jpeg':
    '/assets/aistudio/WhatsApp-Image-2026-12-08-at-16.22.36-3_544d41be.jpeg',
  'media/WhatsApp-Image-2026-12-08-at-16.22.36-4.jpeg':
    '/assets/aistudio/WhatsApp-Image-2026-12-08-at-16.22.36-4_ccb18fa4.jpeg',
  'media/WhatsApp-Image-2026-12-08-at-16.22.36-5.jpeg':
    '/assets/aistudio/WhatsApp-Image-2026-12-08-at-16.22.36-5_827c827c.jpeg',
  'media/WhatsApp-Image-2026-12-08-at-16.22.36-6.jpeg':
    '/assets/aistudio/WhatsApp-Image-2026-12-08-at-16.22.36-6_269d8d71.jpeg',
  'media/WhatsApp-Image-2026-12-08-at-16.22.36-7.jpeg':
    '/assets/aistudio/WhatsApp-Image-2026-12-08-at-16.22.36-7_3085759c.jpeg',
  'media/WhatsApp-Image-2026-12-08-at-16.22.36-8.jpeg':
    '/assets/aistudio/WhatsApp-Image-2026-12-08-at-16.22.36-8_caa81f85.jpeg',
  'media/WhatsApp-Image-2026-12-08-at-16.22.37-1.jpeg':
    '/assets/aistudio/WhatsApp-Image-2026-12-08-at-16.22.37-1_e5345b59.jpeg',
  'media/WhatsApp-Image-2026-12-08-at-16.22.37-2.jpeg':
    '/assets/aistudio/WhatsApp-Image-2026-12-08-at-16.22.37-2_afe5e6a9.jpeg',
  'media/WhatsApp-Image-2026-12-08-at-16.22.37-3.jpeg':
    '/assets/aistudio/WhatsApp-Image-2026-12-08-at-16.22.37-3_c2f42671.jpeg',
  'media/WhatsApp-Image-2026-12-08-at-16.22.37.jpeg':
    '/assets/aistudio/WhatsApp-Image-2026-12-08-at-16.22.37_c9232b2b.jpeg',
  'media/WhatsApp-Image-2026-12-08-at-16.23.17-1.jpeg':
    '/assets/aistudio/WhatsApp-Image-2026-12-08-at-16.23.17-1_d1b05061.jpeg',
  'media/WhatsApp-Image-2026-12-08-at-16.23.17-2.jpeg':
    '/assets/aistudio/WhatsApp-Image-2026-12-08-at-16.23.17-2_7afba34f.jpeg',
  'media/WhatsApp-Image-2026-12-08-at-16.23.17.jpeg':
    '/assets/aistudio/WhatsApp-Image-2026-12-08-at-16.23.17_22f0d754.jpeg',
  'media/WhatsApp-Video-2026-12-08-at-16.21.55.mp4':
    '/assets/aistudio/WhatsApp-Video-2026-12-08-at-16.21.55_cd1ab8c0.mp4',
  'media/WhatsApp-Video-2026-12-08-at-16.23.20.mp4':
    '/assets/aistudio/WhatsApp-Video-2026-12-08-at-16.23.20_e1bb89ac.mp4',
  'media/WhatsApp-Video-2026-12-08-at-16.23.30.mp4':
    '/assets/aistudio/WhatsApp-Video-2026-12-08-at-16.23.30_2fcce3ce.mp4',
  'media/WhatsApp-Video-2026-12-08-at-16.23.33.mp4':
    '/assets/aistudio/WhatsApp-Video-2026-12-08-at-16.23.33_9235f0c4.mp4',
  'media/WhatsApp-Video-2026-12-08-at-16.23.53.mp4':
    '/assets/aistudio/WhatsApp-Video-2026-12-08-at-16.23.53_e95dcd90.mp4',
  'media/WhatsApp-Video-2026-12-09-at-07.52.39.mp4':
    '/assets/aistudio/WhatsApp-Video-2026-12-09-at-07.52.39_652d3e44.mp4',
  'media/WhatsApp-Video-2026-12-10-at-04.58.10.mp4':
    '/assets/aistudio/WhatsApp_Video_2026-12-10_at_04.58.10_264cbf40.mp4',
};

interface MediaAssignmentRule {
  curated: boolean;
  targetChapterId: string;
  sequenceGroup?: string;
  caption: string;
  editorialTag: string;
  subjectCategory: DiaryMediaItem['subjectCategory'];
}

/**
 * Complete, verified assignment of ALL 28 authorized photographs and ALL 8 original videos:
 * - Zero omitted files; zero cross-chapter repetition.
 * - Near-identical consecutive frames share a `sequenceGroup` and crossfade softly in one slot.
 * - ONLY the 10 childhood photos and 1 childhood video (paloma_infancia_loop.mp4) depict
 *   Paloma Alexandra Jones Manuel (author-childhood).
 * - All remaining current photos and videos depict colleagues, docente Mafalda Silva,
 *   the IPAM academic environment, and the collective AlibiJá prototype demonstration.
 */
const MEDIA_CURATION_MAP: Record<string, MediaAssignmentRule> = {
  // ===== AUTHOR CHILDHOOD ARCHIVE (10 photos — chronological where verifiable, zero invented dates) =====
  'media/P3140490.jpg': {
    curated: true,
    targetChapterId: '01',
    sequenceGroup: 'ch01-childhood-school',
    caption: 'Arquivo pessoal da autora — infância em contexto escolar.',
    editorialTag: 'ARQUIVO PESSOAL — INFÂNCIA',
    subjectCategory: 'author-childhood',
  },
  'media/P3140489.jpg': {
    curated: true,
    targetChapterId: '01',
    sequenceGroup: 'ch01-childhood-school',
    caption: 'Arquivo pessoal da autora — segundo registo de infância em contexto escolar.',
    editorialTag: 'ARQUIVO PESSOAL — INFÂNCIA',
    subjectCategory: 'author-childhood',
  },
  // Chapter 02 — Etapa I: Primeiros registos em jardim de infância
  'media/P3130392.JPG': {
    curated: true,
    targetChapterId: '02',
    sequenceGroup: 'ch02-childhood-kindergarten-landscape',
    caption: 'Arquivo pessoal da autora — primeiros registos de infância em jardim de infância.',
    editorialTag: 'ARQUIVO PESSOAL — INFÂNCIA',
    subjectCategory: 'author-childhood',
  },
  'media/P3130442.jpg': {
    curated: true,
    targetChapterId: '02',
    sequenceGroup: 'ch02-childhood-kindergarten-landscape',
    caption: 'Arquivo pessoal da autora — segundo registo de infância em contexto pré-escolar.',
    editorialTag: 'ARQUIVO PESSOAL — INFÂNCIA',
    subjectCategory: 'author-childhood',
  },
  'media/P3130432.JPG': {
    curated: true,
    targetChapterId: '02',
    sequenceGroup: 'ch02-childhood-kindergarten-portrait',
    caption: 'Arquivo pessoal da autora — momento quotidiano no refeitório durante a infância.',
    editorialTag: 'ARQUIVO PESSOAL — INFÂNCIA',
    subjectCategory: 'author-childhood',
  },
  // Chapter 02 — Etapa II: Memórias em casa na infância
  'media/014.JPG': {
    curated: true,
    targetChapterId: '02',
    sequenceGroup: 'ch02-childhood-home',
    caption: 'Arquivo pessoal da autora — memória familiar em casa durante a infância.',
    editorialTag: 'ARQUIVO PESSOAL — INFÂNCIA',
    subjectCategory: 'author-childhood',
  },
  'media/034.JPG': {
    curated: true,
    targetChapterId: '02',
    sequenceGroup: 'ch02-childhood-home',
    caption: 'Arquivo pessoal da autora — curiosidade infantil diante do computador portátil.',
    editorialTag: 'ARQUIVO PESSOAL — INFÂNCIA',
    subjectCategory: 'author-childhood',
  },
  'media/DSCN0085.JPG': {
    curated: true,
    targetChapterId: '02',
    sequenceGroup: 'ch02-childhood-home',
    caption: 'Arquivo pessoal da autora — retrato espontâneo em casa na infância.',
    editorialTag: 'ARQUIVO PESSOAL — INFÂNCIA',
    subjectCategory: 'author-childhood',
  },
  // Chapter 02 — Etapa III: Retratos de infância numa fase posterior
  'media/SAM_0125.jpg': {
    curated: true,
    targetChapterId: '02',
    sequenceGroup: 'ch02-childhood-portrait',
    caption: 'Arquivo pessoal da autora — retrato numa etapa seguinte da infância.',
    editorialTag: 'ARQUIVO PESSOAL — INFÂNCIA',
    subjectCategory: 'author-childhood',
  },
  'media/SAM_0124.jpg': {
    curated: true,
    targetChapterId: '02',
    sequenceGroup: 'ch02-childhood-portrait',
    caption: 'Arquivo pessoal da autora — momento espontâneo numa fase posterior da infância.',
    editorialTag: 'ARQUIVO PESSOAL — INFÂNCIA',
    subjectCategory: 'author-childhood',
  },
  'media/paloma_infancia_loop.mp4': {
    curated: true,
    targetChapterId: '02',
    sequenceGroup: 'ch02-childhood-video',
    caption:
      'Arquivo pessoal da autora — registo em vídeo da infância, apresentado em repetição silenciosa.',
    editorialTag: 'ARQUIVO PESSOAL — INFÂNCIA',
    subjectCategory: 'author-childhood',
  },

  // ===== CHAPTER 02: QUOTIDIANO ACADÉMICO (Colleague daily sequence + coherent 2-video sequence) =====
  'media/WhatsApp-Image-2026-12-08-at-16.22.36-2.jpeg': {
    curated: true,
    targetChapterId: '02',
    sequenceGroup: 'ch02-daily-colleagues',
    caption: 'Registo informal de uma colega durante uma deslocação académica em transportes públicos.',
    editorialTag: 'MEMÓRIAS DO QUOTIDIANO ACADÉMICO',
    subjectCategory: 'colleagues',
  },
  'media/WhatsApp-Image-2026-12-08-at-16.22.36-3.jpeg': {
    curated: true,
    targetChapterId: '02',
    sequenceGroup: 'ch02-daily-colleagues',
    caption: 'Segundo instante do registo informal de uma colega durante uma deslocação académica.',
    editorialTag: 'MEMÓRIAS DO QUOTIDIANO ACADÉMICO',
    subjectCategory: 'colleagues',
  },
  'media/WhatsApp-Image-2026-12-08-at-16.22.36-4.jpeg': {
    curated: true,
    targetChapterId: '02',
    sequenceGroup: 'ch02-daily-colleagues',
    caption: 'Momento de descontração entre colegas — retrato informal de uma colega fora da sala de aula.',
    editorialTag: 'MEMÓRIAS DO QUOTIDIANO ACADÉMICO',
    subjectCategory: 'colleagues',
  },
  'media/WhatsApp-Video-2026-12-08-at-16.23.53.mp4': {
    curated: true,
    targetChapterId: '02',
    sequenceGroup: 'ch02-daily-videos',
    caption:
      'Registo do quotidiano académico fora da sala de aula — momento noturno no exterior com colegas após as aulas.',
    editorialTag: 'QUOTIDIANO ACADÉMICO · 01 / 02',
    subjectCategory: 'colleagues',
  },
  'media/WhatsApp-Video-2026-12-10-at-04.58.10.mp4': {
    curated: true,
    targetChapterId: '02',
    sequenceGroup: 'ch02-daily-videos',
    caption:
      'Sequência audiovisual de uma colega a correr para apanhar o autocarro — registo do quotidiano académico fora da sala de aula.',
    editorialTag: 'QUOTIDIANO ACADÉMICO · 02 / 02',
    subjectCategory: 'colleagues',
  },

  // ===== CHAPTER 03: TEACHER & DESIGN THINKING CLASSROOM =====
  'media/WhatsApp-Image-2026-12-08-at-16.22.30.jpeg': {
    curated: true,
    targetChapterId: '03',
    caption: 'Sessão letiva de Design Thinking conduzida pela docente Mafalda Silva no IPAM.',
    editorialTag: 'LABORATÓRIO DE INTERNACIONALIZAÇÃO',
    subjectCategory: 'teacher',
  },
  'media/WhatsApp-Image-2026-12-08-at-16.22.36-8.jpeg': {
    curated: true,
    targetChapterId: '03',
    caption: 'Ambiente de trabalho em sala de aula no IPAM durante o primeiro semestre.',
    editorialTag: 'APRENDIZAGEM EM SALA DE AULA',
    subjectCategory: 'classroom',
  },

  // ===== CHAPTER 04: INFORMAL CLASSROOM CONTEXT (NOT INTERVIEWS) + CLASSROOM VIDEO =====
  'media/WhatsApp-Image-2026-12-08-at-16.22.31.jpeg': {
    curated: true,
    targetChapterId: '04',
    caption:
      'Colegas em sala de aula no IPAM. Registo informal de contexto académico, não correspondente às entrevistas exploratórias.',
    editorialTag: 'CONTEXTO ACADÉMICO — IPAM',
    subjectCategory: 'colleagues',
  },
  'media/WhatsApp-Video-2026-12-08-at-16.23.33.mp4': {
    curated: true,
    targetChapterId: '04',
    caption:
      'Discussão coletiva com colegas em sala de aula durante as sessões da unidade curricular.',
    editorialTag: 'APRENDIZAGEM E COLABORAÇÃO',
    subjectCategory: 'colleagues',
  },

  // ===== CHAPTER 06: ALIBIJÁ PROTOTYPE FLAGSHIP VIDEO =====
  'media/WhatsApp-Video-2026-12-09-at-07.52.39.mp4': {
    curated: true,
    targetChapterId: '06',
    caption:
      'Registo audiovisual do protótipo apresentado no âmbito do projeto coletivo AlibiJá (desenvolvido em grupo com apoio do Gemini). A interface demonstrada apresenta a designação DiscreetEscape.',
    editorialTag: 'DEMONSTRAÇÃO DO PROTÓTIPO ALIBIJÁ',
    subjectCategory: 'prototype',
  },

  // ===== CHAPTER 07: GROUP WORK SEQUENCES (8 photos grouped cleanly + classroom collaboration video) =====
  'media/WhatsApp-Image-2026-12-08-at-16.22.37.jpeg': {
    curated: true,
    targetChapterId: '07',
    sequenceGroup: 'ch07-group-wide',
    caption: 'Sessão de trabalho em grupo no IPAM durante o desenvolvimento do projeto AlibiJá.',
    editorialTag: 'SESSÃO DE TRABALHO EM GRUPO',
    subjectCategory: 'colleagues',
  },
  'media/WhatsApp-Image-2026-12-08-at-16.22.37-1.jpeg': {
    curated: true,
    targetChapterId: '07',
    sequenceGroup: 'ch07-group-wide',
    caption: 'Colegas em debate colaborativo em torno das ideias da proposta AlibiJá.',
    editorialTag: 'SESSÃO DE TRABALHO EM GRUPO',
    subjectCategory: 'colleagues',
  },
  'media/WhatsApp-Image-2026-12-08-at-16.22.37-2.jpeg': {
    curated: true,
    targetChapterId: '07',
    sequenceGroup: 'ch07-group-wide',
    caption: 'Discussão de grupo na sala de aula sobre a estruturação do projeto.',
    editorialTag: 'SESSÃO DE TRABALHO EM GRUPO',
    subjectCategory: 'colleagues',
  },
  'media/WhatsApp-Image-2026-12-08-at-16.22.37-3.jpeg': {
    curated: true,
    targetChapterId: '07',
    sequenceGroup: 'ch07-group-wide',
    caption: 'Colegas a consolidar apontamentos e decisões coletivas em sala de aula.',
    editorialTag: 'SESSÃO DE TRABALHO EM GRUPO',
    subjectCategory: 'colleagues',
  },
  'media/WhatsApp-Image-2026-12-08-at-16.22.36-7.jpeg': {
    curated: true,
    targetChapterId: '07',
    sequenceGroup: 'ch07-group-table',
    caption: 'Colegas em discussão colaborativa sobre as fichas metodológicas do projeto.',
    editorialTag: 'SESSÃO DE TRABALHO EM GRUPO',
    subjectCategory: 'colleagues',
  },
  'media/WhatsApp-Image-2026-12-08-at-16.22.36-5.jpeg': {
    curated: true,
    targetChapterId: '07',
    sequenceGroup: 'ch07-group-table',
    caption: 'Análise conjunta de documentos de aula em trabalho de equipa.',
    editorialTag: 'SESSÃO DE TRABALHO EM GRUPO',
    subjectCategory: 'colleagues',
  },
  'media/WhatsApp-Image-2026-12-08-at-16.22.36-6.jpeg': {
    curated: true,
    targetChapterId: '07',
    sequenceGroup: 'ch07-group-table',
    caption: 'Partilha de perspetivas entre colegas durante o exercício metodológico.',
    editorialTag: 'SESSÃO DE TRABALHO EM GRUPO',
    subjectCategory: 'colleagues',
  },
  'media/WhatsApp-Image-2026-12-08-at-16.23.17-2.jpeg': {
    curated: true,
    targetChapterId: '07',
    sequenceGroup: 'ch07-group-evening',
    caption: 'Colegas em sessão de desenvolvimento ao final da tarde no IPAM.',
    editorialTag: 'APRENDIZAGEM E COLABORAÇÃO',
    subjectCategory: 'colleagues',
  },
  'media/WhatsApp-Video-2026-12-08-at-16.23.20.mp4': {
    curated: true,
    targetChapterId: '07',
    caption: 'Sessão de trabalho em grupo em sala de aula no IPAM durante o desenvolvimento do projeto.',
    editorialTag: 'SESSÃO DE TRABALHO EM GRUPO',
    subjectCategory: 'colleagues',
  },

  // ===== CHAPTER 12: MEMÓRIAS DO QUOTIDIANO ACADÉMICO (2 informal photos + campus corridor video) =====
  'media/WhatsApp-Image-2026-12-08-at-16.21.56.jpeg': {
    curated: true,
    targetChapterId: '12',
    sequenceGroup: 'ch12-daily-breaks',
    caption: 'Momento informal de descontração com colegas durante o semestre.',
    editorialTag: 'MEMÓRIAS DO QUOTIDIANO ACADÉMICO',
    subjectCategory: 'colleagues',
  },
  'media/WhatsApp-Image-2026-12-08-at-16.21.57.jpeg': {
    curated: true,
    targetChapterId: '12',
    sequenceGroup: 'ch12-daily-breaks',
    caption: 'Segundo registo espontâneo de pausa entre sessões no campus.',
    editorialTag: 'MEMÓRIAS DO QUOTIDIANO ACADÉMICO',
    subjectCategory: 'colleagues',
  },
  'media/WhatsApp-Video-2026-12-08-at-16.23.30.mp4': {
    curated: true,
    targetChapterId: '12',
    caption: 'Momento espontâneo de descontração com uma colega nos corredores do IPAM entre sessões.',
    editorialTag: 'MEMÓRIAS DO QUOTIDIANO ACADÉMICO',
    subjectCategory: 'colleagues',
  },

  // ===== CHAPTER 13: ENCERRAMENTO & MEMÓRIAS FINAIS (2 closing photos + campus corridor/lift video) =====
  'media/WhatsApp-Image-2026-12-08-at-16.23.17-1.jpeg': {
    curated: true,
    targetChapterId: '13',
    sequenceGroup: 'ch13-closing-sequence',
    caption: 'Colegas na fase final de organização do projeto em sala de aula no IPAM.',
    editorialTag: 'ARQUIVO ACADÉMICO — DEZ. 2026',
    subjectCategory: 'colleagues',
  },
  'media/WhatsApp-Image-2026-12-08-at-16.23.17.jpeg': {
    curated: true,
    targetChapterId: '13',
    sequenceGroup: 'ch13-closing-sequence',
    caption: 'Colegas em momento de pausa durante as últimas sessões do semestre.',
    editorialTag: 'ARQUIVO ACADÉMICO — DEZ. 2026',
    subjectCategory: 'colleagues',
  },
  'media/WhatsApp-Video-2026-12-08-at-16.21.55.mp4': {
    curated: true,
    targetChapterId: '13',
    caption:
      'Momento de descontração com colegas fora das aulas, nos corredores e elevador do campus.',
    editorialTag: 'MEMÓRIAS DO QUOTIDIANO ACADÉMICO',
    subjectCategory: 'colleagues',
  },
};

export function resolveMediaSrc(sourcePath: string): string {
  return MEDIA_PATH_MAP[sourcePath] ?? `/${sourcePath}`;
}

export const DIARY_META: DiaryMetadata = {
  title: rawDiary.title,
  subtitle: `${rawDiary.subtitle}.`,
  author: rawDiary.author,
  studentNumber: rawDiary.studentNumber,
  className: rawDiary.className,
  course: rawDiary.course,
  institution: rawDiary.institution,
  curricularUnit: 'Laboratório de Internacionalização',
  teacher: rawDiary.teacher,
  academicYear: rawDiary.academicYear,
  semesterStart: '7 de setembro de 2026',
  groupProject: 'AlibiJá',
  language: rawDiary.language,
};

interface RawChapter {
  id: string;
  title: string;
  sourceSlides: number[];
  sections: DiarySection[];
  media: Array<{
    src: string;
    originalFile: string;
    type: 'image' | 'video';
    caption: string;
    role: string;
    width: number;
    height: number;
  }>;
}

const rawChapters = rawDiary.chapters as RawChapter[];
const allNormalizedMedia: Array<{ item: DiaryMediaItem; originalChapterId: string }> = [];

const SUPPLEMENTAL_MEDIA: Array<{
  originalChapterId: string;
  src: string;
  originalFile: string;
  type: 'image' | 'video';
  role: string;
  width: number;
  height: number;
}> = [
  {
    originalChapterId: '02',
    src: 'media/P3130392.JPG',
    originalFile: 'P3130392.JPG',
    type: 'image',
    role: 'childhood-archive',
    width: 2048,
    height: 1360,
  },
  {
    originalChapterId: '02',
    src: 'media/P3130432.JPG',
    originalFile: 'P3130432.JPG',
    type: 'image',
    role: 'childhood-archive',
    width: 1536,
    height: 2048,
  },
  {
    originalChapterId: '02',
    src: 'media/014.JPG',
    originalFile: '014.JPG',
    type: 'image',
    role: 'childhood-archive',
    width: 4000,
    height: 3000,
  },
  {
    originalChapterId: '02',
    src: 'media/034.JPG',
    originalFile: '034.JPG',
    type: 'image',
    role: 'childhood-archive',
    width: 4000,
    height: 3000,
  },
  {
    originalChapterId: '02',
    src: 'media/DSCN0085.JPG',
    originalFile: 'DSCN0085.JPG',
    type: 'image',
    role: 'childhood-archive',
    width: 4000,
    height: 3000,
  },
  {
    originalChapterId: '02',
    src: 'media/paloma_infancia_loop.mp4',
    originalFile: 'paloma_infancia_loop.mp4',
    type: 'video',
    role: 'childhood-archive',
    width: 640,
    height: 480,
  },
  {
    originalChapterId: '02',
    src: 'media/WhatsApp-Video-2026-12-10-at-04.58.10.mp4',
    originalFile: 'WhatsApp-Video-2026-12-10-at-04.58.10.mp4',
    type: 'video',
    role: 'quotidiano-academico',
    width: 576,
    height: 1024,
  },
];

for (const ch of rawChapters) {
  for (const m of ch.media) {
    const rule = MEDIA_CURATION_MAP[m.src];
    allNormalizedMedia.push({
      originalChapterId: ch.id,
      item: {
        src: resolveMediaSrc(m.src),
        sourcePath: m.src,
        originalFile: m.originalFile,
        type: m.type,
        caption: rule?.caption ?? m.caption,
        editorialTag: rule?.editorialTag ?? 'ARQUIVO ACADÉMICO — DEZ. 2026',
        subjectCategory: rule?.subjectCategory ?? 'classroom',
        curated: rule?.curated ?? true,
        sequenceGroup: rule?.sequenceGroup,
        role: m.role,
        width: m.width,
        height: m.height,
      },
    });
  }
}

for (const s of SUPPLEMENTAL_MEDIA) {
  const rule = MEDIA_CURATION_MAP[s.src];
  allNormalizedMedia.push({
    originalChapterId: s.originalChapterId,
    item: {
      src: resolveMediaSrc(s.src),
      sourcePath: s.src,
      originalFile: s.originalFile,
      type: s.type,
      caption: rule?.caption ?? s.originalFile,
      editorialTag: rule?.editorialTag ?? 'ARQUIVO PESSOAL',
      subjectCategory: rule?.subjectCategory ?? 'author-childhood',
      curated: rule?.curated ?? true,
      sequenceGroup: rule?.sequenceGroup,
      role: s.role,
      width: s.width,
      height: s.height,
    },
  });
}

export const CHAPTERS: DiaryChapter[] = rawChapters.map((ch, idx) => {
  const editorial = CHAPTER_EDITORIAL_META[ch.id] ?? {
    kicker: `CAPÍTULO ${ch.id}`,
    summary: ch.title,
  };
  const colors = CHAPTER_COLOR_PALETTE[ch.id] ?? {
    default: '#BC8275',
    interactive: '#D1AD86',
    ink: '#1E1E1E',
  };
  const experience = getChapterExperience(ch.id);

  const chapterMedia = allNormalizedMedia
    .filter((entry) => entry.originalChapterId === ch.id)
    .map((entry) => entry.item);

  const curatedMedia = allNormalizedMedia
    .filter((entry) => {
      if (!entry.item.curated) return false;
      const rule = MEDIA_CURATION_MAP[entry.item.sourcePath];
      const assignedChapter = rule?.targetChapterId ?? entry.originalChapterId;
      return assignedChapter === ch.id;
    })
    .map((entry) => entry.item);

  return {
    id: ch.id,
    index: idx + 1,
    secondaryCode: `${idx + 1}A`,
    title: ch.title,
    kicker: editorial.kicker,
    summary: editorial.summary,
    sourceSlides: ch.sourceSlides,
    sections: ch.sections,
    media: chapterMedia,
    curatedMedia,
    colors,
    lighting: experience.lighting,
    experience,
  };
});

export function getChapterByIndex(zeroBasedIndex: number): DiaryChapter {
  const count = CHAPTERS.length;
  const wrapped = ((zeroBasedIndex % count) + count) % count;
  return CHAPTERS[wrapped];
}

export function getChapterById(id: string): DiaryChapter | undefined {
  return CHAPTERS.find((c) => c.id === id);
}

/**
 * Helper to fetch all images in a chapter matching a named sequenceGroup.
 */
export function getMediaSequence(chapter: DiaryChapter, sequenceGroup: string): DiaryMediaItem[] {
  return chapter.curatedMedia.filter((m) => m.sequenceGroup === sequenceGroup);
}

/**
 * Shortest circular slot delta between two chapter indices on the 13-frame infinite film strip.
 */
export function computeShortestChapterDelta(
  currentIndex: number,
  targetIndex: number,
  count = CHAPTERS.length,
): number {
  const cur = ((currentIndex % count) + count) % count;
  const tgt = ((targetIndex % count) + count) % count;
  let delta = tgt - cur;
  if (delta > Math.floor(count / 2)) delta -= count;
  if (delta < -Math.floor(count / 2)) delta += count;
  return delta;
}
