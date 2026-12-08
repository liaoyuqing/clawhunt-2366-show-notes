import { useCallback, useEffect, useRef, useState } from 'react';
import { parseTimecode } from '../lib/timecode';
import type { ChapterDraft } from '../types';

export interface PreviewState {
  chapterId: string;
  index: number;
  atMs: number;
  title: string;
}

interface BrowserAudioContext {
  currentTime: number;
  destination: unknown;
  close: () => Promise<void>;
  createOscillator: () => {
    type: string;
    frequency: { setValueAtTime: (value: number, at: number) => void };
    connect: (node: unknown) => void;
    start: (when?: number) => void;
    stop: (when?: number) => void;
  };
  createGain: () => {
    gain: {
      setValueAtTime: (value: number, at: number) => void;
      exponentialRampToValueAtTime: (value: number, at: number) => void;
    };
    connect: (node: unknown) => void;
  };
}

const PREVIEW_MS = 1600;

/**
 * Plays a short placeholder tone for the clicked chapter, standing in for the
 * original recording until the audio endpoint is wired up. The timestamp and
 * chapter information are kept in state so the caller can render the preview.
 */
export function useAudioPreview() {
  const [previewing, setPreviewing] = useState<PreviewState | null>(null);
  const contextRef = useRef<BrowserAudioContext | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stop = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setPreviewing(null);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      const context = contextRef.current;
      contextRef.current = null;
      if (context) {
        void context.close();
      }
    };
  }, []);

  const play = useCallback(
    (chapter: ChapterDraft, index: number) => {
      const parsed = parseTimecode(chapter.startRaw);
      if (!parsed.ok) return;
      stop();
      try {
        const Ctor = (window as unknown as { AudioContext?: new () => BrowserAudioContext }).AudioContext;
        if (Ctor) {
          const context = contextRef.current ?? new Ctor();
          contextRef.current = context;
          const oscillator = context.createOscillator();
          const gain = context.createGain();
          const startAt = context.currentTime;
          oscillator.type = 'sine';
          oscillator.frequency.setValueAtTime(660, startAt);
          gain.gain.setValueAtTime(0.0001, startAt);
          gain.gain.exponentialRampToValueAtTime(0.08, startAt + 0.06);
          gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.9);
          oscillator.connect(gain);
          gain.connect(context.destination);
          oscillator.start(startAt);
          oscillator.stop(startAt + 1);
        }
      } catch {
        // Audio is optional in the mock; the preview state still updates.
      }
      setPreviewing({ chapterId: chapter.id, index, atMs: parsed.ms, title: chapter.title });
      timerRef.current = setTimeout(() => setPreviewing(null), PREVIEW_MS);
    },
    [stop],
  );

  return { previewing, play, stop };
}
