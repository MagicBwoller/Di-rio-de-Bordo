import { useState } from 'react';
import { ArrowUpRight, Film } from 'lucide-react';
import {
  CHAPTER_LIGHTING_PROFILES,
  CHAPTERS,
  DIARY_META,
  DiaryChapter,
} from '../data/diaryData';
import { AmbientLighting } from './AmbientLighting';

interface ArchiveViewProps {
  onSelectChapter: (chapterIndex: number) => void;
  onReturnWork: () => void;
}

type ArchiveFilter = 'ALL' | 'IMAGES' | 'VIDEOS';

/**
 * ARQUIVO View (#0A0A0A + Soft Neutral Gallery Lighting):
 * Exhibition-curated inventory of selected photographs and videos organized symmetrically
 * by chapter, strictly honoring author vs. colleague identity and excluding redundant burst shots.
 */
export function ArchiveView({ onSelectChapter, onReturnWork }: ArchiveViewProps) {
  const [filter, setFilter] = useState<ArchiveFilter>('ALL');

  const chaptersWithMedia: DiaryChapter[] = CHAPTERS.filter(
    (ch) => ch.curatedMedia.length > 0,
  );
  const totalPhotos = CHAPTERS.reduce(
    (acc, ch) => acc + ch.curatedMedia.filter((m) => m.type === 'image').length,
    0,
  );
  const totalVideos = CHAPTERS.reduce(
    (acc, ch) => acc + ch.curatedMedia.filter((m) => m.type === 'video').length,
    0,
  );

  return (
    <section
      aria-label="Arquivo documental"
      data-testid="archive-view"
      className="no-scrollbar fixed inset-0 z-30 select-text overflow-y-auto bg-[#0A0A0A] px-6 pt-24 pb-28 text-[#EBEBEB] sm:px-10 md:pt-28 lg:px-16"
    >
      <AmbientLighting
        profile={CHAPTER_LIGHTING_PROFILES['13']}
        surface="dark"
        chapterId="13"
      />

      {/* Top-left wordmark returns to PELÍCULA */}
      <div className="fixed top-6 left-6 z-40 md:top-8 md:left-9">
        <button
          type="button"
          onClick={onReturnWork}
          className="font-brand text-[13px] font-extrabold tracking-[0.06em] text-[#F3F3F3] uppercase transition-opacity hover:opacity-65"
        >
          {DIARY_META.title}
        </button>
      </div>

      <div className="relative z-10 mx-auto max-w-[1320px]">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#242424] pb-8 md:flex-row md:items-end">
          <div>
            <p className="font-mono-tech text-[10px] tracking-[0.18em] text-[#848484] uppercase">
              INVENTÁRIO INTEGRAL · {totalPhotos} FOTOGRAFIAS · {totalVideos} VÍDEOS
            </p>
            <h1 className="font-brand mt-2 text-2xl font-bold tracking-[0.02em] text-[#FFFFFF] uppercase md:text-3xl">
              ARQUIVO
            </h1>
            <p className="font-editorial mt-2 max-w-[64ch] text-[14.5px] leading-relaxed text-[#A3A3A3]">
              Inventário integral das {totalPhotos} fotografias e {totalVideos} vídeos originais integrados no diário de bordo, organizados sem repetições por capítulo. Exclusivamente as dez fotografias e o registo em vídeo de infância retratam a autora; todos os restantes registos atuais documentam colegas, a docente Mafalda Silva, o quotidiano académico e o protótipo coletivo AlibiJá.
            </p>
          </div>

          {/* Typographic Filter Bar (zero pills) */}
          <div
            role="tablist"
            aria-label="Filtrar arquivo por tipo de registo"
            className="font-mono-tech flex items-center gap-6 text-[10.5px] tracking-[0.16em] uppercase"
          >
            {(
              [
                { id: 'ALL', label: `TODOS (${totalPhotos + totalVideos})` },
                { id: 'IMAGES', label: `FOTOGRAFIAS (${totalPhotos})` },
                { id: 'VIDEOS', label: `VÍDEOS (${totalVideos})` },
              ] as const
            ).map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`border-b pb-1.5 whitespace-nowrap transition-colors ${
                    active
                      ? 'border-[#FFFFFF] text-[#FFFFFF]'
                      : 'border-transparent text-[#7A7A7A] hover:text-[#CCCCCC]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Media grouped symmetrically by chapter */}
        <div className="mt-14 space-y-16">
          {chaptersWithMedia.map((chapter) => {
            const items = chapter.curatedMedia.filter((m) => {
              if (filter === 'IMAGES') return m.type === 'image';
              if (filter === 'VIDEOS') return m.type === 'video';
              return true;
            });
            if (items.length === 0) return null;

            return (
              <div
                key={chapter.id}
                className="border-b border-[#1E1E1E] pb-14 last:border-b-0"
              >
                <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4">
                  <div className="flex items-baseline gap-4">
                    <span
                      className="font-mono-tech text-[12px] font-medium tracking-[0.16em]"
                      style={{ color: chapter.colors.interactive }}
                    >
                      {chapter.id}
                    </span>
                    <h2 className="font-brand text-[20px] font-bold text-[#F5F5F5] md:text-[24px]">
                      {chapter.title}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectChapter(chapter.index - 1)}
                    className="font-mono-tech inline-flex items-center gap-1.5 text-[10.5px] tracking-[0.16em] text-[#B5B5B5] uppercase whitespace-nowrap transition-colors hover:text-[#FFFFFF]"
                  >
                    <span>ABRIR CAPÍTULO {chapter.id}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((media) => {
                    if (media.type === 'image') {
                      return (
                        <figure
                          key={media.sourcePath}
                          className="group flex flex-col justify-between border border-[#1E1E1E] bg-[#0E0E0E]/90 p-5"
                        >
                          <button
                            type="button"
                            onClick={() => onSelectChapter(chapter.index - 1)}
                            className="block w-full text-left focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#E5E5E5]"
                          >
                            <div className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-[#090909]">
                              <img
                                src={media.src}
                                alt={media.caption}
                                loading="lazy"
                                decoding="async"
                                referrerPolicy="no-referrer"
                                className="h-full w-full object-contain saturate-[0.92] contrast-[1.03] brightness-[0.98] transition-transform duration-500 group-hover:scale-[1.015]"
                              />
                            </div>
                          </button>
                          <figcaption className="mt-4 space-y-1.5 border-t border-[#1D1D1D] pt-3">
                            <p
                              className="font-mono-tech text-[9.5px] tracking-[0.16em] uppercase"
                              style={{ color: chapter.colors.interactive }}
                            >
                              {media.editorialTag}
                            </p>
                            <p className="font-editorial text-[13.5px] leading-relaxed text-[#C6C6C6]">
                              {media.caption}
                            </p>
                          </figcaption>
                        </figure>
                      );
                    }

                    return (
                      <div
                        key={media.sourcePath}
                        className="flex flex-col justify-between border border-[#242424] bg-[#0F0F0F]/90 p-6"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="font-mono-tech inline-flex items-center gap-1.5 text-[10px] tracking-[0.16em] uppercase"
                              style={{ color: chapter.colors.interactive }}
                            >
                              <Film className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>VÍDEO / LOOP</span>
                            </span>
                            <span className="font-mono-tech text-[10px] tracking-[0.12em] text-[#6E6E6E]">
                              {media.width} × {media.height}
                            </span>
                          </div>
                          <p className="font-mono-tech mt-4 text-[9.5px] tracking-[0.16em] text-[#8E8E8E] uppercase">
                            {media.editorialTag}
                          </p>
                          <p className="font-editorial mt-2 text-[14.5px] leading-relaxed text-[#E5E5E5]">
                            {media.caption}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onSelectChapter(chapter.index - 1)}
                          className="font-mono-tech mt-6 inline-flex items-center gap-1.5 text-[10.5px] tracking-[0.16em] text-[#FFFFFF] uppercase whitespace-nowrap transition-opacity hover:opacity-70"
                        >
                          <span>VER NO CAPÍTULO {chapter.id}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer pointer to Chapter 13 documentary attachments & APA 7 references */}
        <div className="mt-16 flex flex-col justify-between gap-6 border-t border-[#242424] pt-10 md:flex-row md:items-center">
          <div>
            <p className="font-mono-tech text-[10px] tracking-[0.16em] text-[#7A7A7A] uppercase">
              ANEXOS, EVIDÊNCIAS E BIBLIOGRAFIA APA 7
            </p>
            <p className="font-editorial mt-2 text-[15px] text-[#C8C8C8]">
              Consulte o inventário completo de documentos e todas as referências bibliográficas no Capítulo 13.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelectChapter(12)}
            className="font-mono-tech shrink-0 border border-[#E5E5E5] px-5 py-3 text-[10.5px] tracking-[0.16em] text-[#FFFFFF] uppercase whitespace-nowrap transition-colors hover:bg-[#FFFFFF] hover:text-[#0B0B0B]"
          >
            ABRIR CAPÍTULO 13
          </button>
        </div>
      </div>
    </section>
  );
}
