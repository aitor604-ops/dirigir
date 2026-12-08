import { ArrayBufferTarget as Mp4ArrayBufferTarget, Muxer as Mp4Muxer } from 'mp4-muxer';
import { ArrayBufferTarget as WebmArrayBufferTarget, Muxer as WebmMuxer } from 'webm-muxer';

export type VideoQualityPreset = 'standard' | 'high' | 'ultra';

export interface DeterministicVideoOptions {
  canvas: HTMLCanvasElement;
  fps: number;
  durationSec: number;
  bitrate: number;
  renderFrame: (frameIndex: number, totalFrames: number, timeSec: number) => void | Promise<void>;
  onProgress?: (pct: number, frameIndex: number, totalFrames: number) => void;
  isCancelled?: () => boolean;
}

export interface ExportedVideoResult {
  blob: Blob;
  ext: 'mp4' | 'webm';
  mimeType: string;
}

export class VideoExportCancelledError extends Error {
  constructor() {
    super('Exportación de vídeo cancelada.');
    this.name = 'VideoExportCancelledError';
  }
}

const clampVal = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function computeExportDimensions(
  naturalW: number,
  naturalH: number,
  quality: VideoQualityPreset
): { width: number; height: number } {
  const maxDim = quality === 'ultra' ? 2560 : quality === 'high' ? 1920 : 1280;
  const maxPixels = quality === 'ultra' ? 8_300_000 : quality === 'high' ? 4_200_000 : 2_100_000;
  const minTarget = quality === 'standard' ? 1280 : 1600;

  const baseMax = Math.max(1, Math.max(naturalW, naturalH));
  let scale = Math.min(maxDim / baseMax, Math.max(1, minTarget / baseMax));
  if (baseMax > maxDim) {
    scale = maxDim / baseMax;
  }

  while (naturalW * naturalH * scale * scale > maxPixels && scale > 0.25) {
    scale *= 0.92;
  }

  const width = Math.max(2, Math.round((naturalW * scale) / 2) * 2);
  const height = Math.max(2, Math.round((naturalH * scale) / 2) * 2);
  return { width, height };
}

export function computeTargetBitrate(
  width: number,
  height: number,
  fps: number,
  quality: VideoQualityPreset
): number {
  const pixels = width * height;
  const factor = quality === 'ultra' ? 0.25 : quality === 'high' ? 0.17 : 0.11;
  const minBps = quality === 'ultra' ? 20_000_000 : quality === 'high' ? 14_000_000 : 8_000_000;
  const maxBps = quality === 'ultra' ? 42_000_000 : quality === 'high' ? 28_000_000 : 16_000_000;
  return clampVal(Math.round(pixels * fps * factor), minBps, maxBps);
}

const yieldToBrowser = (ms = 0) =>
  new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms);
  });

interface SelectedWebCodecsProfile {
  container: 'mp4' | 'webm';
  muxCodec: 'avc' | 'V_VP9' | 'V_VP8';
  config: VideoEncoderConfig;
}

async function pickWebCodecsProfile(
  width: number,
  height: number,
  fps: number,
  bitrate: number
): Promise<SelectedWebCodecsProfile | null> {
  if (typeof VideoEncoder !== 'function' || typeof VideoFrame !== 'function') return null;

  const pixels = width * height;
  const needLevel51 = pixels > 2_250_000 || (pixels > 1_000_000 && fps > 50);

  const avcCodecs = needLevel51
    ? [
        'avc1.640033', // High L5.1
        'avc1.640034', // High L5.2
        'avc1.4D4033', // Main L5.1
        'avc1.42E033', // Baseline L5.1
        'avc1.64002A', // High L4.2
        'avc1.4D402A', // Main L4.2
      ]
    : [
        'avc1.64002A', // High L4.2
        'avc1.640028', // High L4.0
        'avc1.4D402A', // Main L4.2
        'avc1.4D401F', // Main L3.1
        'avc1.42E02A', // Baseline L4.2
        'avc1.42E01F', // Baseline L3.1
      ];

  const candidates: Array<{
    container: 'mp4' | 'webm';
    muxCodec: 'avc' | 'V_VP9' | 'V_VP8';
    config: VideoEncoderConfig;
  }> = [];

  for (const codec of avcCodecs) {
    candidates.push({
      container: 'mp4',
      muxCodec: 'avc',
      config: {
        codec,
        width,
        height,
        bitrate,
        framerate: fps,
        latencyMode: 'quality',
        bitrateMode: 'variable',
        avc: { format: 'avc' },
      },
    });
    candidates.push({
      container: 'mp4',
      muxCodec: 'avc',
      config: {
        codec,
        width,
        height,
        bitrate,
        framerate: fps,
        avc: { format: 'avc' },
      },
    });
  }

  for (const codec of ['vp09.00.41.08', 'vp09.00.31.08', 'vp09.00.10.08']) {
    candidates.push({
      container: 'webm',
      muxCodec: 'V_VP9',
      config: {
        codec,
        width,
        height,
        bitrate,
        framerate: fps,
        latencyMode: 'quality',
      },
    });
    candidates.push({
      container: 'webm',
      muxCodec: 'V_VP9',
      config: {
        codec,
        width,
        height,
        bitrate,
        framerate: fps,
      },
    });
  }

  candidates.push({
    container: 'webm',
    muxCodec: 'V_VP8',
    config: {
      codec: 'vp8',
      width,
      height,
      bitrate,
      framerate: fps,
    },
  });

  for (const cand of candidates) {
    try {
      const sup = await VideoEncoder.isConfigSupported(cand.config);
      if (sup.supported) {
        return {
          container: cand.container,
          muxCodec: cand.muxCodec,
          config: sup.config || cand.config,
        };
      }
    } catch {
      // try next candidate
    }
  }
  return null;
}

