import { useEffect, useRef, useState } from 'react';
import { ExternalLink, Music2, Pause, Play, X } from 'lucide-react';
import {
  C418_ALBUM_URLS,
  MUSIC_ENVIRONMENTS,
  soundEngine,
  SoundEngineSnapshot,
} from '../audio/soundEngine';

interface AudioControlProps {
  isDarkSurface: boolean;
  /** On HOME, centers discreetly along the bottom axis between counter and academic metadata */
  placement: 'home-center' | 'corner-right';
}

/**
 * Minimalist global adaptive soundtrack HUD for EM PROCESSO.
 * - Persistent across all pages/chapters; zero interference with WebGL performance (no backdrop-blur).
 * - Displays SOM ON / SOM OFF / ATIVAR SOM, 3-bar monochrome soundwave, pause/resume toggle,
 *   compact volume slider, and a discreet closed-by-default environment popover showing the active
 *   C418 track and the 8 emotional environments.
 */
export function AudioControl({ isDarkSurface, placement }: AudioControlProps) {
  const [snap, setSnap] = useState<SoundEngineSnapshot>(() => soundEngine.getSnapshot());
  const [popoverOpen, setPopoverOpen] = useState(false);

  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return soundEngine.subscribe(setSnap);
  }, []);

  // Close popover cleanly on Escape or outside click
  useEffect(() => {
    if (!popoverOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPopoverOpen(false);
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setPopoverOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onPointerDown);
    };
  }, [popoverOpen]);

  const isAudible = snap.enabled && !snap.paused && snap.isPlaying;
  const label = !snap.enabled
    ? 'SOM OFF'
    : snap.awaitingInteraction
      ? 'ATIVAR SOM'
      : snap.paused
        ? 'PAUSA'
        : 'SOM ON';

  const ariaLabel = !snap.enabled
    ? 'Ativar banda sonora do diário de bordo'
    : snap.awaitingInteraction
      ? 'Ativar banda sonora do diário de bordo'
      : 'Silenciar banda sonora do website';

  const positionClass =
    placement === 'home-center'
      ? 'bottom-14 left-1/2 -translate-x-1/2 sm:bottom-[16px] md:bottom-[24px]'
      : 'top-[22px] right-[74px] md:top-[30px] md:right-[104px]';

  const colorClass = isDarkSurface
    ? 'text-[#CFCFCF] hover:text-[#FFFFFF] focus-visible:outline-[#E5E5E5]'
    : 'text-[#303030] hover:text-[#0A0A0A] focus-visible:outline-[#0A0A0A]';

  const mutedTextClass = isDarkSurface ? 'text-[#8C8C8C]' : 'text-[#6A6A6A]';
  const barColor = isDarkSurface ? '#E5E5E5' : '#0A0A0A';
  const sliderAccent = isDarkSurface ? '#EBEBEB' : '#181818';

  const popoverPositionClass =
    placement === 'home-center'
      ? 'bottom-full left-1/2 mb-3 -translate-x-1/2'
      : 'top-full right-0 mt-3';

  // Solid matte panel surfaces (zero backdrop-blur over WebGL for consistent 60 FPS)
  const panelSurfaceClass = isDarkSurface
    ? 'border-[#2A2A2A] bg-[#0E0E0E] text-[#EBEBEB] shadow-[0_18px_48px_rgba(0,0,0,0.6)]'
    : 'border-[#D4D4D4] bg-[#F7F7F7] text-[#111111] shadow-[0_16px_42px_rgba(0,0,0,0.09)]';

  const panelBorderClass = isDarkSurface ? 'border-[#222222]' : 'border-[#E0E0E0]';
  const panelSecondaryText = isDarkSurface ? 'text-[#9A9A9A]' : 'text-[#5A5A5A]';

  const statusLine = !snap.enabled
    ? 'SILENCIADO'
    : snap.paused
      ? 'EM PAUSA'
      : snap.awaitingInteraction
        ? 'AGUARDA INTERAÇÃO PARA INICIAR'
        : snap.videoDucking
          ? 'ATERRADO PARA ÁUDIO DE VÍDEO'
          : snap.isCrossfading
            ? `TRANSIÇÃO SUAVE (${snap.activeTrack.crossfadeSec.toFixed(1)}S)`
            : 'A REPRODUZIR';

  return (
    <div
      ref={wrapperRef}
      data-testid="global-audio-wrapper"
      data-audio-context={snap.chapterId}
      data-audio-chapter={snap.chapterId}
      data-audio-track={snap.activeTrack.id}
      data-audio-env={snap.activeTrack.environmentId}
      data-audio-state={snap.audioState}
      data-audio-ducking={snap.videoDucking ? 'true' : 'false'}
      className={`fixed z-40 inline-flex items-center gap-2 sm:gap-2.5 ${positionClass}`}
    >
      <button
        type="button"
        onClick={() => {
          if (snap.enabled && snap.awaitingInteraction) {
            soundEngine.setEnabled(true);
          } else {
            soundEngine.toggle();
          }
        }}
        aria-label={ariaLabel}
        aria-pressed={snap.enabled}
        data-testid="global-audio-control"
        data-sound-state={
          !snap.enabled ? 'off' : snap.paused ? 'paused' : snap.isPlaying ? 'on' : 'awaiting'
        }
        className={`font-mono-tech inline-flex items-center gap-2 px-1.5 py-2 text-[9.5px] font-medium tracking-[0.16em] uppercase whitespace-nowrap transition-colors duration-200 focus-visible:outline-1 focus-visible:outline-offset-4 sm:text-[10.5px] ${colorClass}`}
      >
        {/* Minimalist 3-bar soundwave symbol */}
        <span aria-hidden="true" className="inline-flex h-2.5 items-end gap-[2px]">
          <span
            className={`block w-[1.5px] transition-all duration-300 ${
              isAudible ? 'hc-wave-bar-1' : 'h-[3px] opacity-40'
            }`}
            style={{ backgroundColor: barColor }}
          />
          <span
            className={`block w-[1.5px] transition-all duration-300 ${
              isAudible ? 'hc-wave-bar-2' : 'h-[5px] opacity-40'
            }`}
            style={{ backgroundColor: barColor }}
          />
          <span
            className={`block w-[1.5px] transition-all duration-300 ${
              isAudible ? 'hc-wave-bar-3' : 'h-[3px] opacity-40'
            }`}
            style={{ backgroundColor: barColor }}
          />
        </span>
        <span>{label}</span>
      </button>

      {/* Subtle Pause / Resume icon when audio is enabled */}
      {snap.enabled && !snap.awaitingInteraction && (
        <button
          type="button"
          onClick={() => soundEngine.togglePause()}
          aria-label={snap.paused ? 'Retomar música' : 'Pausar música'}
          data-testid="global-audio-pause"
          className={`inline-flex h-6 w-6 items-center justify-center transition-colors duration-200 focus-visible:outline-1 focus-visible:outline-offset-2 ${colorClass}`}
        >
          {snap.paused ? (
            <Play className="h-2.5 w-2.5" aria-hidden="true" />
          ) : (
            <Pause className="h-2.5 w-2.5" aria-hidden="true" />
          )}
        </button>
      )}

      {/* Discreet minimalist volume slider (visible on desktop/tablet when sound is enabled) */}
      {snap.enabled && (
        <label className="hidden items-center gap-1.5 sm:inline-flex">
          <span className="sr-only">Volume da banda sonora</span>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={Math.round(snap.volume * 100)}
            onChange={(e) => soundEngine.setVolume(Number(e.target.value) / 100)}
            aria-label="Volume da banda sonora"
            data-testid="global-audio-volume"
            className={`h-[2px] w-14 cursor-pointer appearance-none rounded-none ${
              isDarkSurface ? 'bg-[#3A3A3A]' : 'bg-[#C4C4C4]'
            }`}
            style={{ accentColor: sliderAccent }}
          />
        </label>
      )}

      {/* Discreet environment & track trigger */}
      <button
        type="button"
        onClick={() => setPopoverOpen((prev) => !prev)}
        aria-expanded={popoverOpen}
        aria-label={`Ambiente sonoro ${snap.activeTrack.environmentName}: ${snap.activeTrack.title} de C418. Ver ambientes musicais`}
        data-testid="soundtrack-drawer-toggle"
        className={`font-mono-tech inline-flex items-center gap-1.5 border-l py-1.5 pl-2.5 text-[9px] tracking-[0.14em] uppercase whitespace-nowrap transition-colors duration-200 focus-visible:outline-1 focus-visible:outline-offset-4 sm:text-[9.5px] ${
          isDarkSurface ? 'border-[#2E2E2E]' : 'border-[#CCCCCC]'
        } ${mutedTextClass} hover:opacity-100 ${colorClass}`}
      >
        <Music2 className="h-3 w-3 shrink-0 opacity-75" aria-hidden="true" />
        <span className="hidden max-w-[132px] truncate md:inline">
          {snap.activeTrack.title}
        </span>
        <span className="sr-only md:hidden">{snap.activeTrack.title}</span>
      </button>

      {/* Compact Editorial Soundtrack Popover (closed by default, zero HUD clutter) */}
      {popoverOpen && (
        <div
          role="dialog"
          aria-label="Banda sonora adaptativa — C418"
          data-testid="soundtrack-popover"
          className={`absolute z-50 w-[308px] max-w-[90vw] border p-4 sm:w-[336px] ${popoverPositionClass} ${panelSurfaceClass}`}
        >
          <div className={`flex items-start justify-between gap-3 border-b pb-3 ${panelBorderClass}`}>
            <div>
              <p className={`font-mono-tech text-[9px] tracking-[0.2em] uppercase ${panelSecondaryText}`}>
                AMBIENTE {snap.activeTrack.environmentCode} · {snap.activeTrack.environmentName}
              </p>
              <p className="font-brand mt-1 text-[15px] font-bold tracking-[-0.01em]">
                {snap.activeTrack.title} — {snap.activeTrack.composer}
              </p>
              <p className={`font-editorial mt-0.5 text-[11.5px] leading-[1.45] ${panelSecondaryText}`}>
                {snap.activeTrack.mood}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPopoverOpen(false)}
              aria-label="Fechar painel da banda sonora"
              className={`inline-flex h-6 w-6 shrink-0 items-center justify-center transition-opacity hover:opacity-70 ${panelSecondaryText}`}
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className={`border-b py-2.5 ${panelBorderClass}`}>
            <p className={`font-mono-tech text-[9px] tracking-[0.15em] uppercase ${panelSecondaryText}`}>
              {statusLine}
            </p>
          </div>

          {/* Compact 8-Environment Adaptive Map */}
          <div className={`max-h-[212px] overflow-y-auto border-b py-2.5 pr-1 ${panelBorderClass}`}>
            <ul className="space-y-1.5">
              {MUSIC_ENVIRONMENTS.map((env) => {
                const isCurrent = env.id === snap.activeTrack.id;
                return (
                  <li
                    key={env.id}
                    className="font-mono-tech flex items-center justify-between gap-2 text-[9.5px] tracking-[0.06em]"
                  >
                    <span
                      className={`truncate ${
                        isCurrent ? 'font-semibold' : panelSecondaryText
                      }`}
                    >
                      {isCurrent ? '● ' : '○ '}
                      {env.title}
                    </span>
                    <span className={`shrink-0 text-[8.5px] uppercase ${panelSecondaryText}`}>
                      {env.chapterRangeLabel}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Official Bandcamp references */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5">
            <a
              href={C418_ALBUM_URLS.volumeAlpha}
              target="_blank"
              rel="noreferrer"
              className={`font-mono-tech inline-flex items-center gap-1 text-[9px] tracking-[0.12em] uppercase underline-offset-4 hover:underline ${panelSecondaryText}`}
            >
              <span>Vol. Alpha</span>
              <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
            </a>
            <a
              href={C418_ALBUM_URLS.volumeBeta}
              target="_blank"
              rel="noreferrer"
              className={`font-mono-tech inline-flex items-center gap-1 text-[9px] tracking-[0.12em] uppercase underline-offset-4 hover:underline ${panelSecondaryText}`}
            >
              <span>Vol. Beta</span>
              <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
