"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Mic, MicOff, RotateCcw, Settings2 } from "lucide-react";
import { VolumeData } from "@/lib/types";

const SUSTAIN_MS = 1400; // how long the room must stay loud before a star is lost
const COOLDOWN_MS = 3500; // grace period after losing a star

export function VolumeWidget({
  data,
  onChange,
}: {
  data: VolumeData;
  onChange: (data: VolumeData) => void;
}) {
  const [level, setLevel] = useState(0); // 0-1 live level, for the meter bar
  const [error, setError] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [justLost, setJustLost] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const loudSinceRef = useRef<number | null>(null);
  const cooldownUntilRef = useRef<number>(0);
  const dataRef = useRef(data);
  dataRef.current = data;

  const stopListening = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    audioCtxRef.current?.close().catch(() => {});
    audioCtxRef.current = null;
    analyserRef.current = null;
    streamRef.current = null;
    setLevel(0);
  }, []);

  const startListening = useCallback(async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      source.connect(analyser);
      audioCtxRef.current = ctx;
      analyserRef.current = analyser;
      streamRef.current = stream;

      const buf = new Uint8Array(analyser.frequencyBinCount);
      const loop = () => {
        analyser.getByteTimeDomainData(buf);
        let sumSquares = 0;
        for (let i = 0; i < buf.length; i++) {
          const v = (buf[i] - 128) / 128;
          sumSquares += v * v;
        }
        const rms = Math.sqrt(sumSquares / buf.length); // 0-ish to ~0.6
        const normalized = Math.min(1, rms * 3.2);
        setLevel(normalized);

        const sensitivity = dataRef.current.sensitivity; // 0-100
        const threshold = 0.85 - (sensitivity / 100) * 0.6; // higher sensitivity -> lower threshold

        const now = performance.now();
        if (now < cooldownUntilRef.current) {
          loudSinceRef.current = null;
        } else if (normalized > threshold) {
          if (loudSinceRef.current === null) loudSinceRef.current = now;
          if (now - loudSinceRef.current > SUSTAIN_MS) {
            loudSinceRef.current = null;
            cooldownUntilRef.current = now + COOLDOWN_MS;
            onChange({ ...dataRef.current, stars: Math.max(0, dataRef.current.stars - 1) });
            setJustLost(true);
            setTimeout(() => setJustLost(false), 500);
          }
        } else {
          loudSinceRef.current = null;
        }
        rafRef.current = requestAnimationFrame(loop);
      };
      rafRef.current = requestAnimationFrame(loop);
      onChange({ ...dataRef.current, listening: true });
    } catch {
      setError("Microphone access was blocked. Allow it in your browser's address bar to use the volume monitor.");
      onChange({ ...dataRef.current, listening: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    return () => stopListening();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function toggleListening() {
    if (data.listening) {
      stopListening();
      onChange({ ...data, listening: false });
    } else {
      startListening();
    }
  }

  function reset() {
    cooldownUntilRef.current = 0;
    loudSinceRef.current = null;
    onChange({ ...data, stars: 5, lastResetAt: Date.now() });
  }

  return (
    <div className="flex h-full flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <input
          value={data.title}
          onChange={(e) => onChange({ ...data, title: e.target.value })}
          className="min-w-0 flex-1 bg-transparent font-display text-lg font-bold text-ink outline-none"
        />
        <button
          onClick={() => setShowSettings((v) => !v)}
          className="shrink-0 rounded-full p-1.5 text-ink-soft hover:bg-black/5"
        >
          <Settings2 size={15} />
        </button>
      </div>

      {showSettings && (
        <div className="rounded-xl bg-card-soft/70 p-3">
          <label className="mb-1 block text-xs font-semibold text-ink-soft">
            Sensitivity — how easily a star is lost
          </label>
          <input
            type="range"
            min={0}
            max={100}
            value={data.sensitivity}
            onChange={(e) => onChange({ ...data, sensitivity: Number(e.target.value) })}
            className="w-full accent-volume"
          />
          <div className="flex justify-between text-[11px] text-ink-soft">
            <span>Forgiving</span>
            <span>Strict</span>
          </div>
        </div>
      )}

      <div className="flex flex-1 flex-col items-center justify-center gap-4">
        <div className="flex gap-1.5">
          {Array.from({ length: 5 }).map((_, i) => {
            const filled = i < data.stars;
            return (
              <span
                key={i}
                className={`text-4xl leading-none transition-transform ${filled ? "animate-glow" : ""} ${
                  justLost && i === data.stars ? "animate-star-lost" : ""
                }`}
              >
                {filled ? "⭐" : "☆"}
              </span>
            );
          })}
        </div>

        {/* live level meter */}
        <div className="h-2.5 w-full max-w-[220px] overflow-hidden rounded-full bg-black/10">
          <div
            className="h-full rounded-full bg-volume transition-[width] duration-75"
            style={{ width: `${Math.min(100, level * 100)}%` }}
          />
        </div>

        {error && <p className="max-w-[240px] text-center text-xs text-behaviour-ink">{error}</p>}

        <div className="flex items-center gap-2">
          <button
            onClick={toggleListening}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold ${
              data.listening ? "bg-volume text-white" : "bg-card-soft text-ink-soft hover:bg-black/10"
            }`}
          >
            {data.listening ? <Mic size={14} /> : <MicOff size={14} />}
            {data.listening ? "Listening" : "Start listening"}
          </button>
          <button
            onClick={reset}
            className="flex items-center gap-1 rounded-full bg-card-soft px-3 py-1.5 text-sm font-semibold text-ink-soft hover:bg-black/10"
            title="Reset stars to 5"
          >
            <RotateCcw size={13} />
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}
