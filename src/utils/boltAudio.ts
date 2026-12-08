import { boltStrikeState, type AnimatorLayerRuntime } from './animatorEngine';

export const BUILTIN_BOLT_AUDIO_ID = '__builtin_bolt_thunder__';
export const BUILTIN_BOLT_AUDIO_URL = '/assets/aistudio/rayo__28b60e8e.wav';
export const BUILTIN_BOLT_AUDIO_NAME = 'Trueno de relámpago';

const MAX_CONCURRENT_THUNDER = 4;

interface ActiveVoice {
  source: AudioBufferSourceNode;
  gain: GainNode;
}

class BoltAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private buffer: AudioBuffer | null = null;
  private loadingPromise: Promise<AudioBuffer | null> | null = null;
  private activeVoices: Set<ActiveVoice> = new Set();
  private activeFallbackEls: Set<HTMLAudioElement> = new Set();
  private useFallbackEl = false;
  private lastMasterVol = 0.85;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.lastMasterVol;
      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  preload(): Promise<AudioBuffer | null> {
    if (this.buffer) return Promise.resolve(this.buffer);
    if (this.loadingPromise) return this.loadingPromise;
    const ctx = this.ensureContext();
    if (!ctx) {
      this.useFallbackEl = true;
      return Promise.resolve(null);
    }
    this.loadingPromise = fetch(BUILTIN_BOLT_AUDIO_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.arrayBuffer();
      })
      .then((arr) => ctx.decodeAudioData(arr))
      .then((decoded) => {
        this.buffer = decoded;
        this.useFallbackEl = false;
        return decoded;
      })
      .catch(() => {
        this.useFallbackEl = true;
        this.loadingPromise = null;
        return null;
      });
    return this.loadingPromise;
  }

  async unlock(): Promise<boolean> {
    const ctx = this.ensureContext();
    if (!ctx) return true;
    if (ctx.state === 'running') return true;
    try {
      await ctx.resume();
      return (ctx.state as AudioContextState) === 'running';
    } catch {
      return false;
    }
  }

  setMasterGain(volume: number) {
    const clamped = Math.max(0, Math.min(1, volume));
    this.lastMasterVol = clamped;
    if (this.masterGain && this.ctx) {
      try {
        this.masterGain.gain.setTargetAtTime(clamped, this.ctx.currentTime, 0.015);
      } catch {
        this.masterGain.gain.value = clamped;
      }
    }
    for (const el of this.activeFallbackEls) {
      el.volume = clamped;
    }
  }

  stopAll() {
    for (const voice of Array.from(this.activeVoices)) {
      try {
        voice.source.stop();
        voice.source.disconnect();
        voice.gain.disconnect();
      } catch {
        // ignore
      }
      this.activeVoices.delete(voice);
    }
    for (const el of Array.from(this.activeFallbackEls)) {
      try {
        el.pause();
        el.currentTime = 0;
      } catch {
        // ignore
      }
      this.activeFallbackEls.delete(el);
    }
  }

  private playFallbackElement(volume: number, onBlocked?: () => void) {
    const el = new Audio(BUILTIN_BOLT_AUDIO_URL);
    el.preload = 'auto';
    el.volume = Math.max(0, Math.min(1, volume));
    this.activeFallbackEls.add(el);
    const cleanup = () => {
      this.activeFallbackEls.delete(el);
      el.removeEventListener('ended', cleanup);
      el.removeEventListener('error', cleanup);
    };
    el.addEventListener('ended', cleanup);
    el.addEventListener('error', cleanup);
    el.play().catch((err) => {
      cleanup();
      if (err && (err as Error).name === 'NotAllowedError') {
        onBlocked?.();
      }
    });
  }

  play(opts?: { volume?: number; onBlocked?: () => void }) {
    const vol = Math.max(0, Math.min(1, opts?.volume ?? this.lastMasterVol));
    this.setMasterGain(vol);

    if (this.useFallbackEl) {
      this.playFallbackElement(vol, opts?.onBlocked);
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) {
      this.playFallbackElement(vol, opts?.onBlocked);
      return;
    }

    const startWithBuffer = (buf: AudioBuffer) => {
      if (ctx.state === 'suspended') {
        ctx
          .resume()
          .then(() => {
            if ((ctx.state as AudioContextState) === 'running') {
              this.spawnBufferVoice(ctx, buf);
            } else {
              opts?.onBlocked?.();
            }
          })
          .catch(() => {
            opts?.onBlocked?.();
          });
        return;
      }
      this.spawnBufferVoice(ctx, buf);
    };

    if (this.buffer) {
      startWithBuffer(this.buffer);
    } else {
      void this.preload().then((buf) => {
        if (buf) {
          startWithBuffer(buf);
        } else if (this.useFallbackEl) {
          this.playFallbackElement(vol, opts?.onBlocked);
        }
      });
    }
  }

  private spawnBufferVoice(ctx: AudioContext, buf: AudioBuffer) {
    if (!this.masterGain) return;

    // Limit max simultaneous tails to prevent clipping
    if (this.activeVoices.size >= MAX_CONCURRENT_THUNDER) {
      const oldest = this.activeVoices.values().next().value;
      if (oldest) {
        try {
          oldest.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.04);
          oldest.source.stop(ctx.currentTime + 0.15);
        } catch {
          // ignore
        }
        this.activeVoices.delete(oldest);
      }
    }

    const source = ctx.createBufferSource();
    source.buffer = buf;

    const gain = ctx.createGain();
    // Slight head-room attenuation when overlapping multiple thunder strikes
    const overlapAtten = this.activeVoices.size > 0 ? 0.85 : 1;
    gain.gain.value = overlapAtten;

    source.connect(gain);
    gain.connect(this.masterGain);

    const voice: ActiveVoice = { source, gain };
    this.activeVoices.add(voice);
    source.onended = () => {
      this.activeVoices.delete(voice);
      try {
        source.disconnect();
        gain.disconnect();
      } catch {
        // ignore
      }
    };

    try {
      source.start(0);
    } catch {
      this.activeVoices.delete(voice);
    }
  }
}

