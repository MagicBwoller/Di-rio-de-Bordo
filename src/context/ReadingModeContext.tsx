import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { soundEngine } from '../audio/soundEngine';

export interface ReadingModeContextValue {
  /** True when the user explicitly enabled MODO DE LEITURA */
  readingMode: boolean;
  /** True when OS prefers-reduced-motion: reduce is active */
  osReducedMotion: boolean;
  /** Effective reduced motion flag (readingMode || osReducedMotion) */
  reduceMotion: boolean;
  toggleReadingMode: () => void;
  setReadingMode: (next: boolean) => void;
}

const ReadingModeContext = createContext<ReadingModeContextValue>({
  readingMode: false,
  osReducedMotion: false,
  reduceMotion: false,
  toggleReadingMode: () => {},
  setReadingMode: () => {},
});

/**
 * Coordinates MODO DE LEITURA across the entire application:
 * - Pauses floating media suspension, secondary 3D motion, and automatic video playback.
 * - Silences ambient music while saving the visitor's prior audio preference so turning
 *   MODO DE LEITURA off cleanly restores their previous sound configuration.
 * - Automatically respects the operating system's `prefers-reduced-motion: reduce` setting.
 */
export function ReadingModeProvider({ children }: { children: ReactNode }) {
  const [readingMode, setReadingModeState] = useState(false);
  const [osReducedMotion, setOsReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const savedAudioPrefRef = useRef<{ enabled: boolean; paused: boolean } | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setOsReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setOsReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const setReadingMode = useCallback((next: boolean) => {
    setReadingModeState((prev) => {
      if (prev === next) return prev;
      if (next) {
        const snap = soundEngine.getSnapshot();
        savedAudioPrefRef.current = { enabled: snap.enabled, paused: snap.paused };
        if (snap.enabled) {
          soundEngine.setEnabled(false);
        }
      } else {
        const saved = savedAudioPrefRef.current;
        savedAudioPrefRef.current = null;
        if (saved && saved.enabled) {
          soundEngine.setEnabled(true);
          if (saved.paused) {
            soundEngine.setPaused(true);
          }
        }
      }
      return next;
    });
  }, []);

  const toggleReadingMode = useCallback(() => {
    setReadingMode(!readingMode);
  }, [readingMode, setReadingMode]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.body.dataset.readingMode = readingMode ? 'true' : 'false';
  }, [readingMode]);

  const value = useMemo<ReadingModeContextValue>(
    () => ({
      readingMode,
      osReducedMotion,
      reduceMotion: readingMode || osReducedMotion,
      toggleReadingMode,
      setReadingMode,
    }),
    [readingMode, osReducedMotion, toggleReadingMode, setReadingMode],
  );

  return <ReadingModeContext.Provider value={value}>{children}</ReadingModeContext.Provider>;
}

export function useReadingMode(): ReadingModeContextValue {
  return useContext(ReadingModeContext);
}
