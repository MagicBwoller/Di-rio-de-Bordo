import { useMemo, useState } from 'react';
import { Printer, Search, X } from 'lucide-react';
import { CHAPTERS, DIARY_META, DiaryChapter } from '../data/diaryData';

interface IndexViewProps {
  onSelectProject: (projectIndex: number) => void;
  onReturnWork: () => void;
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function chapterMatchesQuery(chapter: DiaryChapter, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  const haystacks: string[] = [
    chapter.id,
    chapter.title,
    chapter.kicker,
    chapter.summary,
  ];
  for (const section of chapter.sections) {
    for (const block of section.blocks) {
      if (block.text) haystacks.push(block.text);
      if (block.rows) {
        for (const row of block.rows) {
          haystacks.push(row.join(' '));
        }
      }
    }
  }
  return normalizeText(haystacks.join(' ')).includes(normalizedQuery);
}

/**
 * CAPÍTULOS View:
 * Clean off-white editorial directory of all 13 chapters with matte numbered plates,
 * instant offline PT-PT text filtering, and direct printing support.
 */
export function IndexView({ onSelectProject, onReturnWork }: IndexViewProps) {
  const [query, setQuery] = useState('');

  const normalizedQuery = normalizeText(query.trim());

  const displayedChapters = useMemo(() => {
    if (!normalizedQuery) return CHAPTERS;
    return CHAPTERS.filter((ch) => chapterMatchesQuery(ch, normalizedQuery));
  }, [normalizedQuery]);

  return (
    <section
      aria-label="Índice de capítulos"
      data-testid="index-view"
      className="no-scrollbar fixed inset-0 z-30 select-text overflow-y-auto bg-[#F3F3F3] px-6 pt-24 pb-20 text-[#0A0A0A] md:px-10 md:pt-28"
    >
      {/* Top-left wordmark returns to PELÍCULA */}
      <div className="fixed top-6 left-6 z-40 md:top-8 md:left-9">
        <button
          type="button"
          onClick={onReturnWork}
          className="font-brand text-[13px] font-extrabold tracking-[0.06em] text-[#0A0A0A] uppercase transition-opacity hover:opacity-65"
        >
          {DIARY_META.title}
        </button>
      </div>

      <div className="mx-auto max-w-[1160px]">
        <div className="flex flex-col justify-between gap-6 border-b border-[#D6D6D6] pb-8 md:flex-row md:items-end">
          <div>
            <p className="font-mono-tech text-[10px] tracking-[0.18em] text-[#6E6E6E] uppercase">
              ÍNDICE INTEGRAL · 13 CAPÍTULOS · {DIARY_META.institution}
            </p>
            <h1 className="font-brand mt-2 text-2xl font-bold tracking-[0.02em] uppercase md:text-3xl">
              CAPÍTULOS
            </h1>
            <p className="font-editorial mt-2 max-w-[54ch] text-[14px] leading-relaxed text-[#4A4A4A]">
              {DIARY_META.subtitle}
            </p>
          </div>

          <div className="flex w-full flex-col gap-3 md:max-w-[460px] md:items-end">
            {/* Offline instant PT-PT chapter search */}
            <div className="flex w-full items-center border-b border-[#0A0A0A] pb-1.5">
              <Search
                className="mr-2.5 h-3.5 w-3.5 shrink-0 text-[#555555]"
                aria-hidden="true"
              />
              <label htmlFor="diary-chapter-search" className="sr-only">
                Pesquisar nos capítulos do diário de bordo
              </label>
              <input
                id="diary-chapter-search"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="PESQUISAR TEMAS, CONCEITOS OU REFERÊNCIAS..."
                className="font-mono-tech w-full bg-transparent text-[11px] tracking-[0.06em] text-[#0A0A0A] placeholder-[#7A7A7A] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Limpar pesquisa"
                  className="ml-1 p-1 text-[#555555] transition-colors hover:text-[#0A0A0A]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between gap-4 md:w-full">
              <span className="font-mono-tech text-[10px] tracking-[0.12em] text-[#6E6E6E] uppercase">
                {displayedChapters.length} DE {CHAPTERS.length} CAPÍTULOS
              </span>
              <button
                type="button"
                onClick={() => window.print()}
                className="font-mono-tech inline-flex items-center gap-2 text-[10px] tracking-[0.14em] text-[#333333] uppercase transition-colors hover:text-[#0A0A0A]"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                <span>IMPRIMIR DIÁRIO</span>
              </button>
            </div>
          </div>
        </div>

        {/* Minimalist Tabular Index Rows */}
        {displayedChapters.length === 0 ? (
          <div className="py-16 text-center">
            <p className="font-editorial text-[15px] text-[#555555]">
              Nenhum capítulo corresponde à expressão pesquisada.
            </p>
            <button
              type="button"
              onClick={() => setQuery('')}
              className="font-mono-tech mt-4 border border-[#0A0A0A] px-4 py-2 text-[10px] tracking-[0.16em] uppercase hover:bg-[#0A0A0A] hover:text-[#F3F3F3]"
            >
              MOSTRAR TODOS OS CAPÍTULOS
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#DFDFDF]">
            {displayedChapters.map((chapter) => {
              const photoCount = chapter.curatedMedia.filter((m) => m.type === 'image').length;
              const videoCount = chapter.curatedMedia.filter((m) => m.type === 'video').length;
              const mediaSummary =
                photoCount === 0 && videoCount === 0
                  ? 'TEXTO'
                  : [
                      photoCount > 0
                        ? `${photoCount} ${photoCount === 1 ? 'FOTO' : 'FOTOS'}`
                        : null,
                      videoCount > 0
                        ? `${videoCount} ${videoCount === 1 ? 'VÍDEO' : 'VÍDEOS'}`
                        : null,
                    ]
                      .filter(Boolean)
                      .join(' · ');

              return (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => onSelectProject(chapter.index - 1)}
                  className="group grid w-full grid-cols-[40px_64px_1fr] items-center gap-4 py-4 text-left transition-colors hover:bg-[#EAEAEA] md:grid-cols-[48px_84px_260px_1fr_140px] md:gap-6 md:px-2"
                >
                  <span className="font-mono-tech text-[11px] tracking-[0.14em] text-[#6E6E6E]">
                    {chapter.id}
                  </span>

                  {/* Matte colored 3:2 miniature numbered plate (transitions to interactive color on row hover) */}
                  <span
                    className="relative flex aspect-[3/2] w-14 items-center justify-center overflow-hidden md:w-20"
                    style={{
                      backgroundColor: chapter.colors.default,
                    }}
                  >
                    <span
                      className="absolute inset-0 opacity-0 transition-opacity duration-400 ease-out group-hover:opacity-100"
                      style={{ backgroundColor: chapter.colors.interactive }}
                    />
                    <span
                      className="relative z-10 text-[16px] font-bold leading-none md:text-[21px]"
                      style={{
                        color: chapter.colors.ink,
                        fontFamily:
                          '"Helvetica Neue", Helvetica, "Archivo", Arial, sans-serif',
                      }}
                    >
                      {chapter.id}
                    </span>
                  </span>

                  <span className="flex flex-col">
                    <span className="font-mono-tech text-[9.5px] tracking-[0.14em] text-[#6E6E6E] uppercase">
                      {chapter.kicker}
                    </span>
                    <span className="font-brand mt-0.5 text-[15px] leading-snug font-bold text-[#0A0A0A]">
                      {chapter.title}
                    </span>
                  </span>

                  <span className="font-editorial hidden text-[13.5px] leading-relaxed text-[#555555] md:block">
                    {chapter.summary}
                  </span>

                  <span className="font-mono-tech hidden text-right text-[10px] tracking-[0.12em] text-[#555555] uppercase md:block">
                    {mediaSummary}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
