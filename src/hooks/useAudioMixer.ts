import { useCallback, useEffect, useRef, useState } from 'react';
import type { AudioCategory, AudioRecord } from '../types';
import { dbAllAudios, dbDelAudio, dbPutAudio } from '../utils/db';

const newId = () => 'aud_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

const inferCategory = (name: string, fallback: AudioCategory): AudioCategory => {
  if (fallback !== 'music') return fallback;
  const low = name.toLowerCase();
  if (/lluvia|rain|viento|wind|bosque|forest|tavern|taberna|fuego|fire|mar|sea|agua|water|ambien|cueva|cave|noche|night|rio|river/.test(low)) {
    return 'ambient';
  }
  if (/sfx|golpe|espada|sword|flecha|arrow|trueno|thunder|puerta|door|grito|rugido|roar|explosion|trampa|trap|hechizo|spell|campana|bell/.test(low)) {
    return 'sfx';
  }
  return fallback;
};

export interface TvAudioTrackPayload {
  id: string;
  name: string;
  loop: boolean;
  volume: number;
  triggerSeq: number;
  blob: Blob;
}

export interface TvAudioSyncPayload {
  masterVolume: number;
  masterMuted: boolean;
  tracks: TvAudioTrackPayload[];
}

export interface AudioMixerState {
  tracks: AudioRecord[];
  playingIds: string[];
  anchoredPlayingIds: string[];
  pinnedIds: string[];
  hiddenBarIds: string[];
  masterVolume: number;
  masterMuted: boolean;
  busy: boolean;
  refreshTracks: () => Promise<void>;
  uploadFiles: (
    files: File[],
    cat?: AudioCategory,
    loopOverride?: boolean,
    customNames?: string[]
  ) => Promise<number>;
  togglePlay: (id: string) => void;
  startTrack: (id: string) => void;
  stopTrack: (id: string) => void;
  restartTrack: (id: string) => void;
  toggleLoop: (id: string) => Promise<void>;
  setTrackVolume: (id: string, volume: number) => void;
  setTrackCategory: (id: string, cat: AudioCategory) => Promise<void>;
  renameTrack: (id: string, name: string) => Promise<void>;
  deleteTrack: (id: string) => Promise<void>;
  closeLegendTrack: (id: string) => void;
  showInBar: (id: string) => void;
  stopAll: () => void;
  setMasterVolume: (v: number) => void;
  setMasterMuted: (m: boolean) => void;
  setAnchoredIds: (ids: string[]) => void;
  pushTvSync: () => void;
  markRemoteEnded: (id: string) => void;
}

const BAR_HIDDEN_STORAGE_KEY = 'niebla.audioBarHidden';

const loadHiddenBarIds = (): string[] => {
  try {
    const raw = JSON.parse(localStorage.getItem(BAR_HIDDEN_STORAGE_KEY) || '[]');
    return Array.isArray(raw) ? raw.map(String) : [];
  } catch {
    return [];
  }
};

