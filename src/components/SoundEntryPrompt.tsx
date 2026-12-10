import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

interface SoundEntryPromptProps {
  visible: boolean;
  onChoose: (withSound: boolean) => void;
}

/**
 * Minimalist matte frosted-glass initial sound choice interface floating lightly over the live 3D film strip.
 * - Milky translucent white surface (frosted glass) with Safari/Chrome compatibility and @supports fallback.
 * - Preserves full clarity and smooth motion of the 3D film strip behind it without heavy screen darkening.
 * - Both buttons share equal visual weight with subtle hover transparency/luminosity shifts.
 * - Smooth 700ms opacity + blur exit transition once the visitor makes a choice.
 * - Keyboard accessible (Tab between both equal actions, Enter/Space activates, Esc continues silently).
 */
export function SoundEntryPrompt({ visible, onChoose }: SoundEntryPromptProps) {
  const [closing, setClosing] = useState(false);
  const [mounted, setMounted] = useState(visible);
  const soundBtnRef = useRef<HTMLButtonElement>(null);
  const muteBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      setClosing(false);
    } else if (mounted) {
      setClosing(true);
      const timer = window.setTimeout(() => {
        setMounted(false);
      }, 260);
      return () => window.clearTimeout(timer);
    }
  }, [visible, mounted]);

  // Focus the first action gently when shown so keyboard visitors can navigate immediately
  useEffect(() => {
    if (!mounted || closing) return;
    const t = window.setTimeout(() => {
      soundBtnRef.current?.focus({ preventScroll: true });
    }, 120);
    return () => window.clearTimeout(t);
  }, [mounted, closing]);

  useEffect(() => {
    if (!mounted || closing) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleSelect(false);
      } else if (e.key === 'Tab') {
        // Keep Tab cycling cleanly between the two equal choices while prompt is active
        const active = document.activeElement;
        if (active === soundBtnRef.current) {
          e.preventDefault();
          muteBtnRef.current?.focus();
        } else {
          e.preventDefault();
          soundBtnRef.current?.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleSelect = (withSound: boolean) => {
    if (closing) return;
    setClosing(true);
    onChoose(withSound);
    window.setTimeout(() => {
      setMounted(false);
    }, 740);
  };

  if (!mounted) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sound-entry-title"
      aria-describedby="sound-entry-description"
      data-testid="sound-entry-prompt"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-end bg-white/[0.04] px-4 pb-12 transition-opacity duration-700 ease-out sm:pb-16 md:pb-20 ${
        closing ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div
        data-testid="sound-entry-card"
        className={`hc-sound-frosted-card w-full max-w-[560px] px-7 py-8 text-center transition-[opacity,transform,filter] duration-700 ease-out sm:px-11 sm:py-10 ${
          closing
            ? 'translate-y-2 opacity-0 blur-[6px]'
            : 'translate-y-0 opacity-100 blur-0'
        }`}
      >
        {/* Minimalist charcoal soundwave emblem */}
        <div
          aria-hidden="true"
          className="mx-auto mb-5 inline-flex h-4 items-end justify-center gap-[3px]"
        >
          <span className="hc-wave-bar-1 block w-[1.5px] bg-[#202020]/65" />
          <span className="hc-wave-bar-2 block w-[1.5px] bg-[#202020]" />
          <span className="hc-wave-bar-3 block w-[1.5px] bg-[#202020]/75" />
          <span className="hc-wave-bar-1 block w-[1.5px] bg-[#202020]/55" />
        </div>

        <h2
          id="sound-entry-title"
          className="font-brand text-[20px] font-bold tracking-[-0.015em] text-[#1A1A1A] sm:text-[23px]"
        >
          Uma experiência para sentir.
        </h2>

        <p
          id="sound-entry-description"
          className="font-editorial mx-auto mt-3 max-w-[44ch] text-[13.5px] leading-[1.68] text-[#3B3B3B] sm:text-[14.5px]"
        >
          Este diário foi concebido para ser explorado com som. Como preferes entrar?
        </p>

        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-3.5">
          <button
            ref={soundBtnRef}
            type="button"
            onClick={() => handleSelect(true)}
            data-testid="enter-with-sound-button"
            className="hc-sound-frosted-btn font-mono-tech inline-flex w-full items-center justify-center gap-2.5 px-5 py-3 text-[10.5px] font-medium tracking-[0.15em] uppercase"
          >
            <Volume2 className="h-3.5 w-3.5 shrink-0 text-[#202020]/80" aria-hidden="true" />
            <span>ENTRAR COM SOM</span>
          </button>

          <button
            ref={muteBtnRef}
            type="button"
            onClick={() => handleSelect(false)}
            data-testid="continue-without-sound-button"
            className="hc-sound-frosted-btn font-mono-tech inline-flex w-full items-center justify-center gap-2.5 px-5 py-3 text-[10.5px] font-medium tracking-[0.15em] uppercase"
          >
            <VolumeX className="h-3.5 w-3.5 shrink-0 text-[#202020]/80" aria-hidden="true" />
            <span>CONTINUAR SEM SOM</span>
          </button>
        </div>
      </div>
    </div>
  );
}