const sharedEngine = new BoltAudioEngine();

export function preloadBoltThunder() {
  return sharedEngine.preload();
}

export function unlockBoltAudio() {
  return sharedEngine.unlock();
}

export function setBoltThunderVolume(volume: number) {
  sharedEngine.setMasterGain(volume);
}

export function stopAllBoltThunder() {
  sharedEngine.stopAll();
}

export function playBoltThunder(opts?: { volume?: number; onBlocked?: () => void }) {
  sharedEngine.play(opts);
}

/**
 * Tracks lightning strike slots per layer/effect ID so thunder fires
 * once per visible lightning flash synchronized with `boltStrikeState`.
 */
export class BoltStrikeTracker {
  private tracked = new Map<string, { slot: number; clock: number }>();

  check(id: string, layer: AnimatorLayerRuntime, onStrike: () => void) {
    const state = boltStrikeState(layer, layer.clock);
    const prev = this.tracked.get(id);

    if (!prev) {
      this.tracked.set(id, { slot: state.slot, clock: layer.clock });
      // Trigger immediately if freshly added/started right at the start of a strike
      if (state.flash > 0.005 && layer.clock < 0.35) {
        onStrike();
      }
      return;
    }

    // Reset slot tracking if layer clock was reset backwards
    if (layer.clock < prev.clock - 0.2) {
      prev.slot = Number.NEGATIVE_INFINITY;
    }
    prev.clock = layer.clock;

    if (state.flash > 0.005 && state.slot !== prev.slot) {
      prev.slot = state.slot;
      onStrike();
    }
  }

  prune(activeIds: Set<string>) {
    for (const id of Array.from(this.tracked.keys())) {
      if (!activeIds.has(id)) {
        this.tracked.delete(id);
      }
    }
  }

  clear() {
    this.tracked.clear();
  }
}