async function encodeWithWebCodecs(opts: DeterministicVideoOptions): Promise<ExportedVideoResult | null> {
  const { canvas, fps, durationSec, bitrate, renderFrame, onProgress, isCancelled } = opts;
  const width = canvas.width;
  const height = canvas.height;
  const profile = await pickWebCodecsProfile(width, height, fps, bitrate);
  if (!profile) return null;

  const totalFrames = Math.max(2, Math.round(durationSec * fps));
  const frameDurationUs = Math.round(1_000_000 / fps);
  const keyFrameInterval = Math.max(15, fps * 2);

  let encoderError: Error | null = null;
  let encoder: VideoEncoder | null = null;

  if (profile.container === 'mp4') {
    const target = new Mp4ArrayBufferTarget();
    const muxer = new Mp4Muxer({
      target,
      video: {
        codec: 'avc',
        width,
        height,
        frameRate: fps,
      },
      fastStart: 'in-memory',
      firstTimestampBehavior: 'offset',
    });

    encoder = new VideoEncoder({
      output: (chunk, meta) => {
        muxer.addVideoChunk(chunk, meta);
      },
      error: (err) => {
        encoderError = err instanceof Error ? err : new Error(String(err));
      },
    });
    encoder.configure(profile.config);

    try {
      let lastReport = 0;
      for (let i = 0; i < totalFrames; i++) {
        if (isCancelled?.()) throw new VideoExportCancelledError();
        if (encoderError) throw encoderError;

        await renderFrame(i, totalFrames, i / fps);
        if (isCancelled?.()) throw new VideoExportCancelledError();

        while (encoder.encodeQueueSize >= 8) {
          if (isCancelled?.()) throw new VideoExportCancelledError();
          if (encoderError) throw encoderError;
          await yieldToBrowser(4);
        }

        const timestamp = Math.round((i * 1_000_000) / fps);
        const frame = new VideoFrame(canvas, {
          timestamp,
          duration: frameDurationUs,
        });
        try {
          encoder.encode(frame, { keyFrame: i % keyFrameInterval === 0 });
        } finally {
          frame.close();
        }

        const now = performance.now();
        if (now - lastReport >= 120 || i === totalFrames - 1) {
          lastReport = now;
          onProgress?.(Math.min(99, ((i + 1) / totalFrames) * 100), i + 1, totalFrames);
        }
        if ((i & 1) === 1) {
          await yieldToBrowser(0);
        }
      }

      if (encoderError) throw encoderError;
      await encoder.flush();
      if (encoderError) throw encoderError;
      encoder.close();
      encoder = null;
      muxer.finalize();
      onProgress?.(100, totalFrames, totalFrames);

      return {
        blob: new Blob([target.buffer], { type: 'video/mp4' }),
        ext: 'mp4',
        mimeType: 'video/mp4',
      };
    } catch (err) {
      try {
        encoder?.close();
      } catch {
        // ignore
      }
      throw err;
    }
  } else {
    const target = new WebmArrayBufferTarget();
    const muxer = new WebmMuxer({
      target,
      video: {
        codec: profile.muxCodec,
        width,
        height,
        frameRate: fps,
      },
      firstTimestampBehavior: 'offset',
    });

    encoder = new VideoEncoder({
      output: (chunk, meta) => {
        muxer.addVideoChunk(chunk, meta);
      },
      error: (err) => {
        encoderError = err instanceof Error ? err : new Error(String(err));
      },
    });
    encoder.configure(profile.config);

    try {
      let lastReport = 0;
      for (let i = 0; i < totalFrames; i++) {
        if (isCancelled?.()) throw new VideoExportCancelledError();
        if (encoderError) throw encoderError;

        await renderFrame(i, totalFrames, i / fps);
        if (isCancelled?.()) throw new VideoExportCancelledError();

        while (encoder.encodeQueueSize >= 8) {
          if (isCancelled?.()) throw new VideoExportCancelledError();
          if (encoderError) throw encoderError;
          await yieldToBrowser(4);
        }

        const timestamp = Math.round((i * 1_000_000) / fps);
        const frame = new VideoFrame(canvas, {
          timestamp,
          duration: frameDurationUs,
        });
        try {
          encoder.encode(frame, { keyFrame: i % keyFrameInterval === 0 });
        } finally {
          frame.close();
        }

        const now = performance.now();
        if (now - lastReport >= 120 || i === totalFrames - 1) {
          lastReport = now;
          onProgress?.(Math.min(99, ((i + 1) / totalFrames) * 100), i + 1, totalFrames);
        }
        if ((i & 1) === 1) {
          await yieldToBrowser(0);
        }
      }

      if (encoderError) throw encoderError;
      await encoder.flush();
      if (encoderError) throw encoderError;
      encoder.close();
      encoder = null;
      muxer.finalize();
      onProgress?.(100, totalFrames, totalFrames);

      return {
        blob: new Blob([target.buffer], { type: 'video/webm' }),
        ext: 'webm',
        mimeType: 'video/webm',
      };
    } catch (err) {
      try {
        encoder?.close();
      } catch {
        // ignore
      }
      throw err;
    }
  }
}

