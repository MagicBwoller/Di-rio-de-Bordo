import { useCallback, useEffect, useRef, useState } from 'react';
import { CHAPTERS, DIARY_META, getChapterByIndex } from './data/diaryData';
import { getProjectByIndex } from './data/projectData';
import { AppInteractionState } from './film/filmMath';
import { ScreenTargetRect } from './film/filmGeometry';
import { computeCanonicalHeroRect, FilmScene, HoverInfo } from './film/FilmScene';
import { soundEngine, SoundEngineSnapshot } from './audio/soundEngine';
import { ReadingModeProvider, useReadingMode } from './context/ReadingModeContext';
import { AmbientLighting } from './components/AmbientLighting';
import { AudioControl } from './components/AudioControl';
import { ChapterProgressIndicator } from './components/ChapterProgressIndicator';
import { CustomCursor } from './components/CustomCursor';
import { ProjectView } from './components/ProjectView';
import { MenuButton, MenuOverlay, RouteSection } from './components/Navigation';
import { IndexView } from './components/IndexView';
import { ArchiveView } from './components/ArchiveView';
import { InfoView } from './components/InfoView';
import { PrintDiaryView } from './components/PrintDiaryView';
import { SoundEntryPrompt } from './components/SoundEntryPrompt';

function parseChapterHash(hash: string): number | null {
  const match = /^#capitulo-(\d{2})$/i.exec(hash.trim());
  if (!match) return null;
  const num = Number.parseInt(match[1], 10);
  if (Number.isNaN(num) || num < 1 || num > CHAPTERS.length) return null;
  return num - 1;
}

