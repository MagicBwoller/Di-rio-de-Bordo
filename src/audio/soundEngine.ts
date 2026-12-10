/**
 * Persistent Adaptive Web Audio API Soundtrack Manager for EM PROCESSO.
 *
 * Architecture:
 *   Estado atual do website (Página inicial · Capítulos · Vídeos)
 *     -> AudioManager (Seleção de ambiente, máquina de estados e controlo de transições)
 *     -> [ Canal A (HTMLAudioElement -> MediaElementAudioSource -> DeckGain A)
 *        | Canal B (HTMLAudioElement -> MediaElementAudioSource -> DeckGain B) ]
 *     -> Music Bus (Crossfade equal-power · Normalização LUFS/RMS · Video Ducking -15.9 dB)
 *     -> Master Safety Limiter -> Master Audio Gain (Volume geral e silenciamento) -> Destination
 *
 * Guarantees:
 * - Zero procedural or synthesized music — exclusively plays the 8 real authorized C418 MP3 files.
 * - Single shared AudioContext, lazily unlocked on valid user gesture per browser Autoplay Policy.
 * - Equal-power crossfades via Web Audio AudioParam.setValueCurveAtTime (5–8s), synchronized to audioCtx.currentTime.
 * - Never overlaps >2 tracks even under rapid chapter skipping; verifies readyState >= 2 before crossfading.
 * - Session playback position memory per track so returning to an environment continues naturally.
 * - Full-track natural playback with calm breathing silence before gentle replay.
 * - Hovering or scrolling the Home film strip never switches or restarts music.
 */

import { AppInteractionState } from '../film/filmMath';
import {
  AudioEngineState,
  buildEqualPowerCurve,
  C418_ALBUM_URLS,
  CHAPTER_SOUNDTRACK_MAP,
  computeCrossfadeDurationSec,
  computeEqualPowerCrossfade,
  computeResumeTime,
  DEFAULT_MASTER_VOLUME,
  getNeighborTrackIds,
  getTrackById,
  getTrackForContext,
  MinecraftTrackId,
  MUSIC_BUS_BASE_GAIN,
  MUSIC_ENVIRONMENTS,
  MusicTrackConfig,
  VIDEO_DUCK_DOWN_SEC,
  VIDEO_DUCK_GAIN,
  VIDEO_DUCK_UP_SEC,
} from './musicConfig';

export {
  C418_ALBUM_URLS,
  CHAPTER_SOUNDTRACK_MAP,
  computeEqualPowerCrossfade,
  getTrackForContext,
  MUSIC_ENVIRONMENTS,
};
export type { AudioEngineState, MinecraftTrackId, MusicTrackConfig };

export const SOUND_STORAGE_KEY = 'em_processo_sound_pref';
export const SOUND_VOLUME_STORAGE_KEY = 'em_processo_sound_volume';
export const AUDIO_ENTRY_SESSION_KEY = 'em_processo_audio_entry_choice';

export type SessionAudioChoice = 'sound' | 'muted' | null;

export function resolveSessionAudioChoice(raw: string | null | undefined): SessionAudioChoice {
  if (raw === 'sound') return 'sound';
  if (raw === 'muted') return 'muted';
  return null;
}

export interface SoundEngineSnapshot {
  /** User's global ON/OFF mute preference */
  enabled: boolean;
  /** True once the visitor has chosen ENTRAR COM SOM or CONTINUAR SEM SOM in this session */
  entryChoiceMade: boolean;
  /** True when user explicitly paused playback while keeping sound enabled */
  paused: boolean;
  /** True when real C418 audio is actively playing */
  isPlaying: boolean;
  /** True when browser Autoplay Policy requires a first user gesture */
  awaitingInteraction: boolean;
  /** True while a crossfade between two environments is in progress */
  isCrossfading: boolean;
  /** True when a chapter video currently has audio unmuted (smoothly ducking Music Bus) */
  videoDucking: boolean;
  /** Master volume multiplier (0..1, persisted in localStorage) */
  volume: number;
  /** Active context key ("HOME" or "01".."13") */
  chapterId: string;
  /** Explicit audio engine state machine phase */
  audioState: AudioEngineState;
  /** Assigned C418 track & emotional environment for the current context */
  activeTrack: MusicTrackConfig;
  /** Track ID currently sounding on the primary deck (may trail briefly during preload) */
  playingTrackId: MinecraftTrackId | null;
}

export function clampVolume(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_MASTER_VOLUME;
  return Number(Math.max(0, Math.min(1, value)).toFixed(3));
}

