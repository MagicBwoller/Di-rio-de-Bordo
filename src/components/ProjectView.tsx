import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  computeShortestChapterDelta,
  DIARY_META,
  DiaryChapter,
  getChapterByIndex,
} from '../data/diaryData';
import { computeCanonicalHeroRect } from '../film/FilmScene';
import { ScreenTargetRect } from '../film/filmGeometry';
import { AmbientLighting } from './AmbientLighting';
import { ChapterContent } from './ChapterContent';
import { ChapterProgressIndicator } from './ChapterProgressIndicator';

interface ProjectViewProps {
  projectIndex: number;
  isVisible: boolean;
  isInteractive: boolean;
  /** 0..1 transition progress synced from the 3D opening/closing animation */
  lightingIntensity?: number;
  onBackToWorks: (heroRect?: ScreenTargetRect) => void;
  onSwitchProject: (newIndex: number, slotDelta: number) => void;
}

/**
 * Editorial Chapter View (#0A0A0A + Dynamic Diffused Ambient Lighting):
 * - Preserves the pixel-exact 3D shared-element hero plate handoff at `heroMetrics`.
 * - Renders an independent diffused ambient light layer tied to the current chapter's matte palette.
 * - Uses a 1320px Swiss 12-column editorial grid with symmetrical photographic curation.
 * - Includes the permanent minimalist 13-segment interactive progress indicator.
 */