function AppShell() {
  const canvasMountRef = useRef<HTMLDivElement>(null);
  const filmSceneRef = useRef<FilmScene | null>(null);
  const { reduceMotion } = useReadingMode();

  const [phase, setPhase] = useState<AppInteractionState>('HOME');
  const [activeProjectIndex, setActiveProjectIndex] = useState<number>(0); // Starts on Chapter 01
  const [selectedProjectIndex, setSelectedProjectIndex] = useState<number>(0);
  const [hoveredFrame, setHoveredFrame] = useState<HoverInfo | null>(null);
  const [bgDarkness, setBgDarkness] = useState<number>(0);
  const [webglFailed, setWebglFailed] = useState<boolean>(false);

  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const [section, setSection] = useState<RouteSection>('WORK');
  const [audioSnap, setAudioSnap] = useState<SoundEngineSnapshot>(() =>
    soundEngine.getSnapshot(),
  );

  useEffect(() => {
    return soundEngine.subscribe(setAudioSnap);
  }, []);

  // Mount WebGL FilmScene once inside stable ref container (never re-created on React UI state updates)
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    let scene: FilmScene | null = null;
    try {
      scene = new FilmScene(mount, {
        onActiveProjectChange: (idx) => {
          setActiveProjectIndex(idx);
        },
        onHoverChange: (hover) => {
          setHoveredFrame(hover);
        },
        onPhaseChange: (nextPhase, projIdx) => {
          setPhase(nextPhase);
          setSelectedProjectIndex(projIdx);
        },
        onTransitionProgress: (darkness) => {
          setBgDarkness(darkness);
        },
        getProjectHeroRect: () =>
          computeCanonicalHeroRect(window.innerWidth, window.innerHeight),
      });
      filmSceneRef.current = scene;
    } catch {
      setWebglFailed(true);
    }

    return () => {
      if (scene) {
        scene.dispose();
      }
      filmSceneRef.current = null;
    };
  }, []);

  // Propagate Reading Mode / prefers-reduced-motion to 3D secondary motion
  useEffect(() => {
    filmSceneRef.current?.setReducedMotion(reduceMotion);
  }, [reduceMotion]);

  // Expose live app state on body for non-intrusive inspection & accessibility
  useEffect(() => {
    document.body.dataset.appState = phase;
  }, [phase]);

  const entryPromptVisible = !audioSnap.entryChoiceMade;

  // Pause home film raycasting & horizontal scroll when sound prompt, menu, or secondary views are open
  useEffect(() => {
    const blocked = entryPromptVisible || menuOpen || section !== 'WORK';
    filmSceneRef.current?.setOverlayBlocked(blocked);
  }, [entryPromptVisible, menuOpen, section]);

  // Synchronize adaptive C418 soundtrack strictly when entering/switching/exiting chapters — never on Home scroll/hover
  const audioContextId =
    section === 'WORK' && (phase === 'PROJECT' || phase === 'OPENING')
      ? getChapterByIndex(selectedProjectIndex).id
      : 'HOME';

  useEffect(() => {
    soundEngine.syncAppState(phase, audioContextId);
  }, [phase, audioContextId]);

  const handleBackToWorks = useCallback(
    (heroRect?: ScreenTargetRect) => {
      if (webglFailed || !filmSceneRef.current) {
        setPhase('HOME');
        setBgDarkness(0);
        return;
      }
      filmSceneRef.current.startCloseTransition(heroRect);
    },
    [webglFailed],
  );

  const handleSwitchProject = useCallback((newIndex: number, slotDelta: number) => {
    setSelectedProjectIndex(newIndex);
    setActiveProjectIndex(newIndex);
    filmSceneRef.current?.syncSwitchedProject(newIndex, slotDelta);
  }, []);

  const handleSelectSection = useCallback(
    (nextSection: RouteSection) => {
      if (nextSection === 'WORK' && section !== 'WORK') {
        setSection('WORK');
        return;
      }
      if (nextSection !== 'WORK' && phase === 'PROJECT') {
        if (webglFailed || !filmSceneRef.current) {
          setPhase('HOME');
          setBgDarkness(0);
        } else {
          filmSceneRef.current.startCloseTransition();
        }
      }
      setSection(nextSection);
    },
    [phase, section, webglFailed],
  );

  const handleOpenFromIndex = useCallback(
    (projectIndex: number) => {
      setSection('WORK');
      setMenuOpen(false);

      if (webglFailed || !filmSceneRef.current) {
        setSelectedProjectIndex(projectIndex);
        setActiveProjectIndex(projectIndex);
        setBgDarkness(1);
        setPhase('PROJECT');
        return;
      }

      // Allow one animation frame so overlay unblocks before launching the shared-element extraction
      requestAnimationFrame(() => {
        filmSceneRef.current?.setOverlayBlocked(false);
        filmSceneRef.current?.openProjectByIndex(projectIndex);
      });
    },
    [webglFailed],
  );

  const initialHashPendingRef = useRef<boolean>(
    parseChapterHash(window.location.hash) !== null,
  );
  const phaseRef = useRef<AppInteractionState>(phase);
  const selectedIndexRef = useRef<number>(selectedProjectIndex);

  useEffect(() => {
    phaseRef.current = phase;
    selectedIndexRef.current = selectedProjectIndex;
  }, [phase, selectedProjectIndex]);

  // Support direct chapter links (#capitulo-01 .. #capitulo-13) on initial load and hashchange
  useEffect(() => {
    const applyHash = () => {
      const targetIndex = parseChapterHash(window.location.hash);
      if (targetIndex === null) return;

      if (!soundEngine.getSnapshot().entryChoiceMade) {
        // Direct chapter links enter silently without blocking immediate reading
        soundEngine.chooseEntryAudio(false);
      }

      if (phaseRef.current === 'PROJECT') {
        if (targetIndex !== selectedIndexRef.current) {
          handleSwitchProject(targetIndex, targetIndex - selectedIndexRef.current);
        }
        return;
      }

      handleOpenFromIndex(targetIndex);
    };

    if (initialHashPendingRef.current) {
      applyHash();
      window.setTimeout(() => {
        initialHashPendingRef.current = false;
      }, 1500);
    }

    window.addEventListener('hashchange', applyHash);
    return () => window.removeEventListener('hashchange', applyHash);
  }, [handleOpenFromIndex, handleSwitchProject]);

  // Keep URL hash cleanly synchronized with the active chapter without overwriting initial deep links
  useEffect(() => {
    if (section !== 'WORK') return;
    if (phase === 'PROJECT') {
      initialHashPendingRef.current = false;
    }
    if (initialHashPendingRef.current) return;

    const desiredHash =
      phase === 'PROJECT'
        ? `#capitulo-${getChapterByIndex(selectedProjectIndex).id}`
        : phase === 'HOME'
          ? '#pelicula'
          : null;

    if (desiredHash && window.location.hash !== desiredHash) {
      window.history.replaceState(null, '', desiredHash);
    }
  }, [phase, section, selectedProjectIndex]);

  const activeProject = getProjectByIndex(activeProjectIndex);
  const activeChapter = getChapterByIndex(activeProjectIndex);
  const homeHudOpacity =
    section === 'WORK' && !menuOpen
      ? Math.max(0, Math.min(1, 1 - bgDarkness * 1.65))
      : 0;

  const isDarkSurface =
    menuOpen ||
    section === 'ARCHIVE' ||
    (section === 'WORK' && (bgDarkness > 0.62 || phase === 'PROJECT'));

  const hideNativeCursor =
    !webglFailed &&
    !entryPromptVisible &&
    section === 'WORK' &&
    !menuOpen &&
    phase === 'HOME';

  return (
    <>
      <main
        data-phase={phase}
        data-section={section}
        data-active-frame={activeProject.code}
        className={`relative h-full w-full overflow-hidden select-none print:hidden ${
          hideNativeCursor ? 'hc-hide-native-cursor' : ''
        }`}
        style={{
          backgroundColor: bgDarkness > 0.5 ? '#0B0B0B' : '#F3F3F3',
        }}
      >
        {/* Dedicated WebGL Mount Container (always live for seamless Opening/Closing shared-element transitions) */}
        <div
          ref={canvasMountRef}
          className="fixed inset-0 z-0 h-full w-full"
          aria-label="Película cinematográfica 3D interativa de 35mm com 13 capítulos"
        />

        {/* Subtle peripheral ambient glow harmonized with centered chapter on Home */}
        {section === 'WORK' && (phase === 'HOME' || bgDarkness < 0.45) && !menuOpen && (
          <AmbientLighting
            surface="light"
            profile={activeChapter.lighting}
            chapterId={activeChapter.id}
            intensityScale={Math.max(0, 1 - bgDarkness * 2.2)}
          />
        )}

        {/* Synchronized cinema lighting swell during Opening / Closing 3D transitions */}
        {section === 'WORK' &&
          (phase === 'OPENING' || phase === 'CLOSING') &&
          !menuOpen &&
          bgDarkness > 0.15 && (
            <div className="pointer-events-none fixed inset-0 z-[2]">
              <AmbientLighting
                surface="dark"
                profile={getChapterByIndex(selectedProjectIndex).lighting}
                chapterId={getChapterByIndex(selectedProjectIndex).id}
                intensityScale={Math.max(0, Math.min(1, (bgDarkness - 0.15) / 0.85))}
              />
            </div>
          )}

        {/* Accessible textual fallback if WebGL fails to initialize */}
        {webglFailed && section === 'WORK' && phase === 'HOME' && (
          <section
            aria-label="Índice alternativo dos 13 capítulos"
            data-testid="webgl-fallback-index"
            className="no-scrollbar fixed inset-0 z-5 select-text overflow-y-auto bg-[#F3F3F3] px-6 pt-24 pb-24 text-[#0A0A0A] md:px-10"
          >
            <div className="mx-auto max-w-[1040px]">
              <p className="font-mono-tech text-[10px] tracking-[0.18em] text-[#6E6E6E] uppercase">
                {DIARY_META.institution} · {DIARY_META.curricularUnit} · {DIARY_META.academicYear}
              </p>
              <h1 className="font-brand mt-2 text-2xl font-bold uppercase md:text-3xl">
                {DIARY_META.title}
              </h1>
              <p className="font-editorial mt-2 text-[15px] text-[#444444]">
                {DIARY_META.subtitle}
              </p>
              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {CHAPTERS.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => handleOpenFromIndex(ch.index - 1)}
                    className="group flex flex-col border border-[#DCDCDC] bg-white p-4 text-left transition-colors hover:border-[#0A0A0A]"
                  >
                    <div
                      className="flex aspect-[3/2] w-full items-center justify-center"
                      style={{ backgroundColor: ch.colors.default }}
                    >
                      <span
                        className="text-4xl font-bold"
                        style={{
                          color: ch.colors.ink,
                          fontFamily:
                            '"Helvetica Neue", Helvetica, "Archivo", Arial, sans-serif',
                        }}
                      >
                        {ch.id}
                      </span>
                    </div>
                    <p className="font-mono-tech mt-3 text-[9.5px] tracking-[0.14em] text-[#6E6E6E] uppercase">
                      CAPÍTULO {ch.id}
                    </p>
                    <p className="font-brand mt-1 text-[15px] font-bold text-[#0A0A0A]">
                      {ch.title}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Home Minimalist Anchored HUD (only visible on PELÍCULA home view) */}
        <header
          aria-hidden={homeHudOpacity < 0.05}
          className="pointer-events-none fixed inset-0 z-10"
          style={{
            opacity: homeHudOpacity,
            transition: 'opacity 180ms ease',
          }}
        >
          {/* Top-Left Bold Black EM PROCESSO Wordmark */}
          <div className="pointer-events-auto fixed top-6 left-4 sm:left-6 md:top-8 md:left-9">
            <a
              href="#pelicula"
              onClick={(e) => {
                e.preventDefault();
                setSection('WORK');
                setMenuOpen(false);
              }}
              className="font-brand text-[13px] font-extrabold tracking-[0.06em] text-[#0A0A0A] uppercase"
            >
              {DIARY_META.title}
            </a>
          </div>

          {/* Bottom-Left Permanent Interactive 13-Segment Progress Indicator */}
          <div className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 md:bottom-7 md:left-9">
            <ChapterProgressIndicator
              activeIndex={activeProjectIndex}
              variant="home-light"
              onSelectChapter={handleOpenFromIndex}
            />
          </div>

          {/* Bottom-Right Academic Context Information */}
          <div
            data-testid="home-exposure-info"
            className="font-mono-tech fixed right-4 bottom-5 max-w-[38vw] truncate text-right text-[8.5px] font-medium tracking-[0.07em] text-[#0A0A0A] uppercase sm:right-6 sm:bottom-6 sm:max-w-none sm:text-[11px] sm:tracking-[0.16em] md:right-9 md:bottom-8"
          >
            <span className="sm:hidden">
              {activeProject.exposure.iso} ·{' '}
              {activeProject.exposure.aperture.replace(/^TURMA\s+/i, '')} ·{' '}
              {activeProject.exposure.shutter.replace('2026/2027', '26/27')}
            </span>
            <span className="hidden sm:inline">
              {activeProject.exposure.iso} · {activeProject.exposure.aperture} ·{' '}
              {activeProject.exposure.shutter}
            </span>
          </div>
        </header>

        {/* Individual Editorial Chapter View (#0B0B0B) */}
        <ProjectView
          projectIndex={selectedProjectIndex}
          isVisible={section === 'WORK' && phase === 'PROJECT'}
          isInteractive={section === 'WORK' && phase === 'PROJECT' && !menuOpen}
          lightingIntensity={phase === 'PROJECT' ? 1 : bgDarkness}
          onBackToWorks={handleBackToWorks}
          onSwitchProject={handleSwitchProject}
        />

        {/* Secondary Navigation Views */}
        {section === 'INDEX' && (
          <IndexView
            onSelectProject={handleOpenFromIndex}
            onReturnWork={() => setSection('WORK')}
          />
        )}
        {section === 'ARCHIVE' && (
          <ArchiveView
            onSelectChapter={handleOpenFromIndex}
            onReturnWork={() => setSection('WORK')}
          />
        )}
        {section === 'INFO' && <InfoView onReturnWork={() => setSection('WORK')} />}

        {/* Fullscreen Monochrome Navigation Menu Overlay */}
        <MenuOverlay
          isOpen={menuOpen}
          activeSection={section}
          onSelectSection={handleSelectSection}
          onClose={() => setMenuOpen(false)}
        />

        {/* Persistent Minimalist Global Audio Control (uninterrupted across all views & chapters) */}
        <AudioControl
          isDarkSurface={isDarkSurface}
          placement={
            section === 'WORK' && phase === 'HOME' && !menuOpen
              ? 'home-center'
              : 'corner-right'
          }
        />

        {/* Persistent Minimalist Circular Top-Right Menu Button */}
        <MenuButton
          isOpen={menuOpen}
          isLightButton={isDarkSurface}
          onToggle={() => setMenuOpen((prev) => !prev)}
        />

        {/* Minimalist Initial Sound Choice Overlay (shown once per session over the live 3D film strip) */}
        <SoundEntryPrompt
          visible={entryPromptVisible}
          onChoose={(withSound) => soundEngine.chooseEntryAudio(withSound)}
        />

        {/* Custom Interpolated Desktop Cursor (disabled on touch devices, prompt, & secondary pages) */}
        <CustomCursor
          hoveredProjectIndex={hoveredFrame ? hoveredFrame.projectIndex : null}
          phase={phase}
          isDarkTheme={isDarkSurface}
          disabled={
            webglFailed ||
            entryPromptVisible ||
            menuOpen ||
            section !== 'WORK' ||
            phase === 'PROJECT'
          }
        />
      </main>

      {/* Clean Semantic Printable Version of the Full Academic Diary */}
      <PrintDiaryView />
    </>
  );
}

export default function App() {
  return (
    <ReadingModeProvider>
      <AppShell />
    </ReadingModeProvider>
  );
}