export function resolveStoredVolume(raw: string | null | undefined): number {
  if (raw === null || raw === undefined || raw.trim() === '') return DEFAULT_MASTER_VOLUME;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return DEFAULT_MASTER_VOLUME;
  return clampVolume(parsed);
}

export function resolveStoredSoundPreference(raw: string | null | undefined): boolean {
  if (raw === 'off') return false;
  return true;
}

/**
 * Pure helper: computes effective target music gain accounting for master toggle, pause, volume & video ducking.
 */
export function computeEffectiveAudioGain(
  enabled: boolean,
  volume: number,
  videoAudioActive: boolean,
  paused = false,
): number {
  if (!enabled || paused) return 0;
  const v = clampVolume(volume);
  return videoAudioActive ? Number((v * VIDEO_DUCK_GAIN).toFixed(4)) : v;
}

type Listener = (snapshot: SoundEngineSnapshot) => void;
type VideoMuteCallback = () => void;

interface AudioDeck {
  id: 'A' | 'B';
  el: HTMLAudioElement;
  sourceNode: MediaElementAudioSourceNode | null;
  gainNode: GainNode | null;
  trackId: MinecraftTrackId | null;
  /** Fallback linear fade multiplier [0..1] when Web Audio is unavailable */
  fallbackFade: number;
  endedHandler: () => void;
}

export class AudioManager {
  private audioCtx: AudioContext | null = null;
  private musicBusGain: GainNode | null = null;
  private musicDuckGain: GainNode | null = null;
  private filmSfxBus: GainNode | null = null;
  private navSfxBus: GainNode | null = null;
  private videoBus: GainNode | null = null;
  private masterLimiter: DynamicsCompressorNode | null = null;
  private masterGain: GainNode | null = null;
  private webAudioConnected = false;

  private deckA: AudioDeck | null = null;
  private deckB: AudioDeck | null = null;
  private activeDeckId: 'A' | 'B' = 'A';

  private transitionSerial = 0;
  private crossfadeCleanupTimer: number | null = null;
  private fallbackCrossfadeRaf: number | null = null;
  private naturalPauseTimer: number | null = null;
  private preloadedTracks = new Set<MinecraftTrackId>();
  private preloadElements: HTMLAudioElement[] = [];

  /** Session playback position memory per C418 track */
  private savedPositions = new Map<MinecraftTrackId, number>();

  private enabled = false;
  private entryChoiceMade = false;
  private paused = false;
  private isPlaying = false;
  private isCrossfading = false;
  private awaitingInteraction = false;
  private gestureListenersBound = false;
  private volume = DEFAULT_MASTER_VOLUME;
  private chapterId = 'HOME';
  private appPhase: AppInteractionState = 'HOME';
  private audioState: AudioEngineState = 'HOME';
  private playingTrackId: MinecraftTrackId | null = null;