async function encodeWithMediaRecorderFallback(
  opts: DeterministicVideoOptions
): Promise<ExportedVideoResult> {
  const { canvas, fps, durationSec, bitrate, renderFrame, onProgress, isCancelled } = opts;
  if (typeof MediaRecorder === 'undefined' || typeof canvas.captureStream !== 'function') {
    throw new Error('Este navegador no puede exportar vídeo. Prueba con Chrome, Edge o Safari actualizado.');
  }

  const mimeCandidates = [
    'video/mp4;codecs=avc1.64002A',
    'video/mp4;codecs=avc1.4D402A',
    'video/webm;codecs=vp9',
    'video/mp4;codecs=avc1.42E01E',
    'video/webm;codecs=vp8',
    'video/webm',
    'video/mp4',
  ];
  const mime = mimeCandidates.find((t) => MediaRecorder.isTypeSupported(t));
  if (!mime) {
    throw new Error('Este navegador no soporta grabación de vídeo.');
  }

  const totalFrames = Math.max(2, Math.round(durationSec * fps));
  await renderFrame(0, totalFrames, 0);

  const probeStream = canvas.captureStream(0);
  const track = probeStream.getVideoTracks()[0] as
    | (MediaStreamTrack & { requestFrame?: () => void })
    | undefined;
  const manualFrame = !!track && typeof track.requestFrame === 'function';
  const stream = manualFrame ? probeStream : canvas.captureStream(fps);
  if (!manualFrame) {
    probeStream.getTracks().forEach((tr) => tr.stop());
  }

  const chunks: Blob[] = [];
  const rec = new MediaRecorder(stream, {
    mimeType: mime,
    videoBitsPerSecond: bitrate,
  });
  rec.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  const stopped = new Promise<void>((resolve) => {
    rec.onstop = () => resolve();
  });

  rec.start(250);
  const frameMs = 1000 / fps;
  let nextTarget = performance.now();
  let lastReport = 0;

  try {
    for (let i = 0; i < totalFrames; i++) {
      if (isCancelled?.()) {
        throw new VideoExportCancelledError();
      }
      await renderFrame(i, totalFrames, i / fps);
      if (manualFrame) {
        track!.requestFrame!();
      }
      const now = performance.now();
      if (now - lastReport >= 150 || i === totalFrames - 1) {
        lastReport = now;
        onProgress?.(Math.min(99, ((i + 1) / totalFrames) * 100), i + 1, totalFrames);
      }
      nextTarget += frameMs;
      const wait = nextTarget - performance.now();
      if (wait > 1) {
        await yieldToBrowser(Math.min(wait, 100));
      } else {
        nextTarget = performance.now();
        await yieldToBrowser(0);
      }
    }
  } finally {
    try {
      if (rec.state === 'recording') {
        rec.requestData();
        rec.stop();
      }
    } catch {
      // ignore
    }
    await stopped;
    stream.getTracks().forEach((tr) => tr.stop());
  }

  if (isCancelled?.()) {
    throw new VideoExportCancelledError();
  }

  const cleanMime = mime.split(';')[0];
  const ext: 'mp4' | 'webm' = cleanMime.includes('mp4') ? 'mp4' : 'webm';
  onProgress?.(100, totalFrames, totalFrames);
  return {
    blob: new Blob(chunks, { type: cleanMime }),
    ext,
    mimeType: cleanMime,
  };
}

export async function encodeDeterministicVideo(
  opts: DeterministicVideoOptions
): Promise<ExportedVideoResult> {
  try {
    const webCodecsResult = await encodeWithWebCodecs(opts);
    if (webCodecsResult) return webCodecsResult;
  } catch (err) {
    if (err instanceof VideoExportCancelledError) throw err;
    // WebCodecs failed dynamically on this device/codec — fall back to paced MediaRecorder
  }
  return encodeWithMediaRecorderFallback(opts);
}
