import type { TrapBurstKind } from './trapBurst';

// Synthesized Web Audio sound effects for traps (including 2s nuclear klaxon for 'alarma')

const SOUND_KINDS = new Set<TrapBurstKind>([
  'alarma',
  'llamarada',
  'rayo_arco',
  'rayo',
  'escarcha',
  'hielo',
  'acido',
  'esporas',
  'teletransporte',
  'gravedad',
  'cepo',
  'mimico',
  'luz_cegadora',
  'fuego',
]);

export function hasTrapBurstSound(kind: TrapBurstKind): boolean {
  return SOUND_KINDS.has(kind);
}

class TrapAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private activeStops: Set<() => void> = new Set();
  private lastVol = 0.85;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.lastVol;
      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuf && this.noiseBuf.sampleRate === ctx.sampleRate) {
      return this.noiseBuf;
    }
    const len = Math.floor(ctx.sampleRate * 2.2);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = Math.max(-1, Math.min(1, b0 + b1 + b2 + white * 0.28));
    }
    this.noiseBuf = buf;
    return buf;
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

  stopAll() {
    for (const stopFn of Array.from(this.activeStops)) {
      try {
        stopFn();
      } catch {
        // ignore
      }
    }
    this.activeStops.clear();
  }

  private track(stopFn: () => void, durationMs: number) {
    this.activeStops.add(stopFn);
    window.setTimeout(() => {
      if (this.activeStops.has(stopFn)) {
        stopFn();
      }
    }, durationMs);
  }

  play(kind: TrapBurstKind, opts?: { volume?: number; onBlocked?: () => void }) {
    if (!hasTrapBurstSound(kind)) return;

    const vol = Math.max(0, Math.min(1, opts?.volume ?? this.lastVol));
    this.lastVol = vol;
    if (vol <= 0.001) return;

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    try {
      this.masterGain.gain.setTargetAtTime(vol, ctx.currentTime, 0.01);
    } catch {
      this.masterGain.gain.value = vol;
    }

    const fire = () => {
      switch (kind) {
        case 'alarma':
          this.spawnNuclearSiren(ctx);
          break;
        case 'llamarada':
        case 'fuego':
          this.spawnFlameRoar(ctx);
          break;
        case 'rayo_arco':
        case 'rayo':
          this.spawnElectricArc(ctx);
          break;
        case 'escarcha':
        case 'hielo':
          this.spawnFrostShatter(ctx);
          break;
        case 'acido':
          this.spawnAcidSizzle(ctx);
          break;
        case 'esporas':
          this.spawnSporeCloud(ctx);
          break;
        case 'teletransporte':
          this.spawnPortalWarp(ctx);
          break;
        case 'gravedad':
          this.spawnGravitySlam(ctx);
          break;
        case 'cepo':
          this.spawnBearTrapSnap(ctx);
          break;
        case 'mimico':
          this.spawnShadowLash(ctx);
          break;
        case 'luz_cegadora':
          this.spawnSolarFlash(ctx);
          break;
        default:
          break;
      }
    };

    if (ctx.state === 'suspended') {
      ctx
        .resume()
        .then(() => {
          if ((ctx.state as AudioContextState) === 'running') {
            fire();
          } else {
            opts?.onBlocked?.();
          }
        })
        .catch(() => {
          opts?.onBlocked?.();
        });
      return;
    }

    fire();
  }

  private spawnNuclearSiren(ctx: AudioContext) {
    if (!this.masterGain) return;
    this.stopAll();

    const now = ctx.currentTime;
    const dur = 2.0;
    const end = now + dur;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const subOsc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();

    osc1.type = 'sawtooth';
    osc2.type = 'sawtooth';
    subOsc.type = 'triangle';
    osc2.detune.value = 11;

    const scheduleFreq = (param: AudioParam, mult: number) => {
      param.setValueAtTime(340 * mult, now);
      param.exponentialRampToValueAtTime(930 * mult, now + 0.48);
      param.exponentialRampToValueAtTime(380 * mult, now + 0.98);
      param.exponentialRampToValueAtTime(960 * mult, now + 1.46);
      param.exponentialRampToValueAtTime(300 * mult, end);
    };
    scheduleFreq(osc1.frequency, 1);
    scheduleFreq(osc2.frequency, 1.003);
    scheduleFreq(subOsc.frequency, 0.5);

    filter.type = 'lowpass';
    filter.Q.value = 3.2;
    filter.frequency.setValueAtTime(950, now);
    filter.frequency.exponentialRampToValueAtTime(2400, now + 0.48);
    filter.frequency.exponentialRampToValueAtTime(1050, now + 0.98);
    filter.frequency.exponentialRampToValueAtTime(2500, now + 1.46);
    filter.frequency.exponentialRampToValueAtTime(820, end);

    lfo.type = 'sine';
    lfo.frequency.value = 10;
    lfoGain.gain.value = 0.07;

    const oscMix1 = ctx.createGain();
    const oscMix2 = ctx.createGain();
    const subMix = ctx.createGain();
    oscMix1.gain.value = 0.22;
    oscMix2.gain.value = 0.2;
    subMix.gain.value = 0.16;

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.95, now + 0.045);
    env.gain.setValueAtTime(0.95, now + 1.72);
    env.gain.exponentialRampToValueAtTime(0.0001, end);

    lfo.connect(lfoGain);
    lfoGain.connect(env.gain);
    osc1.connect(oscMix1);
    osc2.connect(oscMix2);
    subOsc.connect(subMix);
    oscMix1.connect(filter);
    oscMix2.connect(filter);
    subMix.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);

    let cleaned = false;
    const stopNow = () => {
      if (cleaned) return;
      cleaned = true;
      this.activeStops.delete(stopNow);
      for (const node of [osc1, osc2, subOsc, lfo]) {
        try {
          node.stop();
        } catch {
          // ignore
        }
      }
      for (const node of [osc1, osc2, subOsc, lfo, lfoGain, oscMix1, oscMix2, subMix, filter, env]) {
        try {
          node.disconnect();
        } catch {
          // ignore
        }
      }
    };

    this.track(stopNow, 2150);
    osc1.start(now);
    osc2.start(now);
    subOsc.start(now);
    lfo.start(now);
    osc1.stop(end + 0.02);
    osc2.stop(end + 0.02);
    subOsc.stop(end + 0.02);
    lfo.stop(end + 0.02);
  }

  private spawnFlameRoar(ctx: AudioContext) {
    if (!this.masterGain) return;
    const now = ctx.currentTime;
    const dur = 1.7;
    const end = now + dur;

    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 0.9;
    filter.frequency.setValueAtTime(240, now);
    filter.frequency.exponentialRampToValueAtTime(1650, now + 0.28);
    filter.frequency.exponentialRampToValueAtTime(360, end);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.9, now + 0.12);
    env.gain.exponentialRampToValueAtTime(0.001, end);

    const rumble = ctx.createOscillator();
    rumble.type = 'sawtooth';
    rumble.frequency.setValueAtTime(86, now);
    rumble.frequency.exponentialRampToValueAtTime(42, end);
    const rFilter = ctx.createBiquadFilter();
    rFilter.type = 'lowpass';
    rFilter.frequency.value = 180;
    const rGain = ctx.createGain();
    rGain.gain.setValueAtTime(0.32, now);
    rGain.gain.exponentialRampToValueAtTime(0.001, end);

    noise.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);
    rumble.connect(rFilter);
    rFilter.connect(rGain);
    rGain.connect(this.masterGain);

    let cleaned = false;
    const stopNow = () => {
      if (cleaned) return;
      cleaned = true;
      this.activeStops.delete(stopNow);
      for (const n of [noise, rumble]) {
        try {
          n.stop();
        } catch {
          // ignore
        }
      }
      for (const n of [noise, filter, env, rumble, rFilter, rGain]) {
        try {
          n.disconnect();
        } catch {
          // ignore
        }
      }
    };

    this.track(stopNow, 1850);
    noise.start(now);
    rumble.start(now);
    noise.stop(end + 0.02);
    rumble.stop(end + 0.02);
  }

  private spawnElectricArc(ctx: AudioContext) {
    if (!this.masterGain) return;
    const now = ctx.currentTime;
    const dur = 1.5;
    const end = now + dur;

    // Crackling spark bursts
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(2800, now);
    hp.Q.value = 1.4;
    const nEnv = ctx.createGain();
    nEnv.gain.setValueAtTime(0.001, now);
    nEnv.gain.linearRampToValueAtTime(0.85, now + 0.015);
    nEnv.gain.exponentialRampToValueAtTime(0.18, now + 0.25);
    nEnv.gain.linearRampToValueAtTime(0.65, now + 0.34);
    nEnv.gain.exponentialRampToValueAtTime(0.001, end);

    // Electric buzz + thunder sub drop
    const arcOsc = ctx.createOscillator();
    arcOsc.type = 'sawtooth';
    arcOsc.frequency.setValueAtTime(140, now);
    arcOsc.frequency.setValueAtTime(195, now + 0.16);
    arcOsc.frequency.setValueAtTime(118, now + 0.32);
    arcOsc.frequency.exponentialRampToValueAtTime(42, end);

    const arcGain = ctx.createGain();
    arcGain.gain.setValueAtTime(0.32, now);
    arcGain.gain.exponentialRampToValueAtTime(0.001, end);

    noise.connect(hp);
    hp.connect(nEnv);
    nEnv.connect(this.masterGain);
    arcOsc.connect(arcGain);
    arcGain.connect(this.masterGain);

    let cleaned = false;
    const stopNow = () => {
      if (cleaned) return;
      cleaned = true;
      this.activeStops.delete(stopNow);
      for (const n of [noise, arcOsc]) {
        try {
          n.stop();
        } catch {
          // ignore
        }
      }
      for (const n of [noise, hp, nEnv, arcOsc, arcGain]) {
        try {
          n.disconnect();
        } catch {
          // ignore
        }
      }
    };

    this.track(stopNow, 1650);
    noise.start(now);
    arcOsc.start(now);
    noise.stop(end + 0.02);
    arcOsc.stop(end + 0.02);
  }

  private spawnFrostShatter(ctx: AudioContext) {
    if (!this.masterGain) return;
    const now = ctx.currentTime;
    const dur = 1.75;
    const end = now + dur;

    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'highpass';
    bp.frequency.setValueAtTime(1800, now);
    bp.frequency.exponentialRampToValueAtTime(4200, now + 0.35);
    bp.frequency.exponentialRampToValueAtTime(1400, end);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now);
    nGain.gain.linearRampToValueAtTime(0.55, now + 0.08);
    nGain.gain.exponentialRampToValueAtTime(0.001, end);

    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(this.masterGain);

    const chimes: OscillatorNode[] = [];
    const chimeGains: GainNode[] = [];
    const freqs = [1760, 2349, 3136, 4186];
    freqs.forEach((f, idx) => {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = f;
      const g = ctx.createGain();
      const t0 = now + 0.04 + idx * 0.055;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.setValueAtTime(0.16, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.95);
      o.connect(g);
      g.connect(this.masterGain!);
      chimes.push(o);
      chimeGains.push(g);
    });

    let cleaned = false;
    const stopNow = () => {
      if (cleaned) return;
      cleaned = true;
      this.activeStops.delete(stopNow);
      for (const n of [noise, ...chimes]) {
        try {
          n.stop();
        } catch {
          // ignore
        }
      }
      for (const n of [noise, bp, nGain, ...chimes, ...chimeGains]) {
        try {
          n.disconnect();
        } catch {
          // ignore
        }
      }
    };

    this.track(stopNow, 1900);
    noise.start(now);
    noise.stop(end + 0.02);
    chimes.forEach((o) => {
      o.start(now);
      o.stop(end + 0.02);
    });
  }

  private spawnAcidSizzle(ctx: AudioContext) {
    if (!this.masterGain) return;
    const now = ctx.currentTime;
    const dur = 1.8;
    const end = now + dur;

    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 3000;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.6, now + 0.08);
    env.gain.setValueAtTime(0.5, now + 0.9);
    env.gain.exponentialRampToValueAtTime(0.001, end);

    noise.connect(hp);
    hp.connect(env);
    env.connect(this.masterGain);

    // Acid bubble pops
    const pops: OscillatorNode[] = [];
    const popGains: GainNode[] = [];
    for (let i = 0; i < 6; i++) {
      const o = ctx.createOscillator();
      o.type = 'sine';
      const t0 = now + 0.1 + i * 0.24;
      o.frequency.setValueAtTime(340 + i * 70, t0);
      o.frequency.exponentialRampToValueAtTime(1150, t0 + 0.09);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.setValueAtTime(0.18, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.11);
      o.connect(g);
      g.connect(this.masterGain);
      pops.push(o);
      popGains.push(g);
    }

    let cleaned = false;
    const stopNow = () => {
      if (cleaned) return;
      cleaned = true;
      this.activeStops.delete(stopNow);
      for (const n of [noise, ...pops]) {
        try {
          n.stop();
        } catch {
          // ignore
        }
      }
      for (const n of [noise, hp, env, ...pops, ...popGains]) {
        try {
          n.disconnect();
        } catch {
          // ignore
        }
      }
    };

    this.track(stopNow, 1950);
    noise.start(now);
    noise.stop(end + 0.02);
    pops.forEach((o) => {
      o.start(now);
      o.stop(end + 0.02);
    });
  }

  private spawnSporeCloud(ctx: AudioContext) {
    if (!this.masterGain) return;
    const now = ctx.currentTime;
    const dur = 1.8;
    const end = now + dur;

    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const lp = ctx.createBiquadFilter();
    lp.type = 'bandpass';
    lp.frequency.setValueAtTime(620, now);
    lp.frequency.exponentialRampToValueAtTime(220, end);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now);
    nGain.gain.linearRampToValueAtTime(0.45, now + 0.08);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 1.1);

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'sine';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(392, now);
    osc2.frequency.setValueAtTime(587, now);
    osc1.frequency.exponentialRampToValueAtTime(293, end);
    osc2.frequency.exponentialRampToValueAtTime(440, end);
    const hGain = ctx.createGain();
    hGain.gain.setValueAtTime(0.001, now);
    hGain.gain.linearRampToValueAtTime(0.18, now + 0.25);
    hGain.gain.exponentialRampToValueAtTime(0.001, end);

    noise.connect(lp);
    lp.connect(nGain);
    nGain.connect(this.masterGain);
    osc1.connect(hGain);
    osc2.connect(hGain);
    hGain.connect(this.masterGain);

    let cleaned = false;
    const stopNow = () => {
      if (cleaned) return;
      cleaned = true;
      this.activeStops.delete(stopNow);
      for (const n of [noise, osc1, osc2]) {
        try {
          n.stop();
        } catch {
          // ignore
        }
      }
      for (const n of [noise, lp, nGain, osc1, osc2, hGain]) {
        try {
          n.disconnect();
        } catch {
          // ignore
        }
      }
    };

    this.track(stopNow, 1950);
    noise.start(now);
    osc1.start(now);
    osc2.start(now);
    noise.stop(end + 0.02);
    osc1.stop(end + 0.02);
    osc2.stop(end + 0.02);
  }

  private spawnPortalWarp(ctx: AudioContext) {
    if (!this.masterGain) return;
    const now = ctx.currentTime;
    const dur = 1.9;
    const end = now + dur;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const env = ctx.createGain();

    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(130, now);
    osc1.frequency.exponentialRampToValueAtTime(660, now + 0.72);
    osc1.frequency.exponentialRampToValueAtTime(95, end);

    osc2.frequency.setValueAtTime(260, now);
    osc2.frequency.exponentialRampToValueAtTime(990, now + 0.72);
    osc2.frequency.exponentialRampToValueAtTime(140, end);

    lfo.type = 'sine';
    lfo.frequency.value = 14;
    lfoGain.gain.value = 38;
    lfo.connect(lfoGain);
    lfoGain.connect(osc1.frequency);

    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.44, now + 0.22);
    env.gain.exponentialRampToValueAtTime(0.001, end);

    osc1.connect(env);
    osc2.connect(env);
    env.connect(this.masterGain);

    let cleaned = false;
    const stopNow = () => {
      if (cleaned) return;
      cleaned = true;
      this.activeStops.delete(stopNow);
      for (const n of [osc1, osc2, lfo]) {
        try {
          n.stop();
        } catch {
          // ignore
        }
      }
      for (const n of [osc1, osc2, lfo, lfoGain, env]) {
        try {
          n.disconnect();
        } catch {
          // ignore
        }
      }
    };

    this.track(stopNow, 2050);
    osc1.start(now);
    osc2.start(now);
    lfo.start(now);
    osc1.stop(end + 0.02);
    osc2.stop(end + 0.02);
    lfo.stop(end + 0.02);
  }

  private spawnGravitySlam(ctx: AudioContext) {
    if (!this.masterGain) return;
    const now = ctx.currentTime;
    const dur = 1.9;
    const end = now + dur;

    // Gravity lift swell then heavy slam
    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(48, now);
    sub.frequency.exponentialRampToValueAtTime(150, now + 0.95);
    sub.frequency.setValueAtTime(120, now + 1.15);
    sub.frequency.exponentialRampToValueAtTime(28, end);

    const sEnv = ctx.createGain();
    sEnv.gain.setValueAtTime(0.001, now);
    sEnv.gain.linearRampToValueAtTime(0.52, now + 0.85);
    sEnv.gain.setValueAtTime(0.75, now + 1.15);
    sEnv.gain.exponentialRampToValueAtTime(0.001, end);

    // Impact thud noise at slam moment
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 340;
    const nEnv = ctx.createGain();
    nEnv.gain.setValueAtTime(0.001, now);
    nEnv.gain.setValueAtTime(0.001, now + 1.12);
    nEnv.gain.linearRampToValueAtTime(0.85, now + 1.16);
    nEnv.gain.exponentialRampToValueAtTime(0.001, end);

    sub.connect(sEnv);
    sEnv.connect(this.masterGain);
    noise.connect(lp);
    lp.connect(nEnv);
    nEnv.connect(this.masterGain);

    let cleaned = false;
    const stopNow = () => {
      if (cleaned) return;
      cleaned = true;
      this.activeStops.delete(stopNow);
      for (const n of [sub, noise]) {
        try {
          n.stop();
        } catch {
          // ignore
        }
      }
      for (const n of [sub, sEnv, noise, lp, nEnv]) {
        try {
          n.disconnect();
        } catch {
          // ignore
        }
      }
    };

    this.track(stopNow, 2050);
    sub.start(now);
    noise.start(now);
    sub.stop(end + 0.02);
    noise.stop(end + 0.02);
  }

  private spawnBearTrapSnap(ctx: AudioContext) {
    if (!this.masterGain) return;
    const now = ctx.currentTime;
    const dur = 0.95;
    const end = now + dur;

    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1600, now);
    bp.Q.value = 2.2;
    const nEnv = ctx.createGain();
    nEnv.gain.setValueAtTime(0.95, now);
    nEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    const metal1 = ctx.createOscillator();
    const metal2 = ctx.createOscillator();
    metal1.type = 'triangle';
    metal2.type = 'square';
    metal1.frequency.setValueAtTime(920, now);
    metal1.frequency.exponentialRampToValueAtTime(340, now + 0.35);
    metal2.frequency.setValueAtTime(1480, now);
    metal2.frequency.exponentialRampToValueAtTime(620, now + 0.35);
    const mEnv = ctx.createGain();
    mEnv.gain.setValueAtTime(0.45, now);
    mEnv.gain.exponentialRampToValueAtTime(0.001, end);

    noise.connect(bp);
    bp.connect(nEnv);
    nEnv.connect(this.masterGain);
    metal1.connect(mEnv);
    metal2.connect(mEnv);
    mEnv.connect(this.masterGain);

    let cleaned = false;
    const stopNow = () => {
      if (cleaned) return;
      cleaned = true;
      this.activeStops.delete(stopNow);
      for (const n of [noise, metal1, metal2]) {
        try {
          n.stop();
        } catch {
          // ignore
        }
      }
      for (const n of [noise, bp, nEnv, metal1, metal2, mEnv]) {
        try {
          n.disconnect();
        } catch {
          // ignore
        }
      }
    };

    this.track(stopNow, 1100);
    noise.start(now);
    metal1.start(now);
    metal2.start(now);
    noise.stop(end + 0.02);
    metal1.stop(end + 0.02);
    metal2.stop(end + 0.02);
  }

  private spawnShadowLash(ctx: AudioContext) {
    if (!this.masterGain) return;
    const now = ctx.currentTime;
    const dur = 1.65;
    const end = now + dur;

    const drone = ctx.createOscillator();
    drone.type = 'sawtooth';
    drone.frequency.setValueAtTime(72, now);
    drone.frequency.exponentialRampToValueAtTime(46, end);
    const dFilter = ctx.createBiquadFilter();
    dFilter.type = 'lowpass';
    dFilter.frequency.value = 260;
    const dEnv = ctx.createGain();
    dEnv.gain.setValueAtTime(0.001, now);
    dEnv.gain.linearRampToValueAtTime(0.42, now + 0.14);
    dEnv.gain.exponentialRampToValueAtTime(0.001, end);

    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 1.6;
    bp.frequency.setValueAtTime(400, now);
    bp.frequency.exponentialRampToValueAtTime(2200, now + 0.18);
    bp.frequency.setValueAtTime(500, now + 0.35);
    bp.frequency.exponentialRampToValueAtTime(2400, now + 0.55);
    const nEnv = ctx.createGain();
    nEnv.gain.setValueAtTime(0.001, now);
    nEnv.gain.linearRampToValueAtTime(0.6, now + 0.1);
    nEnv.gain.exponentialRampToValueAtTime(0.12, now + 0.32);
    nEnv.gain.linearRampToValueAtTime(0.55, now + 0.45);
    nEnv.gain.exponentialRampToValueAtTime(0.001, end);

    drone.connect(dFilter);
    dFilter.connect(dEnv);
    dEnv.connect(this.masterGain);
    noise.connect(bp);
    bp.connect(nEnv);
    nEnv.connect(this.masterGain);

    let cleaned = false;
    const stopNow = () => {
      if (cleaned) return;
      cleaned = true;
      this.activeStops.delete(stopNow);
      for (const n of [drone, noise]) {
        try {
          n.stop();
        } catch {
          // ignore
        }
      }
      for (const n of [drone, dFilter, dEnv, noise, bp, nEnv]) {
        try {
          n.disconnect();
        } catch {
          // ignore
        }
      }
    };

    this.track(stopNow, 1800);
    drone.start(now);
    noise.start(now);
    drone.stop(end + 0.02);
    noise.stop(end + 0.02);
  }

  private spawnSolarFlash(ctx: AudioContext) {
    if (!this.masterGain) return;
    const now = ctx.currentTime;
    const dur = 1.65;
    const end = now + dur;

    const oscs: OscillatorNode[] = [];
    const gains: GainNode[] = [];
    const freqs = [880, 1320, 1760, 2640];
    freqs.forEach((f, idx) => {
      const o = ctx.createOscillator();
      o.type = idx === 0 ? 'triangle' : 'sine';
      o.frequency.setValueAtTime(f, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.2 - idx * 0.03, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, end);
      o.connect(g);
      g.connect(this.masterGain!);
      oscs.push(o);
      gains.push(g);
    });

    let cleaned = false;
    const stopNow = () => {
      if (cleaned) return;
      cleaned = true;
      this.activeStops.delete(stopNow);
      for (const n of oscs) {
        try {
          n.stop();
        } catch {
          // ignore
        }
      }
      for (const n of [...oscs, ...gains]) {
        try {
          n.disconnect();
        } catch {
          // ignore
        }
      }
    };

    this.track(stopNow, 1800);
    oscs.forEach((o) => {
      o.start(now);
      o.stop(end + 0.02);
    });
  }
}

const sharedTrapAudio = new TrapAudioEngine();

export function unlockTrapAudio() {
  return sharedTrapAudio.unlock();
}

export function playTrapBurstSound(
  kind: TrapBurstKind,
  opts?: { volume?: number; onBlocked?: () => void }
) {
  sharedTrapAudio.play(kind, opts);
}

export function stopAllTrapAudio() {
  sharedTrapAudio.stopAll();
}

// Keep nuclear alarm aliases for backwards compatibility
export function unlockNuclearAlarmAudio() {
  return sharedTrapAudio.unlock();
}

export function playNuclearAlarm(opts?: { volume?: number; onBlocked?: () => void }) {
  sharedTrapAudio.play('alarma', opts);
}

export function stopNuclearAlarm() {
  sharedTrapAudio.stopAll();
}
