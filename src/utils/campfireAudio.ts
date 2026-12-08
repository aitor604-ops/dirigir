export const BUILTIN_CAMPFIRE_AUDIO_ID = '__builtin_campfire_loop__';
export const BUILTIN_CAMPFIRE_AUDIO_URL =
  '/assets/aistudio/612277__robinhood76__10835-big-fire-loop_c40587d4.wav';
export const BUILTIN_CAMPFIRE_AUDIO_NAME = 'Fuego de hoguera';

class CampfireAudioEngine {
  private ctx: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  private buffer: AudioBuffer | null = null;
  private loadingPromise: Promise<AudioBuffer | null> | null = null;
  private source: AudioBufferSourceNode | null = null;
  private fallbackEl: HTMLAudioElement | null = null;
  private useFallbackEl = false;

  private desiredActive = false;
  private desiredVolume = 0.85;
  private pendingBlockedCb: (() => void) | undefined;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.gainNode = this.ctx.createGain();
      this.gainNode.gain.value = this.desiredVolume;
      this.gainNode.connect(this.ctx.destination);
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
    this.loadingPromise = fetch(BUILTIN_CAMPFIRE_AUDIO_URL)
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

  private updateGain(vol: number) {
    const clamped = Math.max(0, Math.min(1, vol));
    if (this.gainNode && this.ctx) {
      try {
        this.gainNode.gain.setTargetAtTime(clamped, this.ctx.currentTime, 0.03);
      } catch {
        this.gainNode.gain.value = clamped;
      }
    }
    if (this.fallbackEl) {
      this.fallbackEl.volume = clamped;
    }
  }

  private stopSources() {
    if (this.source) {
      const src = this.source;
      this.source = null;
      try {
        src.stop();
        src.disconnect();
      } catch {
        // ignore
      }
    }
    if (this.fallbackEl) {
      try {
        this.fallbackEl.pause();
        this.fallbackEl.currentTime = 0;
      } catch {
        // ignore
      }
    }
  }

  private startFallbackLoop(vol: number, onBlocked?: () => void) {
    if (!this.fallbackEl) {
      this.fallbackEl = new Audio(BUILTIN_CAMPFIRE_AUDIO_URL);
      this.fallbackEl.loop = true;
      this.fallbackEl.preload = 'auto';
    }
    this.fallbackEl.volume = Math.max(0, Math.min(1, vol));
    if (this.fallbackEl.paused) {
      this.fallbackEl.play().catch((err) => {
        if (err && (err as Error).name === 'NotAllowedError') {
          onBlocked?.();
        }
      });
    }
  }

  private ensurePlaying(onBlocked?: () => void) {
    if (!this.desiredActive || this.desiredVolume <= 0.001) {
      this.stopSources();
      return;
    }

    if (this.useFallbackEl) {
      this.startFallbackLoop(this.desiredVolume, onBlocked);
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.gainNode) {
      this.startFallbackLoop(this.desiredVolume, onBlocked);
      return;
    }

    this.updateGain(this.desiredVolume);

    const launchLoop = (buf: AudioBuffer) => {
      if (!this.desiredActive || this.desiredVolume <= 0.001) return;
      if (this.source) return;
      if (ctx.state === 'suspended') {
        ctx
          .resume()
          .then(() => {
            if ((ctx.state as AudioContextState) === 'running') {
              if (this.desiredActive && this.desiredVolume > 0.001 && !this.source) {
                this.spawnLoopSource(ctx, buf);
              }
            } else {
              onBlocked?.();
            }
          })
          .catch(() => {
            onBlocked?.();
          });
        return;
      }
      this.spawnLoopSource(ctx, buf);
    };

    if (this.buffer) {
      launchLoop(this.buffer);
    } else {
      void this.preload().then((buf) => {
        if (buf) {
          launchLoop(buf);
        } else if (this.useFallbackEl && this.desiredActive && this.desiredVolume > 0.001) {
          this.startFallbackLoop(this.desiredVolume, onBlocked);
        }
      });
    }
  }

  private spawnLoopSource(ctx: AudioContext, buf: AudioBuffer) {
    if (!this.gainNode || this.source) return;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.connect(this.gainNode);
    src.onended = () => {
      if (this.source === src) this.source = null;
      try {
        src.disconnect();
      } catch {
        // ignore
      }
    };
    this.source = src;
    try {
      src.start(0);
    } catch {
      if (this.source === src) this.source = null;
    }
  }

  sync(active: boolean, volume = 0.85, onBlocked?: () => void) {
    this.desiredActive = active;
    this.desiredVolume = Math.max(0, Math.min(1, volume));
    this.pendingBlockedCb = onBlocked;

    if (!active || this.desiredVolume <= 0.001) {
      this.stopSources();
      return;
    }

    this.ensurePlaying(onBlocked);
  }

  async unlock(): Promise<boolean> {
    const ctx = this.ensureContext();
    let ok = true;
    if (ctx && ctx.state !== 'running') {
      try {
        await ctx.resume();
        ok = (ctx.state as AudioContextState) === 'running';
      } catch {
        ok = false;
      }
    }
    if (this.desiredActive && this.desiredVolume > 0.001) {
      this.ensurePlaying(this.pendingBlockedCb);
    }
    return ok;
  }

  stop() {
    this.desiredActive = false;
    this.stopSources();
  }
}

const sharedCampfireEngine = new CampfireAudioEngine();

export function preloadCampfireAudio() {
  return sharedCampfireEngine.preload();
}

export function syncCampfireAudio(
  active: boolean,
  volume = 0.85,
  onBlocked?: () => void
) {
  sharedCampfireEngine.sync(active, volume, onBlocked);
}

export function unlockCampfireAudio() {
  return sharedCampfireEngine.unlock();
}

export function stopCampfireAudio() {
  sharedCampfireEngine.stop();
}
