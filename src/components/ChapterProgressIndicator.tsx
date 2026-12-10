import { CHAPTERS } from '../data/diaryData';

interface ChapterProgressIndicatorProps {
  /** Zero-based active chapter index (0..12) */
  activeIndex: number;
  /** Surface mode determines ink & neutral segment contrast */
  variant: 'home-light' | 'chapter-dark';
  /** Called when the user clicks or activates any of the 13 segments */
  onSelectChapter: (chapterIndex: number) => void;
  /** Optional smooth visibility control during transitions */
  visible?: boolean;
}

/**
 * Permanent Minimalist Interactive 13-Chapter Progress Indicator.
 * - Shows `01 / 13` .. `13 / 13`, discreet chapter title, and 13 horizontal matte-colored segments.
 * - Active segment highlights in its exact chapter matte color; others stay neutral and restrained.
 * - Semantic `aria-current="step"` and full keyboard navigation across all 13 segments.
 * - Clicking any segment navigates directly to that chapter using existing cinematic transitions.
 */
export function ChapterProgressIndicator({
  activeIndex,
  variant,
  onSelectChapter,
  visible = true,
}: ChapterProgressIndicatorProps) {
  const safeIndex = ((activeIndex % CHAPTERS.length) + CHAPTERS.length) % CHAPTERS.length;
  const activeChapter = CHAPTERS[safeIndex];
  const isDark = variant === 'chapter-dark';

  const activeSegmentColor = isDark
    ? activeChapter.colors.interactive
    : activeChapter.colors.default;

  if (variant === 'home-light') {
    return (
      <nav
        aria-label="Progresso dos capítulos"
        data-testid="home-progress-indicator"
        data-active-chapter={activeChapter.id}
        className="pointer-events-auto flex flex-col gap-1.5"
      >
        <div
          data-testid="home-film-counter"
          className="font-mono-tech flex items-baseline gap-1.5 text-[8.5px] font-medium tracking-[0.07em] text-[#0A0A0A] uppercase sm:text-[10.5px] sm:tracking-[0.15em]"
        >
          <span
            key={activeChapter.id}
            className="shrink-0 transition-opacity duration-300"
          >
            {activeChapter.id} / 13
          </span>
          <span aria-hidden="true" className="opacity-45">
            ·
          </span>
          <span
            key={`title-${activeChapter.id}`}
            className="max-w-[34vw] truncate opacity-85 transition-opacity duration-300 sm:max-w-[26vw] md:max-w-[30vw]"
          >
            {activeChapter.title}
          </span>
        </div>

        {/* 13 Interactive Matte Progress Segments */}
        <ol className="flex items-center gap-[3px] sm:gap-[4px]" role="list">
          {CHAPTERS.map((ch, idx) => {
            const isActive = idx === safeIndex;
            return (
              <li key={ch.id} className="flex items-center">
                <button
                  type="button"
                  onClick={() => onSelectChapter(idx)}
                  aria-current={isActive ? 'step' : undefined}
                  aria-label={`Capítulo ${ch.id} de 13: ${ch.title}`}
                  title={`${ch.id} / 13 — ${ch.title}`}
                  data-testid={`progress-segment-${ch.id}`}
                  className="group flex h-4 items-center px-[1px] focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#0A0A0A]"
                >
                  <span
                    className={`block h-[2.5px] transition-all duration-300 ease-out ${
                      isActive
                        ? 'w-4 sm:w-6'
                        : 'w-2 bg-[#0A0A0A]/22 group-hover:bg-[#0A0A0A]/55 sm:w-3'
                    }`}
                    style={isActive ? { backgroundColor: activeSegmentColor } : undefined}
                  />
                </button>
              </li>
            );
          })}
        </ol>
      </nav>
    );
  }

  // Dark editorial chapter variant (discreetly anchored bottom-center above chapter content)
  return (
    <nav
      aria-label="Progresso dos capítulos"
      data-testid="chapter-progress-indicator"
      data-active-chapter={activeChapter.id}
      className={`fixed bottom-4 left-1/2 z-30 -translate-x-1/2 border border-[#2A2A2A] bg-[#0B0B0B] px-3.5 py-2 shadow-[0_12px_36px_rgba(0,0,0,0.8)] transition-all duration-300 sm:bottom-5 sm:px-5 sm:py-2.5 ${
        visible ? 'opacity-100' : 'pointer-events-none translate-y-2 opacity-0'
      }`}
    >
      <div className="flex flex-col items-center gap-1.5 sm:flex-row sm:gap-4">
        <div className="font-mono-tech flex items-center gap-2 text-[9px] tracking-[0.14em] uppercase sm:text-[10px]">
          <span
            className="font-medium transition-colors duration-300"
            style={{ color: activeSegmentColor }}
          >
            {activeChapter.id} / 13
          </span>
          <span
            aria-hidden="true"
            className="hidden text-[#4A4A4A] sm:inline"
          >
            ·
          </span>
          <span className="hidden max-w-[190px] truncate text-[#B8B8B8] sm:inline md:max-w-[240px]">
            {activeChapter.title}
          </span>
        </div>

        <ol className="flex items-center gap-[3px] sm:gap-[4px]" role="list">
          {CHAPTERS.map((ch, idx) => {
            const isActive = idx === safeIndex;
            return (
              <li key={ch.id} className="flex items-center">
                <button
                  type="button"
                  onClick={() => onSelectChapter(idx)}
                  aria-current={isActive ? 'step' : undefined}
                  aria-label={`Ir para Capítulo ${ch.id} de 13: ${ch.title}`}
                  title={`${ch.id} / 13 — ${ch.title}`}
                  data-testid={`chapter-progress-segment-${ch.id}`}
                  className="group flex h-4 items-center px-[1px] focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#EBEBEB]"
                >
                  <span
                    className={`block h-[2.5px] transition-all duration-300 ease-out ${
                      isActive
                        ? 'w-5 sm:w-6'
                        : 'w-2 bg-[#FFFFFF]/20 group-hover:bg-[#FFFFFF]/55 sm:w-2.5'
                    }`}
                    style={isActive ? { backgroundColor: activeSegmentColor } : undefined}
                  />
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
