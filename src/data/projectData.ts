import { CHAPTERS, DIARY_META, FrameColorPair } from './diaryData';

export type { FrameColorPair };

export interface ExposureSpec {
  iso: string;
  aperture: string;
  shutter: string;
}

export interface ProjectItem {
  id: string;
  index: number; // 1..13
  code: string; // "01".."13"
  secondaryCode: string; // "1A".."13A"
  title: string;
  photographer: string;
  location: string;
  year: string;
  credits: string;
  description: string;
  exposure: ExposureSpec;
  filmStock: string;
  galleryFrames: number;
  tags: string[];
  colors: FrameColorPair;
}

/**
 * 13 numbered chapters adapted to the existing 3D film strip contract
 * (preserves exact frame codes 01..13, secondary codes 1A..13A, and matte colors).
 */
export const PROJECTS: ProjectItem[] = CHAPTERS.map((chapter) => ({
  id: `capitulo-${chapter.id}`,
  index: chapter.index,
  code: chapter.id,
  secondaryCode: chapter.secondaryCode,
  title: chapter.title,
  photographer: DIARY_META.author,
  location: `${DIARY_META.institution} · ${DIARY_META.className}`,
  year: DIARY_META.academicYear,
  credits: `DOCENTE · ${DIARY_META.teacher}`,
  description: chapter.summary,
  exposure: {
    iso: DIARY_META.institution,
    aperture: `TURMA ${DIARY_META.className}`,
    shutter: DIARY_META.academicYear,
  },
  filmStock: 'EM PROCESSO · GNI',
  galleryFrames: Math.max(chapter.media.length, 1),
  tags: [chapter.title.toLowerCase(), chapter.kicker.toLowerCase(), 'alibiJá', 'ipam'],
  colors: chapter.colors,
}));

export function getProjectByIndex(zeroBasedIndex: number): ProjectItem {
  const count = PROJECTS.length;
  const wrapped = ((zeroBasedIndex % count) + count) % count;
  return PROJECTS[wrapped];
}