  private activeVideoId: string | null = null;
  private activeVideoMuteCb: VideoMuteCallback | null = null;
  private listeners = new Set<Listener>();
  private unlockHandler: (() => void) | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        this.volume = resolveStoredVolume(
          window.localStorage.getItem(SOUND_VOLUME_STORAGE_KEY),
        );
        const sessionChoice = resolveSessionAudioChoice(
          window.sessionStorage.getItem(AUDIO_ENTRY_SESSION_KEY),
        );
        if (sessionChoice === 'sound') {
          this.entryChoiceMade = true;
          this.enabled = resolveStoredSoundPreference(
            window.localStorage.getItem(SOUND_STORAGE_KEY),
          );
        } else if (sessionChoice === 'muted') {
          this.entryChoiceMade = true;
          this.enabled = false;
        } else {
          // First entry in this browser session: strictly silent until visitor chooses
          this.entryChoiceMade = false;
          this.enabled = false;
        }
      } catch {
        this.entryChoiceMade = false;
        this.enabled = false;
        this.volume = DEFAULT_MASTER_VOLUME;
      }

      this.audioState = this.computeAudioState();

      // Preload Aria Math silently so clicking ENTRAR COM SOM begins smoothly with zero delay
      this.preloadTrack('aria-math', 'auto');
      if (this.entryChoiceMade && this.enabled) {
        this.bindFirstGestureUnlock();
      }
    }
  }

  public getSnapshot(): SoundEngineSnapshot {
    const activeTrack = getTrackForContext(this.chapterId);
    return {
      enabled: this.enabled,
      entryChoiceMade: this.entryChoiceMade,
      paused: this.paused,
      isPlaying: this.isPlaying,
      awaitingInteraction: this.awaitingInteraction,
      isCrossfading: this.isCrossfading,
      videoDucking: this.activeVideoId !== null,
      volume: this.volume,
      chapterId: this.chapterId,
      audioState: this.audioState,
      activeTrack,
      playingTrackId: this.playingTrackId,
    };
  }

  public chooseEntryAudio(withSound: boolean): void {
    this.entryChoiceMade = true;
    try {
      window.sessionStorage.setItem(
        AUDIO_ENTRY_SESSION_KEY,
        withSound ? 'sound' : 'muted',
      );
      window.localStorage.setItem(SOUND_STORAGE_KEY, withSound ? 'on' : 'off');
    } catch {
      // ignore storage restrictions
    }

    if (withSound) {
      this.enabled = true;
      this.paused = false;
      this.unbindFirstGestureUnlock();
      this.ensureAudioGraph();
      if (this.audioCtx && this.audioCtx.state === 'suspended') {
        this.audioCtx.resume().catch(() => {});
      }
      this.rampMasterGain(this.volume, 0.2);
      // Progressive ~3-second atmospheric fade-in for Aria Math on initial entry
      void this.syncPlaybackForContext(this.chapterId, false, 3.0);
    } else {
      this.setEnabled(false);
    }
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    this.audioState = this.computeAudioState();
    const snap = this.getSnapshot();
    if (typeof document !== 'undefined' && document.body) {
      document.body.dataset.audioTrack = snap.activeTrack.id;
      document.body.dataset.audioPlaying = snap.isPlaying ? 'true' : 'false';
      document.body.dataset.audioDucking = snap.videoDucking ? 'true' : 'false';
      document.body.dataset.audioEnabled = snap.enabled ? 'true' : 'false';
    }
    this.listeners.forEach((fn) => fn(snap));
  }

  private computeAudioState(): AudioEngineState {
    if (!this.enabled) return 'MUSIC_MUTED';
    if (this.paused) return 'AUDIO_PAUSED';
    if (this.appPhase === 'OPENING') return 'OPENING';
    if (this.appPhase === 'CLOSING') return 'CLOSING';
    if (this.appPhase === 'PROJECT') {
      return this.isCrossfading ? 'CHAPTER_TRANSITION' : 'CHAPTER_ACTIVE';
    }
    return 'HOME';
  }

  private ensureAudioGraph(): void {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return;

    if (!this.deckA) {
      this.deckA = this.createDeck('A');
    }
    if (!this.deckB) {
      this.deckB = this.createDeck('B');
    }

    if (this.webAudioConnected) return;

    const AudioCtxCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

    if (!AudioCtxCtor) return;

    try {
      const ctx = new AudioCtxCtor();
      this.audioCtx = ctx;

      // Dedicated Buses matching the system audio architecture
      this.musicBusGain = ctx.createGain();
      this.musicBusGain.gain.value = MUSIC_BUS_BASE_GAIN;

      this.musicDuckGain = ctx.createGain();
      this.musicDuckGain.gain.value = this.activeVideoId ? VIDEO_DUCK_GAIN : 1.0;

      this.filmSfxBus = ctx.createGain();
      this.filmSfxBus.gain.value = 0.08;

      this.navSfxBus = ctx.createGain();
      this.navSfxBus.gain.value = 0.1;

      this.videoBus = ctx.createGain();
      this.videoBus.gain.value = 1.0;

      // Transparent master safety limiter so boosted quiet Volume Alpha piano peaks never clip
      this.masterLimiter = ctx.createDynamicsCompressor();
      this.masterLimiter.threshold.value = -3.0;
      this.masterLimiter.knee.value = 8.0;
      this.masterLimiter.ratio.value = 4.0;
      this.masterLimiter.attack.value = 0.008;
      this.masterLimiter.release.value = 0.18;

      this.masterGain = ctx.createGain();
      this.masterGain.gain.value = this.enabled && !this.paused ? this.volume : 0.0;

      // Wire Canal A & Canal B -> Music Bus -> Ducking -> Limiter -> Master -> Destination
      this.connectDeckToGraph(this.deckA, ctx, this.musicBusGain);
      this.connectDeckToGraph(this.deckB, ctx, this.musicBusGain);

      this.musicBusGain.connect(this.musicDuckGain);
      this.musicDuckGain.connect(this.masterLimiter);
      this.filmSfxBus.connect(this.masterLimiter);
      this.navSfxBus.connect(this.masterLimiter);
      this.videoBus.connect(this.masterLimiter);

      this.masterLimiter.connect(this.masterGain);
      this.masterGain.connect(ctx.destination);

      this.webAudioConnected = true;
    } catch {
      // Graceful fallback to HTMLAudioElement direct volume control
      this.webAudioConnected = false;
    }
  }

  private createDeck(id: 'A' | 'B'): AudioDeck {
    const el = new Audio();
    el.loop = false; // Natural full-track playback with breathing pause on 'ended'
    el.preload = 'auto';
    el.crossOrigin = 'anonymous';
    el.volume = 1.0;

    const deck: AudioDeck = {
      id,
      el,
      sourceNode: null,
      gainNode: null,
      trackId: null,
      fallbackFade: 0,
      endedHandler: () => {
        this.handleDeckEnded(deck);
      },
    };
    el.addEventListener('ended', deck.endedHandler);
    return deck;
  }

  private connectDeckToGraph(deck: AudioDeck, ctx: AudioContext, targetBus: GainNode): void {
    if (deck.sourceNode && deck.gainNode) return;
    const source = ctx.createMediaElementSource(deck.el);
    const gain = ctx.createGain();
    gain.gain.value = 0.0;
    source.connect(gain);
    gain.connect(targetBus);
    deck.sourceNode = source;
    deck.gainNode = gain;
  }

  private getActiveDeck(): AudioDeck | null {
    return this.activeDeckId === 'A' ? this.deckA : this.deckB;
  }

  private getStandbyDeck(): AudioDeck | null {
    return this.activeDeckId === 'A' ? this.deckB : this.deckA;
  }

  private preloadTrack(trackId: MinecraftTrackId, mode: 'auto' | 'metadata' = 'metadata'): void {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return;
    if (this.preloadedTracks.has(trackId)) return;
    this.preloadedTracks.add(trackId);

    const track = getTrackById(trackId);
    const preloader = new Audio();
    preloader.preload = mode;
    preloader.src = track.filePath;
    this.preloadElements.push(preloader);
    // Keep cache bounded to avoid excessive memory retention
    if (this.preloadElements.length > 4) {
      const removed = this.preloadElements.shift();
      if (removed) {
        removed.src = '';
      }
    }
  }

  private preloadNeighborsForContext(contextId: string): void {
    const neighbors = getNeighborTrackIds(contextId);
    for (const id of neighbors) {
      this.preloadTrack(id, 'metadata');
    }
  }

  private bindFirstGestureUnlock(): void {
    if (this.gestureListenersBound || typeof window === 'undefined') return;
    this.gestureListenersBound = true;

    const unlock = () => {
      this.unbindFirstGestureUnlock();
      if (this.enabled && !this.paused) {
        void this.syncPlaybackForContext(this.chapterId, false);
      }
    };
    window.addEventListener('pointerdown', unlock, { passive: true, once: true });
    window.addEventListener('keydown', unlock, { passive: true, once: true });
    this.unlockHandler = unlock;
  }

  private unbindFirstGestureUnlock(): void {
    if (!this.gestureListenersBound || !this.unlockHandler || typeof window === 'undefined') {
      return;
    }
    window.removeEventListener('pointerdown', this.unlockHandler);
    window.removeEventListener('keydown', this.unlockHandler);
    this.gestureListenersBound = false;
    this.unlockHandler = null;
  }

  private clearTimers(): void {
    if (this.crossfadeCleanupTimer !== null) {
      window.clearTimeout(this.crossfadeCleanupTimer);
      this.crossfadeCleanupTimer = null;
    }
    if (this.fallbackCrossfadeRaf !== null) {
      cancelAnimationFrame(this.fallbackCrossfadeRaf);
      this.fallbackCrossfadeRaf = null;
    }
    if (this.naturalPauseTimer !== null) {
      window.clearTimeout(this.naturalPauseTimer);
      this.naturalPauseTimer = null;
    }
  }

  private saveDeckPosition(deck: AudioDeck | null): void {
    if (!deck || !deck.trackId) return;
    const t = deck.el.currentTime;
    if (Number.isFinite(t) && t > 0) {
      this.savedPositions.set(deck.trackId, t);
    }
  }

  private applyFallbackVolumes(): void {
    if (this.webAudioConnected) return;
    const master =
      computeEffectiveAudioGain(
        this.enabled,
        this.volume,
        this.activeVideoId !== null,
        this.paused,
      ) * MUSIC_BUS_BASE_GAIN;

    for (const deck of [this.deckA, this.deckB]) {
      if (!deck) continue;
      const trackGain = deck.trackId ? getTrackById(deck.trackId).gainAdjust : 1;
      deck.el.volume = Math.max(0, Math.min(1, deck.fallbackFade * trackGain * master));
    }
  }

  private safeSetParam(param: AudioParam, value: number, now: number): void {
    const safeVal = Number.isFinite(value) ? Math.max(0, value) : 0;
    try {
      param.cancelScheduledValues(0);
      param.setValueAtTime(safeVal, now);
    } catch {
      param.value = safeVal;
    }
  }

  private safeRampParam(
    param: AudioParam,
    targetValue: number,
    now: number,
    durationSec: number,
  ): void {
    const current = Number.isFinite(param.value) ? Math.max(0, param.value) : 0;
    const target = Number.isFinite(targetValue) ? Math.max(0, targetValue) : 0;
    try {
      param.cancelScheduledValues(0);
      param.setValueAtTime(current, now);
      param.linearRampToValueAtTime(target, now + Math.max(0.01, durationSec));
    } catch {
      param.value = target;
    }
  }

  private safeScheduleCurve(
    param: AudioParam,
    curve: Float32Array,
    now: number,
    durationSec: number,
  ): void {
    const startVal = Number.isFinite(curve[0]) ? Math.max(0, curve[0]) : 0;
    const endVal = Number.isFinite(curve[curve.length - 1])
      ? Math.max(0, curve[curve.length - 1])
      : 0;
    try {
      param.cancelScheduledValues(0);
      param.setValueAtTime(startVal, now);
      param.setValueCurveAtTime(curve, now + 0.005, Math.max(0.05, durationSec));
    } catch {
      param.value = endVal;
    }
  }

  private rampMasterGain(targetGain: number, durationSec = 0.14): void {
    if (this.webAudioConnected && this.audioCtx && this.masterGain) {
      this.safeRampParam(
        this.masterGain.gain,
        Math.max(0, targetGain),
        this.audioCtx.currentTime,
        durationSec,
      );
    } else {
      this.applyFallbackVolumes();
    }
  }

  private handleDeckEnded(deck: AudioDeck): void {
    const active = this.getActiveDeck();
    if (!active || active.id !== deck.id || !deck.trackId) return;

    const finishedTrack = getTrackById(deck.trackId);
    this.savedPositions.set(finishedTrack.id, 0);

    if (!this.enabled || this.paused) {
      this.isPlaying = false;
      this.emit();
      return;
    }

    // Calm natural breathing silence after the full track finishes, then gentle fade-in replay
    const serial = this.transitionSerial;
    if (this.naturalPauseTimer !== null) {
      window.clearTimeout(this.naturalPauseTimer);
    }
    this.naturalPauseTimer = window.setTimeout(() => {
      this.naturalPauseTimer = null;
      if (
        serial !== this.transitionSerial ||
        !this.enabled ||
        this.paused ||
        this.getActiveDeck()?.id !== deck.id ||
        deck.trackId !== finishedTrack.id
      ) {
        return;
      }

      deck.el.currentTime = 0;
      if (this.webAudioConnected && this.audioCtx && deck.gainNode) {
        const now = this.audioCtx.currentTime;
        const curve = buildEqualPowerCurve('in', finishedTrack.gainAdjust, 48);
        this.safeScheduleCurve(deck.gainNode.gain, curve, now, 2.6);
      } else {
        deck.fallbackFade = 1;
        this.applyFallbackVolumes();
      }
      deck.el.play().catch(() => {});
    }, finishedTrack.naturalPauseSec * 1000);
  }

  private waitForAudioReady(el: HTMLAudioElement, serial: number): Promise<boolean> {
    if (el.readyState >= 2) return Promise.resolve(true);

    return new Promise((resolve) => {
      let settled = false;
      const done = (ok: boolean) => {
        if (settled) return;
        settled = true;
        el.removeEventListener('canplay', onReady);
        el.removeEventListener('loadeddata', onReady);
        el.removeEventListener('error', onError);
        window.clearTimeout(timeout);
        resolve(ok && serial === this.transitionSerial);
      };

      const onReady = () => done(true);
      const onError = () => done(false);

      el.addEventListener('canplay', onReady, { once: true });
      el.addEventListener('loadeddata', onReady, { once: true });
      el.addEventListener('error', onError, { once: true });
      const timeout = window.setTimeout(() => done(el.readyState >= 1), 3500);
    });
  }

  public toggle(): void {
    this.setEnabled(!this.enabled);
  }

  public setEnabled(nextEnabled: boolean): void {
    this.enabled = nextEnabled;
    if (nextEnabled && !this.entryChoiceMade) {
      this.entryChoiceMade = true;
      try {
        window.sessionStorage.setItem(AUDIO_ENTRY_SESSION_KEY, 'sound');
      } catch {
        // ignore storage errors
      }
    }
    try {
      window.localStorage.setItem(SOUND_STORAGE_KEY, nextEnabled ? 'on' : 'off');
    } catch {
      // ignore storage errors
    }

    if (nextEnabled) {
      this.paused = false;
      this.unbindFirstGestureUnlock();
      this.ensureAudioGraph();
      if (this.audioCtx && this.audioCtx.state === 'suspended') {
        this.audioCtx.resume().catch(() => {});
      }
      this.rampMasterGain(this.volume, 0.22);
      void this.syncPlaybackForContext(this.chapterId, false);
    } else {
      this.awaitingInteraction = false;
      this.isCrossfading = false;
      this.transitionSerial++;
      this.clearTimers();
      this.saveDeckPosition(this.getActiveDeck());
      this.rampMasterGain(0, 0.16);
      window.setTimeout(() => {
        if (!this.enabled) {
          this.deckA?.el.pause();
          this.deckB?.el.pause();
        }
      }, 170);
      this.isPlaying = false;
      this.emit();
    }
  }

  public togglePause(): void {
    if (!this.enabled) {
      this.setEnabled(true);
      return;
    }
    this.setPaused(!this.paused);
  }

  public setPaused(nextPaused: boolean): void {
    if (!this.enabled) return;
    this.paused = nextPaused;

    if (nextPaused) {
      this.isCrossfading = false;
      this.transitionSerial++;
      this.clearTimers();
      this.saveDeckPosition(this.getActiveDeck());
      this.rampMasterGain(0, 0.18);
      window.setTimeout(() => {
        if (this.paused) {
          this.deckA?.el.pause();
          this.deckB?.el.pause();
        }
      }, 190);
      this.isPlaying = false;
      this.emit();
    } else {
      this.ensureAudioGraph();
      if (this.audioCtx && this.audioCtx.state === 'suspended') {
        this.audioCtx.resume().catch(() => {});
      }
      this.rampMasterGain(this.volume, 0.24);
      void this.syncPlaybackForContext(this.chapterId, false);
    }
  }

  public setVolume(nextVolume: number): void {
    this.volume = clampVolume(nextVolume);
    try {
      window.localStorage.setItem(SOUND_VOLUME_STORAGE_KEY, String(this.volume));
    } catch {
      // ignore storage errors
    }
    if (this.enabled && !this.paused) {
      this.rampMasterGain(this.volume, 0.08);
    }
    this.emit();
  }

  /**
   * Synchronizes the explicit app transition phase and active context ("HOME" or "01".."13").
   * - Hovering frames or scrolling on HOME never triggers a track change.
   * - Moving between chapters in the same emotional environment keeps playback completely uninterrupted.
   * - Entering/exiting an environment initiates a smooth 5–8s equal-power crossfade.
   */
  public syncAppState(phase: AppInteractionState, contextId: string): void {
    const normalized = CHAPTER_SOUNDTRACK_MAP[contextId] ? contextId : 'HOME';
    const contextChanged = this.chapterId !== normalized;
    const phaseChanged = this.appPhase !== phase;

    this.appPhase = phase;
    this.chapterId = normalized;

    if (contextChanged) {
      this.preloadNeighborsForContext(normalized);
      void this.syncPlaybackForContext(normalized, true);
    }

    if (contextChanged || phaseChanged) {
      this.emit();
    }
  }

  /**
   * Convenience wrapper preserving backward compatibility.
   */
  public setActiveContext(contextId: string): void {
    const normalized = CHAPTER_SOUNDTRACK_MAP[contextId] ? contextId : 'HOME';
    const inferredPhase: AppInteractionState = normalized === 'HOME' ? 'HOME' : 'PROJECT';
    this.syncAppState(inferredPhase, normalized);
  }

  private async syncPlaybackForContext(
    contextId: string,
    allowCrossfade: boolean,
    fadeInSec = 1.8,
  ): Promise<void> {
    const targetTrack = getTrackForContext(contextId);

    if (!this.enabled || this.paused) {
      this.isPlaying = false;
      this.emit();
      return;
    }

    this.ensureAudioGraph();
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      try {
        await this.audioCtx.resume();
      } catch {
        // Will be unlocked on first gesture
      }
    }

    const currentDeck = this.getActiveDeck();
    const standbyDeck = this.getStandbyDeck();
    if (!currentDeck || !standbyDeck) return;

    // 1. Same track already assigned to the active deck — NEVER restart!
    if (currentDeck.trackId === targetTrack.id) {
      if (currentDeck.el.paused) {
        try {
          const saved = this.savedPositions.get(targetTrack.id) ?? 0;
          const resumeAt = computeResumeTime(saved, targetTrack.durationSec);
          if (Math.abs(currentDeck.el.currentTime - resumeAt) > 1.0 && resumeAt > 0) {
            currentDeck.el.currentTime = resumeAt;
          }
          if (this.webAudioConnected && this.audioCtx && currentDeck.gainNode) {
            const now = this.audioCtx.currentTime;
            this.safeScheduleCurve(
              currentDeck.gainNode.gain,
              buildEqualPowerCurve('in', targetTrack.gainAdjust, 40),
              now,
              1.4,
            );
          } else {
            currentDeck.fallbackFade = 1;
            this.applyFallbackVolumes();
          }
          await currentDeck.el.play();
          this.isPlaying = true;
          this.playingTrackId = targetTrack.id;
          this.awaitingInteraction = false;
        } catch {
          this.awaitingInteraction = true;
          this.isPlaying = false;
          this.bindFirstGestureUnlock();
        }
      } else {
        this.isPlaying = true;
        this.playingTrackId = targetTrack.id;
      }
      this.emit();
      return;
    }

    // Increment serial so any in-flight preload or crossfade for an older chapter cancels cleanly
    const serial = ++this.transitionSerial;

    // 2. Smooth 5–8s Equal-Power Crossfade between Canal A & Canal B
    if (allowCrossfade && this.isPlaying && !currentDeck.el.paused && currentDeck.trackId) {
      const fromTrack = getTrackById(currentDeck.trackId);
      const fadeDurationSec = computeCrossfadeDurationSec(fromTrack, targetTrack);

      // Prepare incoming standby deck silently while outgoing music continues uninterrupted
      standbyDeck.el.pause();
      if (standbyDeck.gainNode && this.audioCtx) {
        this.safeSetParam(standbyDeck.gainNode.gain, 0, this.audioCtx.currentTime);
      }
      standbyDeck.fallbackFade = 0;

      const desiredSrc = targetTrack.filePath;
      if (!standbyDeck.el.src.endsWith(desiredSrc)) {
        standbyDeck.el.src = desiredSrc;
        standbyDeck.el.load();
      }
      standbyDeck.trackId = targetTrack.id;

      // Wait cleanly until buffered enough to avoid any silence gap or stutter
      const isReady = await this.waitForAudioReady(standbyDeck.el, serial);
      if (!isReady || serial !== this.transitionSerial || !this.enabled || this.paused) {
        return;
      }

      // Restore remembered session timestamp for this environment (if previously visited)
      const saved = this.savedPositions.get(targetTrack.id) ?? 0;
      const resumeAt = computeResumeTime(saved, targetTrack.durationSec);
      try {
        standbyDeck.el.currentTime = resumeAt;
      } catch {
        // Ignore seek errors if metadata wasn't ready
      }

      try {
        await standbyDeck.el.play();
      } catch {
        this.awaitingInteraction = true;
        this.bindFirstGestureUnlock();
        this.emit();
        return;
      }

      if (serial !== this.transitionSerial) {
        standbyDeck.el.pause();
        return;
      }

      this.clearTimers();

      const outgoing = currentDeck;
      const incoming = standbyDeck;
      this.activeDeckId = this.activeDeckId === 'A' ? 'B' : 'A';
      this.playingTrackId = targetTrack.id;
      this.isPlaying = true;
      this.awaitingInteraction = false;
      this.isCrossfading = true;

      if (this.webAudioConnected && this.audioCtx && outgoing.gainNode && incoming.gainNode) {
        const now = this.audioCtx.currentTime;
        const currentOutGain = Math.max(0.0001, outgoing.gainNode.gain.value);

        const outCurve = buildEqualPowerCurve('out', currentOutGain, 64);
        const inCurve = buildEqualPowerCurve('in', targetTrack.gainAdjust, 64);

        this.safeScheduleCurve(outgoing.gainNode.gain, outCurve, now, fadeDurationSec);
        this.safeScheduleCurve(incoming.gainNode.gain, inCurve, now, fadeDurationSec);

        this.crossfadeCleanupTimer = window.setTimeout(() => {
          this.crossfadeCleanupTimer = null;
          if (serial !== this.transitionSerial) return;
          this.saveDeckPosition(outgoing);
          outgoing.el.pause();
          if (outgoing.gainNode && this.audioCtx) {
            this.safeSetParam(outgoing.gainNode.gain, 0, this.audioCtx.currentTime);
          }
          this.isCrossfading = false;
          this.emit();
        }, Math.ceil(fadeDurationSec * 1000) + 250);
      } else {
        // Fallback equal-power rAF crossfade
        const startMs = performance.now();
        const durationMs = fadeDurationSec * 1000;
        const startOutFade = outgoing.fallbackFade || 1;
        const step = (nowMs: number) => {
          if (serial !== this.transitionSerial || !this.enabled || this.paused) return;
          const p = Math.min(1, (nowMs - startMs) / durationMs);
          const gains = computeEqualPowerCrossfade(p);
          outgoing.fallbackFade = startOutFade * gains.outgoing;
          incoming.fallbackFade = gains.incoming;
          this.applyFallbackVolumes();

          if (p < 1) {
            this.fallbackCrossfadeRaf = requestAnimationFrame(step);
          } else {
            this.saveDeckPosition(outgoing);
            outgoing.el.pause();
            outgoing.fallbackFade = 0;
            incoming.fallbackFade = 1;
            this.applyFallbackVolumes();
            this.isCrossfading = false;
            this.fallbackCrossfadeRaf = null;
            this.emit();
          }
        };
        this.fallbackCrossfadeRaf = requestAnimationFrame(step);
      }

      this.emit();
      return;
    }

    // 3. Fresh playback start on active deck with soft 1.8s fade-in
    this.clearTimers();
    this.saveDeckPosition(standbyDeck);
    standbyDeck.el.pause();
    standbyDeck.fallbackFade = 0;
    if (standbyDeck.gainNode && this.audioCtx) {
      this.safeSetParam(standbyDeck.gainNode.gain, 0, this.audioCtx.currentTime);
    }

    const desiredSrc = targetTrack.filePath;
    if (!currentDeck.el.src.endsWith(desiredSrc)) {
      currentDeck.el.src = desiredSrc;
      currentDeck.el.load();
    }
    currentDeck.trackId = targetTrack.id;

    const isReady = await this.waitForAudioReady(currentDeck.el, serial);
    if (!isReady || serial !== this.transitionSerial || !this.enabled || this.paused) {
      return;
    }

    const saved = this.savedPositions.get(targetTrack.id) ?? 0;
    const resumeAt = computeResumeTime(saved, targetTrack.durationSec);
    try {
      currentDeck.el.currentTime = resumeAt;
    } catch {
      // Ignore seek error
    }

    try {
      if (this.webAudioConnected && this.audioCtx && currentDeck.gainNode) {
        this.safeScheduleCurve(
          currentDeck.gainNode.gain,
          buildEqualPowerCurve('in', targetTrack.gainAdjust, 64),
          this.audioCtx.currentTime,
          fadeInSec,
        );
      } else {
        currentDeck.fallbackFade = 1;
        this.applyFallbackVolumes();
      }

      await currentDeck.el.play();
      if (serial !== this.transitionSerial) {
        currentDeck.el.pause();
        return;
      }

      this.isPlaying = true;
      this.isCrossfading = false;
      this.playingTrackId = targetTrack.id;
      this.awaitingInteraction = false;
      this.preloadNeighborsForContext(contextId);
    } catch {
      this.awaitingInteraction = true;
      this.isPlaying = false;
      this.bindFirstGestureUnlock();
    }

    this.emit();
  }

  /**
   * Coordinates single-video audio playback and smoothly ducks Music Bus by ~15.9 dB over 550ms.
   */
  public claimVideoAudio(videoId: string, onForceMute: VideoMuteCallback): void {
    if (this.activeVideoId && this.activeVideoId !== videoId) {
      this.activeVideoMuteCb?.();
    }
    this.activeVideoId = videoId;
    this.activeVideoMuteCb = onForceMute;

    if (this.webAudioConnected && this.audioCtx && this.musicDuckGain) {
      this.safeRampParam(
        this.musicDuckGain.gain,
        VIDEO_DUCK_GAIN,
        this.audioCtx.currentTime,
        VIDEO_DUCK_DOWN_SEC,
      );
    } else {
      this.applyFallbackVolumes();
    }
    this.emit();
  }

  /**
   * Smoothly recovers Music Bus volume over 2.0s when the unmuted video is muted, paused, or scrolled off-screen.
   */
  public releaseVideoAudio(videoId: string): void {
    if (this.activeVideoId !== videoId) return;
    this.activeVideoId = null;
    this.activeVideoMuteCb = null;

    if (this.webAudioConnected && this.audioCtx && this.musicDuckGain) {
      this.safeRampParam(
        this.musicDuckGain.gain,
        1.0,
        this.audioCtx.currentTime,
        VIDEO_DUCK_UP_SEC,
      );
    } else {
      this.applyFallbackVolumes();
    }
    this.emit();
  }
}

export const audioManager = new AudioManager();
export const soundEngine = audioManager;