const saveHiddenBarIds = (ids: string[]) => {
  try {
    localStorage.setItem(BAR_HIDDEN_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // ignore
  }
};

export function useAudioMixer(
  enabled: boolean,
  outputToTv = false,
  onSyncTv?: (payload: TvAudioSyncPayload) => void
): AudioMixerState {
  const [tracks, setTracks] = useState<AudioRecord[]>([]);
  const [playingIds, setPlayingIds] = useState<string[]>([]);
  const [anchoredPlayingIds, setAnchoredPlayingIds] = useState<string[]>([]);
  const [pinnedIds, setPinnedIds] = useState<string[]>([]);
  const [hiddenBarIds, setHiddenBarIds] = useState<string[]>(loadHiddenBarIds);
  const [masterVolume, setMasterVolumeState] = useState(0.85);
  const [masterMuted, setMasterMutedState] = useState(false);
  const [busy, setBusy] = useState(false);

  const elsRef = useRef<Map<string, HTMLAudioElement>>(new Map());
  const urlsRef = useRef<Map<string, string>>(new Map());
  const tracksRef = useRef<AudioRecord[]>([]);
  const manualIdsRef = useRef<Set<string>>(new Set());
  const anchoredIdsRef = useRef<Set<string>>(new Set());
  const triggerSeqRef = useRef<Map<string, number>>(new Map());
  const lastLocalSeqRef = useRef<Map<string, number>>(new Map());
  const masterVolRef = useRef(0.85);
  const masterMuteRef = useRef(false);
  const volTimersRef = useRef<Map<string, number>>(new Map());
  const outputToTvRef = useRef(outputToTv);
  const onSyncTvRef = useRef(onSyncTv);

  outputToTvRef.current = outputToTv;
  onSyncTvRef.current = onSyncTv;

  const pinTrack = useCallback((id: string) => {
    setPinnedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setHiddenBarIds((prev) => {
      if (!prev.includes(id)) return prev;
      const next = prev.filter((x) => x !== id);
      saveHiddenBarIds(next);
      return next;
    });
  }, []);

  const bumpSeq = useCallback((id: string) => {
    const next = (triggerSeqRef.current.get(id) || 0) + 1;
    triggerSeqRef.current.set(id, next);
    return next;
  }, []);

  const applyEffectiveVolume = useCallback((id: string, trackVol: number) => {
    const el = elsRef.current.get(id);
    if (!el) return;
    const eff = masterMuteRef.current
      ? 0
      : Math.max(0, Math.min(1, trackVol * masterVolRef.current));
    el.volume = eff;
  }, []);

  const buildTvPayload = useCallback((): TvAudioSyncPayload => {
    const desired = new Set<string>([...manualIdsRef.current, ...anchoredIdsRef.current]);
    const list: TvAudioTrackPayload[] = [];
    for (const id of desired) {
      const rec = tracksRef.current.find((t) => t.id === id);
      if (!rec) continue;
      if (!triggerSeqRef.current.has(id)) triggerSeqRef.current.set(id, 1);
      list.push({
        id: rec.id,
        name: rec.name,
        loop: !!rec.loop,
        volume: rec.volume ?? 0.85,
        triggerSeq: triggerSeqRef.current.get(id) || 1,
        blob: rec.blob,
      });
    }
    return {
      masterVolume: masterVolRef.current,
      masterMuted: masterMuteRef.current,
      tracks: list,
    };
  }, []);

  const syncPlayingStateRef = useRef<() => void>(() => {});

  const ensureAudioElement = useCallback((rec: AudioRecord): HTMLAudioElement => {
    let el = elsRef.current.get(rec.id);
    if (el) return el;
    const url = URL.createObjectURL(rec.blob);
    urlsRef.current.set(rec.id, url);
    el = new Audio(url);
    el.preload = 'metadata';
    el.loop = !!rec.loop;
    el.volume = masterMuteRef.current
      ? 0
      : Math.max(0, Math.min(1, (rec.volume ?? 0.85) * masterVolRef.current));
    el.addEventListener('ended', () => {
      if (manualIdsRef.current.has(rec.id) && !el!.loop) {
        manualIdsRef.current.delete(rec.id);
        syncPlayingStateRef.current();
      }
    });
    elsRef.current.set(rec.id, el);
    return el;
  }, []);

  const syncPlayback = useCallback(() => {
    const manualArr = Array.from(manualIdsRef.current);
    const anchoredArr = Array.from(anchoredIdsRef.current);
    setPlayingIds(manualArr);
    setAnchoredPlayingIds(anchoredArr);

    const desired = new Set<string>([...manualArr, ...anchoredArr]);

    if (outputToTvRef.current) {
      // Mute/pause local Master speakers while TV is connected
      for (const el of elsRef.current.values()) {
        if (!el.paused) el.pause();
      }
      onSyncTvRef.current?.(buildTvPayload());
      return;
    }

    // Output locally on PC or Mobile
    for (const [id, el] of elsRef.current.entries()) {
      if (!desired.has(id)) {
        el.pause();
        el.currentTime = 0;
        lastLocalSeqRef.current.delete(id);
      }
    }

    for (const id of desired) {
      const rec = tracksRef.current.find((t) => t.id === id);
      if (!rec) continue;
      const el = ensureAudioElement(rec);
      applyEffectiveVolume(id, rec.volume ?? 0.85);
      el.loop = !!rec.loop;
      const seq = triggerSeqRef.current.get(id) || 1;
      if (!triggerSeqRef.current.has(id)) triggerSeqRef.current.set(id, seq);

      if (lastLocalSeqRef.current.get(id) !== seq) {
        lastLocalSeqRef.current.set(id, seq);
        el.currentTime = 0;
        el.play().catch(() => {});
      } else if (el.paused && !el.ended) {
        el.play().catch(() => {});
      }
    }
  }, [applyEffectiveVolume, buildTvPayload, ensureAudioElement]);

  syncPlayingStateRef.current = syncPlayback;

  useEffect(() => {
    outputToTvRef.current = outputToTv;
    if (enabled) syncPlayback();
  }, [enabled, outputToTv, syncPlayback]);

  const refreshTracks = useCallback(async () => {
    if (!enabled) return;
    try {
      const list = await dbAllAudios();
      list.sort((a, b) => (b.added || 0) - (a.added || 0));
      tracksRef.current = list;
      setTracks(list);

      const validIds = new Set(list.map((t) => t.id));
      setPinnedIds((prev) => prev.filter((id) => validIds.has(id)));
      for (const id of Array.from(manualIdsRef.current)) {
        if (!validIds.has(id)) manualIdsRef.current.delete(id);
      }
      for (const id of Array.from(anchoredIdsRef.current)) {
        if (!validIds.has(id)) anchoredIdsRef.current.delete(id);
      }
      for (const [id, el] of elsRef.current.entries()) {
        if (!validIds.has(id)) {
          el.pause();
          el.removeAttribute('src');
          elsRef.current.delete(id);
          lastLocalSeqRef.current.delete(id);
          const url = urlsRef.current.get(id);
          if (url) {
            URL.revokeObjectURL(url);
            urlsRef.current.delete(id);
          }
        }
      }
      syncPlayback();
    } catch {
      // ignore
    }
  }, [enabled, syncPlayback]);

  useEffect(() => {
    refreshTracks();
  }, [refreshTracks]);

  // Cleanup on unmount
  useEffect(() => {
    const els = elsRef.current;
    const urls = urlsRef.current;
    const timers = volTimersRef.current;
    return () => {
      for (const t of timers.values()) window.clearTimeout(t);
      timers.clear();
      for (const el of els.values()) {
        el.pause();
        el.removeAttribute('src');
      }
      els.clear();
      for (const url of urls.values()) URL.revokeObjectURL(url);
      urls.clear();
    };
  }, []);

  const uploadFiles = useCallback(
    async (
      files: File[],
      cat: AudioCategory = 'music',
      loopOverride?: boolean,
      customNames?: string[]
    ): Promise<number> => {
      if (!files.length) return 0;
      setBusy(true);
      let addedCount = 0;
      const addedIds: string[] = [];
      try {
        for (let idx = 0; idx < files.length; idx++) {
          const f = files[idx];
          const isAudio =
            (f.type || '').startsWith('audio/') ||
            /\.(mp3|wav|ogg|m4a|aac|flac|opus|weba|webm)$/i.test(f.name || '');
          if (!isAudio) continue;
          const custom = (customNames?.[idx] || '').trim().slice(0, 75);
          const fallbackName = (f.name || 'Audio').replace(/\.[^.]+$/, '').slice(0, 75) || 'Audio';
          const cleanName = custom || fallbackName;
          const resolvedCat = inferCategory(cleanName, cat);
          const rec: AudioRecord = {
            id: newId(),
            name: cleanName,
            cat: resolvedCat,
            blob: f,
            loop: loopOverride !== undefined ? loopOverride : resolvedCat !== 'sfx',
            volume: 0.85,
            added: Date.now() + addedCount,
          };
          await dbPutAudio(rec);
          addedIds.push(rec.id);
          addedCount++;
        }
        if (addedIds.length) {
          setPinnedIds((prev) => [...prev, ...addedIds.filter((id) => !prev.includes(id))]);
          setHiddenBarIds((prev) => {
            const next = prev.filter((id) => !addedIds.includes(id));
            saveHiddenBarIds(next);
            return next;
          });
        }
        await refreshTracks();
      } finally {
        setBusy(false);
      }
      return addedCount;
    },
    [refreshTracks]
  );

  const startTrack = useCallback(
    (id: string) => {
      const rec = tracksRef.current.find((t) => t.id === id);
      if (!rec) return;
      manualIdsRef.current.add(id);
      bumpSeq(id);
      pinTrack(id);
      syncPlayback();
    },
    [bumpSeq, pinTrack, syncPlayback]
  );

  const stopTrack = useCallback(
    (id: string) => {
      if (manualIdsRef.current.has(id)) {
        manualIdsRef.current.delete(id);
        syncPlayback();
      }
    },
    [syncPlayback]
  );

  const togglePlay = useCallback(
    (id: string) => {
      const rec = tracksRef.current.find((t) => t.id === id);
      if (!rec) return;
      if (manualIdsRef.current.has(id)) {
        manualIdsRef.current.delete(id);
      } else {
        manualIdsRef.current.add(id);
        bumpSeq(id);
        pinTrack(id);
      }
      syncPlayback();
    },
    [bumpSeq, pinTrack, syncPlayback]
  );

  const restartTrack = useCallback(
    (id: string) => {
      const rec = tracksRef.current.find((t) => t.id === id);
      if (!rec) return;
      manualIdsRef.current.add(id);
      bumpSeq(id);
      pinTrack(id);
      syncPlayback();
    },
    [bumpSeq, pinTrack, syncPlayback]
  );

  const toggleLoop = useCallback(
    async (id: string) => {
      const rec = tracksRef.current.find((t) => t.id === id);
      if (!rec) return;
      const next: AudioRecord = { ...rec, loop: !rec.loop };
      tracksRef.current = tracksRef.current.map((t) => (t.id === id ? next : t));
      setTracks([...tracksRef.current]);
      const el = elsRef.current.get(id);
      if (el) el.loop = next.loop;
      if (
        next.loop &&
        (manualIdsRef.current.has(id) || anchoredIdsRef.current.has(id)) &&
        el?.ended
      ) {
        bumpSeq(id);
      }
      syncPlayback();
      await dbPutAudio(next).catch(() => {});
    },
    [bumpSeq, syncPlayback]
  );

  const setTrackVolume = useCallback(
    (id: string, volume: number) => {
      const v = Math.max(0, Math.min(1, volume));
      const rec = tracksRef.current.find((t) => t.id === id);
      if (!rec) return;
      const next: AudioRecord = { ...rec, volume: v };
      applyEffectiveVolume(id, v);
      tracksRef.current = tracksRef.current.map((t) => (t.id === id ? next : t));
      setTracks([...tracksRef.current]);
      if (outputToTvRef.current && (manualIdsRef.current.has(id) || anchoredIdsRef.current.has(id))) {
        onSyncTvRef.current?.(buildTvPayload());
      }
      const prevT = volTimersRef.current.get(id);
      if (prevT) window.clearTimeout(prevT);
      volTimersRef.current.set(
        id,
        window.setTimeout(() => {
          volTimersRef.current.delete(id);
          dbPutAudio(next).catch(() => {});
        }, 250)
      );
    },
    [applyEffectiveVolume, buildTvPayload]
  );

  const setTrackCategory = useCallback(async (id: string, cat: AudioCategory) => {
    const rec = tracksRef.current.find((t) => t.id === id);
    if (!rec) return;
    const next: AudioRecord = { ...rec, cat };
    tracksRef.current = tracksRef.current.map((t) => (t.id === id ? next : t));
    setTracks([...tracksRef.current]);
    await dbPutAudio(next).catch(() => {});
  }, []);

  const renameTrack = useCallback(async (id: string, name: string) => {
    const rec = tracksRef.current.find((t) => t.id === id);
    if (!rec) return;
    const clean = name.trim().slice(0, 75) || rec.name;
    const next: AudioRecord = { ...rec, name: clean };
    tracksRef.current = tracksRef.current.map((t) => (t.id === id ? next : t));
    setTracks([...tracksRef.current]);
    await dbPutAudio(next).catch(() => {});
  }, []);

  const deleteTrack = useCallback(
    async (id: string) => {
      manualIdsRef.current.delete(id);
      anchoredIdsRef.current.delete(id);
      lastLocalSeqRef.current.delete(id);
      const el = elsRef.current.get(id);
      if (el) {
        el.pause();
        el.removeAttribute('src');
        elsRef.current.delete(id);
      }
      const url = urlsRef.current.get(id);
      if (url) {
        URL.revokeObjectURL(url);
        urlsRef.current.delete(id);
      }
      tracksRef.current = tracksRef.current.filter((t) => t.id !== id);
      setTracks([...tracksRef.current]);
      setPinnedIds((prev) => prev.filter((x) => x !== id));
      setHiddenBarIds((prev) => {
        if (!prev.includes(id)) return prev;
        const next = prev.filter((x) => x !== id);
        saveHiddenBarIds(next);
        return next;
      });
      syncPlayback();
      await dbDelAudio(id).catch(() => {});
    },
    [syncPlayback]
  );

  const closeLegendTrack = useCallback(
    (id: string) => {
      manualIdsRef.current.delete(id);
      setPinnedIds((prev) => prev.filter((x) => x !== id));
      setHiddenBarIds((prev) => {
        if (prev.includes(id)) return prev;
        const next = [...prev, id];
        saveHiddenBarIds(next);
        return next;
      });
      syncPlayback();
    },
    [syncPlayback]
  );

  const showInBar = useCallback((id: string) => {
    setPinnedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setHiddenBarIds((prev) => {
      if (!prev.includes(id)) return prev;
      const next = prev.filter((x) => x !== id);
      saveHiddenBarIds(next);
      return next;
    });
  }, []);

  const stopAll = useCallback(() => {
    manualIdsRef.current.clear();
    syncPlayback();
  }, [syncPlayback]);

  const setMasterVolume = useCallback(
    (v: number) => {
      const clamped = Math.max(0, Math.min(1, v));
      masterVolRef.current = clamped;
      setMasterVolumeState(clamped);
      for (const t of tracksRef.current) {
        applyEffectiveVolume(t.id, t.volume ?? 0.85);
      }
      if (outputToTvRef.current) {
        onSyncTvRef.current?.(buildTvPayload());
      }
    },
    [applyEffectiveVolume, buildTvPayload]
  );

  const setMasterMuted = useCallback(
    (m: boolean) => {
      masterMuteRef.current = m;
      setMasterMutedState(m);
      for (const t of tracksRef.current) {
        applyEffectiveVolume(t.id, t.volume ?? 0.85);
      }
      if (outputToTvRef.current) {
        onSyncTvRef.current?.(buildTvPayload());
      }
    },
    [applyEffectiveVolume, buildTvPayload]
  );

  const setAnchoredIds = useCallback(
    (ids: string[]) => {
      const valid = new Set(tracksRef.current.map((t) => t.id));
      const nextSet = new Set(ids.filter((id) => valid.has(id)));
      const prevSet = anchoredIdsRef.current;

      let changed = nextSet.size !== prevSet.size;
      if (!changed) {
        for (const id of nextSet) {
          if (!prevSet.has(id)) {
            changed = true;
            break;
          }
        }
      }
      if (!changed) return;

      for (const id of nextSet) {
        if (!prevSet.has(id) && !manualIdsRef.current.has(id)) {
          bumpSeq(id);
        }
      }
      anchoredIdsRef.current = nextSet;
      syncPlayback();
    },
    [bumpSeq, syncPlayback]
  );

  const pushTvSync = useCallback(() => {
    if (outputToTvRef.current) {
      onSyncTvRef.current?.(buildTvPayload());
    }
  }, [buildTvPayload]);

  const markRemoteEnded = useCallback(
    (id: string) => {
      if (manualIdsRef.current.has(id)) {
        const rec = tracksRef.current.find((t) => t.id === id);
        if (rec && !rec.loop) {
          manualIdsRef.current.delete(id);
          setPlayingIds(Array.from(manualIdsRef.current));
        }
      }
    },
    []
  );

  return {
    tracks,
    playingIds,
    anchoredPlayingIds,
    pinnedIds,
    hiddenBarIds,
    masterVolume,
    masterMuted,
    busy,
    refreshTracks,
    uploadFiles,
    togglePlay,
    startTrack,
    stopTrack,
    restartTrack,
    toggleLoop,
    setTrackVolume,
    setTrackCategory,
    renameTrack,
    deleteTrack,
    closeLegendTrack,
    showInBar,
    stopAll,
    setMasterVolume,
    setMasterMuted,
    setAnchoredIds,
    pushTvSync,
    markRemoteEnded,
  };
}