export function ProjectView({
  projectIndex,
  isVisible,
  isInteractive,
  lightingIntensity = 1,
  onBackToWorks,
  onSwitchProject,
}: ProjectViewProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const heroPlateRef = useRef<HTMLDivElement>(null);
  const contentWrapperRef = useRef<HTMLDivElement>(null);
  const [heroMetrics, setHeroMetrics] = useState<ScreenTargetRect>(() =>
    computeCanonicalHeroRect(window.innerWidth, window.innerHeight),
  );
  const [isSwitching, setIsSwitching] = useState(false);

  const chapter: DiaryChapter = getChapterByIndex(projectIndex);
  const prevChapter = getChapterByIndex(projectIndex - 1);
  const nextChapter = getChapterByIndex(projectIndex + 1);

  // Keep canonical plate sizing synchronized with the 3D WebGL shared-element destination
  useEffect(() => {
    const updateMetrics = () => {
      setHeroMetrics(computeCanonicalHeroRect(window.innerWidth, window.innerHeight));
    };
    updateMetrics();
    window.addEventListener('resize', updateMetrics);
    return () => window.removeEventListener('resize', updateMetrics);
  }, []);

  // Reset vertical chapter scroll to top whenever opening a chapter
  useEffect(() => {
    if (isVisible && scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [isVisible]);

  // Smooth transition to any target chapter index (delta = +/-1 or direct jump from index/archive)
  const transitionToChapter = useCallback(
    (targetIndex: number, explicitDelta?: number) => {
      if (!isInteractive || isSwitching) return;
      const wrappedTarget = ((targetIndex % 13) + 13) % 13;
      if (wrappedTarget === projectIndex) {
        if (scrollContainerRef.current) {
          gsap.to(scrollContainerRef.current, {
            scrollTop: 0,
            duration: 0.35,
            ease: 'power2.out',
          });
        }
        return;
      }

      const slotDelta =
        explicitDelta !== undefined
          ? explicitDelta
          : computeShortestChapterDelta(projectIndex, wrappedTarget);

      setIsSwitching(true);
      const wrapper = contentWrapperRef.current;
      const scroller = scrollContainerRef.current;
      const direction = slotDelta >= 0 ? 1 : -1;

      if (wrapper) {
        gsap.to(wrapper, {
          opacity: 0,
          x: direction > 0 ? -36 : 36,
          duration: 0.32,
          ease: 'power2.in',
          onComplete: () => {
            if (scroller) scroller.scrollTop = 0;
            onSwitchProject(wrappedTarget, slotDelta);
            gsap.fromTo(
              wrapper,
              { opacity: 0, x: direction > 0 ? 36 : -36 },
              {
                opacity: 1,
                x: 0,
                duration: 0.46,
                ease: 'power3.out',
                onComplete: () => setIsSwitching(false),
              },
            );
          },
        });
      } else {
        onSwitchProject(wrappedTarget, slotDelta);
        setIsSwitching(false);
      }
    },
    [isInteractive, isSwitching, onSwitchProject, projectIndex],
  );

  const handleStepProject = useCallback(
    (delta: number) => {
      transitionToChapter(projectIndex + delta, delta);
    },
    [projectIndex, transitionToChapter],
  );

  const handleJumpToChapter = useCallback(
    (targetIndex: number) => {
      transitionToChapter(targetIndex);
    },
    [transitionToChapter],
  );

  // Prepare seamless return rect when clicking VOLTAR AO ÍNDICE or VOLTAR AO INÍCIO
  const triggerCloseWithRect = useCallback(
    (callback: (rect?: ScreenTargetRect) => void) => {
      if (!isInteractive || isSwitching) return;

      const scroller = scrollContainerRef.current;
      const plate = heroPlateRef.current;

      const readRect = (): ScreenTargetRect | undefined => {
        const rect = plate?.getBoundingClientRect();
        return rect
          ? {
              left: rect.left,
              top: rect.top,
              width: rect.width,
              height: rect.height,
            }
          : undefined;
      };

      if (scroller && scroller.scrollTop > 12) {
        gsap.to(scroller, {
          scrollTop: 0,
          duration: 0.34,
          ease: 'power2.out',
          onComplete: () => {
            callback(readRect());
          },
        });
        return;
      }

      callback(readRect());
    },
    [isInteractive, isSwitching],
  );

  const handleBack = useCallback(() => {
    triggerCloseWithRect(onBackToWorks);
  }, [onBackToWorks, triggerCloseWithRect]);

  const handleScrollTop = useCallback(() => {
    if (scrollContainerRef.current) {
      gsap.to(scrollContainerRef.current, {
        scrollTop: 0,
        duration: 0.55,
        ease: 'power2.out',
      });
    }
  }, []);

  // Escape returns to the film strip; ArrowLeft/ArrowRight switch chapters
  useEffect(() => {
    if (!isInteractive) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.tagName === 'VIDEO' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'Escape') {
        handleBack();
      } else if (e.key === 'ArrowRight') {
        handleStepProject(1);
      } else if (e.key === 'ArrowLeft') {
        handleStepProject(-1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isInteractive, handleBack, handleStepProject]);

  if (!isVisible) return null;

  return (
    <section
      aria-label={`Capítulo ${chapter.id} — ${chapter.title}`}
      data-testid="project-view"
      data-chapter-id={chapter.id}
      className="fixed inset-0 z-20 select-text bg-[#0A0A0A] text-[#EBEBEB]"
      style={{
        opacity: isVisible ? 1 : 0,
        pointerEvents: isInteractive ? 'auto' : 'none',
      }}
    >
      {/* Independent Multi-Source Diffused Cinematic Ambient Lighting Layer */}
      <AmbientLighting
        profile={chapter.lighting}
        surface="dark"
        chapterId={chapter.id}
        intensityScale={lightingIntensity}
      />

      {/* Subtle top scrim so anchored navigation stays legible while scrolling editorial content */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-25 h-24 bg-gradient-to-b from-[#0A0A0A] via-[#0A0A0A]/80 to-transparent"
      />

      {/* Top-Left VOLTAR AO ÍNDICE control (anchored) */}
      <div
        className="fixed top-6 left-6 z-30 md:top-8 md:left-9"
        style={{
          opacity: isInteractive ? 1 : 0,
          transition: 'opacity 360ms ease',
        }}
      >
        <button
          type="button"
          onClick={handleBack}
          data-testid="back-to-index-button"
          className="font-mono-tech inline-flex items-center py-2 text-[11px] font-medium tracking-[0.2em] text-[#E5E5E5] uppercase transition-opacity hover:opacity-65 focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#E5E5E5]"
        >
          VOLTAR AO ÍNDICE
        </button>
      </div>

      {/* Vertically Scrollable Editorial Chapter Container (z-10 sits cleanly above ambient lighting) */}
      <div
        ref={scrollContainerRef}
        data-testid="project-gallery-scroller"
        className="no-scrollbar relative z-10 h-full w-full overflow-y-auto overflow-x-hidden"
      >
        <div
          ref={contentWrapperRef}
          className="flex flex-col items-center pb-36 md:pb-44"
          style={{ paddingTop: `${heroMetrics.top}px` }}
        >
          {/* Canonical Hero Plate Row — flanked by restrained desktop academic metadata that scrolls cleanly away */}
          <div className="relative flex w-full items-start justify-center">
            <aside
              aria-label="Identificação do capítulo"
              className="pointer-events-none absolute top-0 left-9 hidden w-[200px] lg:block xl:w-[230px]"
              style={{
                opacity: isInteractive ? 1 : 0,
                transform: isInteractive ? 'translateY(0)' : 'translateY(8px)',
                transition:
                  'opacity 480ms cubic-bezier(0.16, 1, 0.3, 1) 80ms, transform 480ms cubic-bezier(0.16, 1, 0.3, 1) 80ms',
              }}
            >
              <dl className="font-mono-tech space-y-2.5 text-[10px] tracking-[0.14em] uppercase">
                <div>
                  <dt className="text-[#6E6E6E]">CAPÍTULO</dt>
                  <dd className="mt-0.5 text-[#E5E5E5]">{chapter.id} / 13</dd>
                </div>
                <div>
                  <dt className="text-[#6E6E6E]">PROJETO</dt>
                  <dd className="mt-0.5 text-[#E5E5E5]">{DIARY_META.groupProject}</dd>
                </div>
                <div>
                  <dt className="text-[#6E6E6E]">UNIDADE CURRICULAR</dt>
                  <dd className="mt-0.5 text-[#B5B5B5]">{DIARY_META.curricularUnit}</dd>
                </div>
              </dl>
            </aside>

            {/* Canonical Hero 3:2 Matte Numbered Surface — pixel-matched to 3D detached landing */}
            <div
              ref={heroPlateRef}
              data-testid="project-hero-plate"
              className="flex select-none items-center justify-center"
              style={{
                width: `${heroMetrics.width}px`,
                height: `${heroMetrics.height}px`,
                backgroundColor: chapter.colors.interactive,
                transition: 'background-color 420ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              <span
                className="block font-bold"
                style={{
                  color: chapter.colors.ink,
                  fontFamily: '"Helvetica Neue", Helvetica, "Archivo", Arial, sans-serif',
                  fontSize: `${Math.round(heroMetrics.height * 0.672)}px`,
                  lineHeight: 1,
                }}
              >
                {chapter.id}
              </span>
            </div>

            <aside
              aria-label="Dados académicos"
              className="pointer-events-none absolute top-0 right-9 hidden w-[200px] text-right lg:block xl:w-[230px]"
              style={{
                opacity: isInteractive ? 1 : 0,
                transform: isInteractive ? 'translateY(0)' : 'translateY(8px)',
                transition:
                  'opacity 480ms cubic-bezier(0.16, 1, 0.3, 1) 140ms, transform 480ms cubic-bezier(0.16, 1, 0.3, 1) 140ms',
              }}
            >
              <dl className="font-mono-tech space-y-2.5 text-[10px] tracking-[0.14em] uppercase">
                <div>
                  <dt className="text-[#6E6E6E]">AUTORA</dt>
                  <dd className="mt-0.5 text-[#E5E5E5]">Paloma Manuel</dd>
                </div>
                <div>
                  <dt className="text-[#6E6E6E]">ESTUDANTE · TURMA</dt>
                  <dd className="mt-0.5 text-[#B5B5B5]">
                    {DIARY_META.studentNumber} · {DIARY_META.className}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#6E6E6E]">INSTITUIÇÃO · ANO</dt>
                  <dd className="mt-0.5 text-[#B5B5B5]">
                    {DIARY_META.institution} · {DIARY_META.academicYear}
                  </dd>
                </div>
              </dl>
            </aside>
          </div>

          {/* Complete Editorial Chapter Body (verbatim academic content + curated photography & videos) */}
          <div
            className="w-full"
            style={{
              opacity: isInteractive ? 1 : 0,
              transform: isInteractive ? 'translateY(0)' : 'translateY(10px)',
              transition:
                'opacity 480ms cubic-bezier(0.16, 1, 0.3, 1) 140ms, transform 480ms cubic-bezier(0.16, 1, 0.3, 1) 140ms',
            }}
          >
            <ChapterContent
              chapter={chapter}
              onJumpToChapter={handleJumpToChapter}
              onScrollTop={handleScrollTop}
            />
          </div>

          {/* Bottom Chapter Navigation — Thin Outlined Circular ANTERIOR / SEGUINTE Controls */}
          <nav
            aria-label="Navegação entre capítulos"
            className="mx-auto mt-24 w-full max-w-[1320px] border-t border-[#222222] px-6 pt-16 sm:px-10 md:mt-32 md:pt-20 lg:px-16"
            style={{
              opacity: isInteractive ? 1 : 0,
              transition: 'opacity 460ms ease 200ms',
            }}
          >
            <div className="flex flex-col items-center gap-10">
              <div className="flex items-center justify-center gap-6 md:gap-10">
                <div className="flex flex-col items-center gap-3 text-center">
                  <button
                    type="button"
                    onClick={() => handleStepProject(-1)}
                    aria-label={`Capítulo anterior: ${prevChapter.id} — ${prevChapter.title}`}
                    data-testid="prev-chapter-button"
                    className="font-mono-tech flex h-[96px] w-[96px] flex-col items-center justify-center rounded-full border border-[#363636] bg-transparent text-[9.5px] tracking-[0.14em] text-[#D8D8D8] uppercase transition-colors duration-200 hover:border-[#E5E5E5] hover:text-white focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#E5E5E5] md:h-[112px] md:w-[112px] md:text-[10px]"
                  >
                    <span>ANTERIOR</span>
                    <span className="mt-1 text-[11px] text-[#8E8E8E]">
                      {prevChapter.id}
                    </span>
                  </button>
                  <span className="font-mono-tech hidden max-w-[180px] truncate text-[10px] tracking-[0.08em] text-[#7A7A7A] uppercase sm:block">
                    {prevChapter.title}
                  </span>
                </div>

                <div className="flex flex-col items-center gap-3 text-center">
                  <button
                    type="button"
                    onClick={() => handleStepProject(1)}
                    aria-label={`Capítulo seguinte: ${nextChapter.id} — ${nextChapter.title}`}
                    data-testid="next-chapter-button"
                    className="font-mono-tech flex h-[96px] w-[96px] flex-col items-center justify-center rounded-full border border-[#363636] bg-transparent text-[9.5px] tracking-[0.14em] text-[#D8D8D8] uppercase transition-colors duration-200 hover:border-[#E5E5E5] hover:text-white focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#E5E5E5] md:h-[112px] md:w-[112px] md:text-[10px]"
                  >
                    <span>SEGUINTE</span>
                    <span className="mt-1 text-[11px] text-[#8E8E8E]">
                      {nextChapter.id}
                    </span>
                  </button>
                  <span className="font-mono-tech hidden max-w-[180px] truncate text-[10px] tracking-[0.08em] text-[#7A7A7A] uppercase sm:block">
                    {nextChapter.title}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleBack}
                className="font-mono-tech text-[10.5px] tracking-[0.18em] text-[#8E8E8E] uppercase transition-colors hover:text-[#FFFFFF]"
              >
                VOLTAR AO ÍNDICE
              </button>
            </div>
          </nav>
        </div>
      </div>

      {/* Permanent Minimalist 13-Segment Interactive Progress Indicator */}
      <ChapterProgressIndicator
        activeIndex={projectIndex}
        variant="chapter-dark"
        onSelectChapter={handleJumpToChapter}
        visible={isInteractive && !isSwitching}
      />
    </section>
  );
}
